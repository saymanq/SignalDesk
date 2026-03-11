import alertsJson from "@/data/alerts.json";
import camerasJson from "@/data/cameras.json";
import eventsJson from "@/data/events.json";
import type {
  AlertRule,
  Camera,
  EnrichedIncident,
  IncidentEvent,
  SignalDeskState,
} from "@/lib/types";

const baseCameras = camerasJson as Camera[];
const baseAlerts = alertsJson as AlertRule[];
const baseEvents = (eventsJson as Omit<
  IncidentEvent,
  "notes" | "comments" | "aiSummary"
>[]).map((event) => ({
  ...event,
  notes: "",
  comments: [],
}));

export function createBaseState(): SignalDeskState {
  return {
    cameras: baseCameras.map((camera) => ({ ...camera })),
    alerts: baseAlerts.map((alert) => ({ ...alert })),
    events: baseEvents.map((event) => ({
      ...event,
      comments: [],
    })),
    hydrated: false,
  };
}

export function getBaseIncidentById(id: string) {
  return createBaseState().events.find((event) => event.id === id);
}

export function getIncidentContextById(id: string): EnrichedIncident | undefined {
  const state = createBaseState();
  const event = state.events.find((incident) => incident.id === id);

  if (!event) {
    return undefined;
  }

  return {
    ...event,
    camera: state.cameras.find((camera) => camera.id === event.cameraId),
  };
}
