import type {
  AlertRule,
  Camera,
  CameraStatus,
  DashboardMetric,
  EnrichedIncident,
  IncidentEvent,
  IncidentStatus,
  Severity,
  SignalDeskState,
} from "@/lib/types";

type IncidentFilters = {
  search: string;
  type: string;
  severity: string;
  status: string;
  location: string;
};

const cameraPriority: Record<CameraStatus, number> = {
  offline: 0,
  degraded: 1,
  online: 2,
};

export function enrichIncidents(state: SignalDeskState): EnrichedIncident[] {
  return state.events
    .map((event) => ({
      ...event,
      camera: state.cameras.find((camera) => camera.id === event.cameraId),
    }))
    .sort(
      (left, right) =>
        new Date(right.timestamp).getTime() - new Date(left.timestamp).getTime(),
    );
}

export function getDashboardMetrics(state: SignalDeskState): DashboardMetric[] {
  const latestDate = getLatestReportingDate(state.events);
  const unresolved = state.events.filter((event) => event.status !== "resolved");
  const highSeverityToday = state.events.filter(
    (event) => event.severity === "high" && event.timestamp.startsWith(latestDate),
  ).length;

  return [
    {
      label: "Active Alerts",
      value: unresolved.filter((event) => event.severity === "high").length,
      changeLabel: "Live rule matches",
    },
    {
      label: "Cameras Offline",
      value: state.cameras.filter((camera) => camera.status === "offline").length,
      changeLabel: "Requires dispatch",
    },
    {
      label: "High Severity Today",
      value: highSeverityToday,
      changeLabel: latestDate,
    },
    {
      label: "Open Incidents",
      value: state.events.filter((event) => event.status === "open").length,
      changeLabel: "Untriaged cases",
    },
  ];
}

export function getLatestReportingDate(events: IncidentEvent[]) {
  return events
    .map((event) => event.timestamp.slice(0, 10))
    .sort()
    .at(-1) ?? "";
}

export function getEventTypeBreakdown(state: SignalDeskState) {
  const counts = new Map<string, number>();

  for (const event of state.events) {
    counts.set(event.type, (counts.get(event.type) ?? 0) + 1);
  }

  return Array.from(counts.entries()).map(([name, value]) => ({
    name,
    value,
  }));
}

export function getEventTimeline(state: SignalDeskState) {
  const buckets = new Map<string, { label: string; count: number; critical: number }>();

  for (const event of state.events) {
    const key = event.timestamp.slice(0, 13);
    const existing = buckets.get(key);

    if (existing) {
      existing.count += 1;
      if (event.severity === "high") {
        existing.critical += 1;
      }
      continue;
    }

    buckets.set(key, {
      label: new Intl.DateTimeFormat("en-US", {
        month: "short",
        day: "numeric",
        hour: "numeric",
      }).format(new Date(event.timestamp)),
      count: 1,
      critical: event.severity === "high" ? 1 : 0,
    });
  }

  return Array.from(buckets.values()).slice(-10);
}

export function getRecentIncidents(state: SignalDeskState, limit = 8) {
  return enrichIncidents(state).slice(0, limit);
}

export function getAttentionItems(state: SignalDeskState) {
  return enrichIncidents(state)
    .filter((incident) => incident.severity === "high" && incident.status !== "resolved")
    .slice(0, 3);
}

export function getIncidentById(state: SignalDeskState, id: string) {
  return enrichIncidents(state).find((incident) => incident.id === id);
}

export function getRelatedIncidents(
  state: SignalDeskState,
  cameraId: string,
  excludeId: string,
  limit = 4,
) {
  return enrichIncidents(state)
    .filter((incident) => incident.cameraId === cameraId && incident.id !== excludeId)
    .slice(0, limit);
}

export function getIncidentFilterOptions(state: SignalDeskState) {
  return {
    types: uniqueSorted(state.events.map((event) => event.type)),
    severities: ["low", "medium", "high"] as Severity[],
    statuses: ["open", "investigating", "resolved"] as IncidentStatus[],
    locations: uniqueSorted(state.events.map((event) => event.location)),
  };
}

export function filterIncidents(state: SignalDeskState, filters: IncidentFilters) {
  const normalizedSearch = filters.search.trim().toLowerCase();

  return enrichIncidents(state).filter((incident) => {
    const matchesSearch =
      normalizedSearch.length === 0 ||
      [
        incident.id,
        incident.type,
        incident.location,
        incident.cameraId,
        incident.description,
      ].some((value) => value.toLowerCase().includes(normalizedSearch));

    const matchesType = filters.type === "all" || incident.type === filters.type;
    const matchesSeverity =
      filters.severity === "all" || incident.severity === filters.severity;
    const matchesStatus = filters.status === "all" || incident.status === filters.status;
    const matchesLocation =
      filters.location === "all" || incident.location === filters.location;

    return (
      matchesSearch &&
      matchesType &&
      matchesSeverity &&
      matchesStatus &&
      matchesLocation
    );
  });
}

export function getDeviceHealth(state: SignalDeskState) {
  return [...state.cameras].sort(
    (left, right) => cameraPriority[left.status] - cameraPriority[right.status],
  );
}

export function getDeviceMetrics(cameras: Camera[]) {
  return {
    total: cameras.length,
    offline: cameras.filter((camera) => camera.status === "offline").length,
    degraded: cameras.filter((camera) => camera.status === "degraded").length,
    online: cameras.filter((camera) => camera.status === "online").length,
  };
}

export function estimateRuleMatches(rule: AlertRule, incidents: IncidentEvent[]) {
  switch (rule.id) {
    case "rule-01":
      return incidents.filter((event) => event.type === "refund" && event.amount > 100)
        .length;
    case "rule-02":
      return incidents.filter((event) => event.type === "camera-offline").length;
    case "rule-03":
      return incidents.filter((event) => event.type === "void").length;
    case "rule-04":
      return incidents.filter((event) => event.type === "after-hours-motion").length;
    case "rule-05":
      return incidents.filter((event) => event.type === "door-forced-open").length;
    default:
      return 0;
  }
}

function uniqueSorted(values: string[]) {
  return [...new Set(values)].sort((left, right) => left.localeCompare(right));
}
