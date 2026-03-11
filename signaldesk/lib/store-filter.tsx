"use client";

import { createContext, useContext, useState, type ReactNode } from "react";

import type { SignalDeskState } from "@/lib/types";

type StoreFilterContextValue = {
  selectedStore: string | null;
  setSelectedStore: (store: string | null) => void;
};

const StoreFilterContext = createContext<StoreFilterContextValue>({
  selectedStore: null,
  setSelectedStore: () => {},
});

export function StoreFilterProvider({ children }: { children: ReactNode }) {
  const [selectedStore, setSelectedStore] = useState<string | null>(null);

  return (
    <StoreFilterContext.Provider value={{ selectedStore, setSelectedStore }}>
      {children}
    </StoreFilterContext.Provider>
  );
}

export function useStoreFilter() {
  return useContext(StoreFilterContext);
}

/** Returns a copy of state with events and cameras filtered to the selected store. */
export function useFilteredState(state: SignalDeskState): SignalDeskState {
  const { selectedStore } = useStoreFilter();
  if (!selectedStore) return state;
  return {
    ...state,
    events: state.events.filter((e) => e.location === selectedStore),
    cameras: state.cameras.filter((c) => c.location === selectedStore),
  };
}

/** Derives the sorted list of unique store locations from state. */
export function getStoreLocations(state: SignalDeskState): string[] {
  return Array.from(new Set(state.cameras.map((c) => c.location))).sort();
}
