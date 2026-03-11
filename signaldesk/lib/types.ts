export type CameraStatus = "online" | "degraded" | "offline";
export type Severity = "low" | "medium" | "high";
export type IncidentStatus = "open" | "investigating" | "resolved";

export type Camera = {
  id: string;
  location: string;
  status: CameraStatus;
  lastHeartbeat: string;
  firmware: string;
};

export type IncidentComment = {
  id: string;
  text: string;
  createdAt: string;
};

export type IncidentEvent = {
  id: string;
  type: string;
  amount: number;
  timestamp: string;
  cameraId: string;
  clip: string;
  severity: Severity;
  status: IncidentStatus;
  location: string;
  description: string;
  notes: string;
  comments: IncidentComment[];
  aiSummary?: string;
};

export type AlertRule = {
  id: string;
  name: string;
  condition: string;
  enabled: boolean;
};

export type DashboardMetric = {
  label: string;
  value: number;
  changeLabel: string;
};

export type EnrichedIncident = IncidentEvent & {
  camera?: Camera;
};

export type SignalDeskState = {
  cameras: Camera[];
  events: IncidentEvent[];
  alerts: AlertRule[];
  hydrated: boolean;
};
