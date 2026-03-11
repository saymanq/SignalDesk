"use client";

import { useState } from "react";
import { ChevronRight, Cpu, Wifi, WifiOff } from "lucide-react";
import Link from "next/link";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Card, CardDescription, CardTitle } from "@/components/ui/card";
import { getDeviceHealth, getDeviceMetrics, getRelatedIncidents } from "@/lib/selectors";
import { useSignalDeskStore } from "@/lib/store";
import { useFilteredState } from "@/lib/store-filter";
import { formatIncidentType, formatTimestamp } from "@/lib/utils";

export function DevicesView() {
  const { state: rawState } = useSignalDeskStore();
  const state = useFilteredState(rawState);
  const devices = getDeviceHealth(state);
  const metrics = getDeviceMetrics(devices);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const selectedDevice = devices.find((camera) => camera.id === selectedId);
  const relatedIncidents = selectedDevice
    ? getRelatedIncidents(state, selectedDevice.id, "", 5)
    : [];

  return (
    <div className="space-y-5">
      {/* Page header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-lg font-semibold text-white">Device Health</h1>
          <p className="mt-0.5 text-sm text-slate-400">Camera uptime across {metrics.total} devices</p>
        </div>
      </div>

      {/* Metric tiles */}
      <section className="grid gap-3 sm:grid-cols-3">
        <Card className="flex items-center gap-4">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-blue-500/12">
            <Cpu className="h-5 w-5 text-blue-400" />
          </div>
          <div>
            <p className="text-2xl font-semibold text-white">{metrics.total}</p>
            <p className="text-xs text-slate-500">Total cameras</p>
          </div>
        </Card>
        <Card className="flex items-center gap-4">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-amber-500/12">
            <Wifi className="h-5 w-5 text-amber-400" />
          </div>
          <div>
            <p className="text-2xl font-semibold text-white">{metrics.degraded}</p>
            <p className="text-xs text-slate-500">Degraded</p>
          </div>
        </Card>
        <Card className="flex items-center gap-4">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-red-500/12">
            <WifiOff className="h-5 w-5 text-red-400" />
          </div>
          <div>
            <p className="text-2xl font-semibold text-white">{metrics.offline}</p>
            <p className="text-xs text-slate-500">Offline</p>
          </div>
        </Card>
      </section>

      {/* Camera fleet table */}
      <Card className="p-0">
        <div className="flex items-center justify-between border-b border-[#1e2d42] px-5 py-4">
          <div>
            <CardTitle>Camera Fleet</CardTitle>
            <CardDescription className="mt-0.5">
              Sorted by risk — offline and degraded cameras first
            </CardDescription>
          </div>
          <Badge tone="neutral">{metrics.total} devices</Badge>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead>
              <tr className="border-b border-[#1e2d42]">
                <th className="px-5 py-3 text-xs font-medium text-slate-500">Camera ID</th>
                <th className="px-3 py-3 text-xs font-medium text-slate-500">Location</th>
                <th className="px-3 py-3 text-xs font-medium text-slate-500">Status</th>
                <th className="px-3 py-3 text-xs font-medium text-slate-500">Last heartbeat</th>
                <th className="px-3 py-3 text-xs font-medium text-slate-500">Firmware</th>
                <th className="px-3 py-3 text-xs font-medium text-slate-500" />
              </tr>
            </thead>
            <tbody>
              {devices.map((camera) => (
                <tr
                  key={camera.id}
                  onClick={() => setSelectedId(camera.id)}
                  className="group cursor-pointer border-b border-[#1e2d42]/50 transition-colors hover:bg-[#141c2b] last:border-0"
                >
                  <td className="px-5 py-3.5 font-mono text-sm font-medium text-white">
                    {camera.id}
                  </td>
                  <td className="px-3 py-3.5 text-sm text-slate-400">{camera.location}</td>
                  <td className="px-3 py-3.5">
                    <div className="flex items-center gap-2">
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${
                          camera.status === "offline"
                            ? "bg-red-400"
                            : camera.status === "degraded"
                              ? "bg-amber-400"
                              : "bg-emerald-400"
                        }`}
                      />
                      <Badge
                        tone={
                          camera.status === "offline"
                            ? "danger"
                            : camera.status === "degraded"
                              ? "warning"
                              : "success"
                        }
                      >
                        {camera.status}
                      </Badge>
                    </div>
                  </td>
                  <td className="px-3 py-3.5 text-sm text-slate-400">{camera.lastHeartbeat}</td>
                  <td className="px-3 py-3.5 font-mono text-xs text-slate-500">
                    v{camera.firmware}
                  </td>
                  <td className="px-3 py-3.5">
                    <ChevronRight className="h-4 w-4 text-slate-600 transition-colors group-hover:text-slate-300" />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Device detail modal */}
      <Dialog open={Boolean(selectedDevice)} onOpenChange={() => setSelectedId(null)}>
        {selectedDevice ? (
          <DialogContent>
            <DialogTitle className="font-semibold text-white">
              {selectedDevice.id}
            </DialogTitle>
            <DialogDescription className="mt-1 text-sm text-slate-500">
              {selectedDevice.location}
            </DialogDescription>

            <div className="mt-5 grid gap-3 sm:grid-cols-3">
              <div className="rounded-lg border border-[#1e2d42] bg-[#141c2b] p-4">
                <p className="text-[10px] uppercase tracking-widest text-slate-500">Status</p>
                <div className="mt-2 flex items-center gap-2">
                  <span
                    className={`h-2 w-2 rounded-full ${
                      selectedDevice.status === "offline"
                        ? "bg-red-400"
                        : selectedDevice.status === "degraded"
                          ? "bg-amber-400"
                          : "bg-emerald-400"
                    }`}
                  />
                  <Badge
                    tone={
                      selectedDevice.status === "offline"
                        ? "danger"
                        : selectedDevice.status === "degraded"
                          ? "warning"
                          : "success"
                    }
                  >
                    {selectedDevice.status}
                  </Badge>
                </div>
              </div>
              <div className="rounded-lg border border-[#1e2d42] bg-[#141c2b] p-4">
                <p className="text-[10px] uppercase tracking-widest text-slate-500">Heartbeat</p>
                <p className="mt-2 text-sm font-medium text-white">{selectedDevice.lastHeartbeat}</p>
              </div>
              <div className="rounded-lg border border-[#1e2d42] bg-[#141c2b] p-4">
                <p className="text-[10px] uppercase tracking-widest text-slate-500">Firmware</p>
                <p className="mt-2 font-mono text-sm text-white">v{selectedDevice.firmware}</p>
              </div>
            </div>

            {relatedIncidents.length > 0 && (
              <div className="mt-5">
                <p className="mb-3 text-xs font-medium uppercase tracking-widest text-slate-500">
                  Recent incidents
                </p>
                <div className="space-y-2">
                  {relatedIncidents.map((incident) => (
                    <Link
                      key={incident.id}
                      href={`/incidents/${incident.id}`}
                      className="group flex items-center justify-between rounded-lg border border-[#1e2d42] bg-[#141c2b] px-4 py-3 transition-colors hover:border-[#1e3a5f] hover:bg-[#162030]"
                    >
                      <div>
                        <p className="text-sm font-medium text-white group-hover:text-blue-300 transition-colors">
                          {formatIncidentType(incident.type)}
                        </p>
                        <p className="mt-0.5 text-xs text-slate-500">
                          {formatTimestamp(incident.timestamp)}
                        </p>
                      </div>
                      <ChevronRight className="h-4 w-4 text-slate-600 group-hover:text-slate-300" />
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </DialogContent>
        ) : null}
      </Dialog>
    </div>
  );
}
