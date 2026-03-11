"use client";

import {
  createContext,
  useContext,
  useEffect,
  useReducer,
  type ReactNode,
} from "react";

import { createBaseState } from "@/lib/data";
import type {
  AlertRule,
  IncidentComment,
  IncidentStatus,
  SignalDeskState,
} from "@/lib/types";

const STORAGE_KEY = "signaldesk-state";

type Action =
  | { type: "hydrate"; payload: SignalDeskState }
  | { type: "update-status"; incidentId: string; status: IncidentStatus }
  | { type: "save-notes"; incidentId: string; notes: string }
  | { type: "add-comment"; incidentId: string; comment: IncidentComment }
  | { type: "toggle-alert"; alertId: string }
  | { type: "cache-ai-summary"; incidentId: string; summary: string };

type StoreContextValue = {
  state: SignalDeskState;
  updateIncidentStatus: (incidentId: string, status: IncidentStatus) => void;
  saveIncidentNotes: (incidentId: string, notes: string) => void;
  addIncidentComment: (incidentId: string, comment: IncidentComment) => void;
  toggleAlertRule: (alertId: string) => void;
  cacheAiSummary: (incidentId: string, summary: string) => void;
};

const StoreContext = createContext<StoreContextValue | null>(null);

function reducer(state: SignalDeskState, action: Action): SignalDeskState {
  switch (action.type) {
    case "hydrate":
      return action.payload;
    case "update-status":
      return {
        ...state,
        events: state.events.map((event) =>
          event.id === action.incidentId ? { ...event, status: action.status } : event,
        ),
      };
    case "save-notes":
      return {
        ...state,
        events: state.events.map((event) =>
          event.id === action.incidentId ? { ...event, notes: action.notes } : event,
        ),
      };
    case "add-comment":
      return {
        ...state,
        events: state.events.map((event) =>
          event.id === action.incidentId
            ? { ...event, comments: [action.comment, ...event.comments] }
            : event,
        ),
      };
    case "toggle-alert":
      return {
        ...state,
        alerts: state.alerts.map((alert) =>
          alert.id === action.alertId ? { ...alert, enabled: !alert.enabled } : alert,
        ),
      };
    case "cache-ai-summary":
      return {
        ...state,
        events: state.events.map((event) =>
          event.id === action.incidentId ? { ...event, aiSummary: action.summary } : event,
        ),
      };
    default:
      return state;
  }
}

function mergePersistedState(rawState: string | null): SignalDeskState {
  const base = createBaseState();

  if (!rawState) {
    return { ...base, hydrated: true };
  }

  try {
    const parsed = JSON.parse(rawState) as Partial<SignalDeskState>;
    const alertById = new Map((parsed.alerts ?? []).map((alert) => [alert.id, alert]));
    const eventById = new Map((parsed.events ?? []).map((event) => [event.id, event]));

    return {
      hydrated: true,
      cameras: base.cameras,
      alerts: base.alerts.map((alert) => {
        const persisted = alertById.get(alert.id) as AlertRule | undefined;
        return persisted ? { ...alert, enabled: persisted.enabled } : alert;
      }),
      events: base.events.map((event) => {
        const persisted = eventById.get(event.id);

        if (!persisted) {
          return event;
        }

        return {
          ...event,
          status: persisted.status ?? event.status,
          notes: persisted.notes ?? "",
          comments: persisted.comments ?? [],
          aiSummary: persisted.aiSummary ?? undefined,
        };
      }),
    };
  } catch {
    return { ...base, hydrated: true };
  }
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, undefined, createBaseState);

  useEffect(() => {
    dispatch({
      type: "hydrate",
      payload: mergePersistedState(window.localStorage.getItem(STORAGE_KEY)),
    });
  }, []);

  useEffect(() => {
    if (!state.hydrated) {
      return;
    }

    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        alerts: state.alerts,
        events: state.events,
      }),
    );
  }, [state]);

  const value: StoreContextValue = {
    state,
    updateIncidentStatus: (incidentId, status) =>
      dispatch({ type: "update-status", incidentId, status }),
    saveIncidentNotes: (incidentId, notes) =>
      dispatch({ type: "save-notes", incidentId, notes }),
    addIncidentComment: (incidentId, comment) =>
      dispatch({ type: "add-comment", incidentId, comment }),
    toggleAlertRule: (alertId) => dispatch({ type: "toggle-alert", alertId }),
    cacheAiSummary: (incidentId, summary) =>
      dispatch({ type: "cache-ai-summary", incidentId, summary }),
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useSignalDeskStore() {
  const context = useContext(StoreContext);

  if (!context) {
    throw new Error("useSignalDeskStore must be used within StoreProvider");
  }

  return context;
}
