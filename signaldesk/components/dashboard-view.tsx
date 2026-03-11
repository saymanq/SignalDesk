"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { motion } from "motion/react";
import {
  Area,
  AreaChart,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
} from "recharts";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  ChevronRight,
  Clock,
  ShieldAlert,
  VideoOff,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Card, CardDescription, CardTitle } from "@/components/ui/card";
import {
  getAttentionItems,
  getDashboardMetrics,
  getEventTimeline,
  getEventTypeBreakdown,
  getRecentIncidents,
} from "@/lib/selectors";
import { useSignalDeskStore } from "@/lib/store";
import { useFilteredState, useStoreFilter } from "@/lib/store-filter";
import { formatCurrency, formatIncidentType, formatTimestamp } from "@/lib/utils";

const pieColors = ["#3b82f6", "#22c55e", "#f59e0b", "#ef4444", "#a78bfa", "#64748b"];

export function DashboardView() {
  const { state: rawState } = useSignalDeskStore();
  const { selectedStore } = useStoreFilter();
  const state = useFilteredState(rawState);
  const chartsReady = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
  const metrics = getDashboardMetrics(state);
  const eventBreakdown = getEventTypeBreakdown(state);
  const timeline = getEventTimeline(state);
  const recentIncidents = getRecentIncidents(state);
  const attentionItems = getAttentionItems(state);

  return (
    <div className="space-y-5">
      {/* Page header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-lg font-semibold text-white">Operations Dashboard</h1>
          <p className="mt-0.5 text-sm text-slate-400">
            Mar 11, 2026 · {selectedStore ? selectedStore : "All Stores"}
          </p>
        </div>
        <div className="flex items-center gap-2 rounded-lg border border-[#1e2d42] bg-[#0f1623] px-3 py-1.5">
          <span className="h-2 w-2 rounded-full bg-emerald-400" />
          <span className="text-xs text-slate-400">Live</span>
        </div>
      </div>

      {/* Metric cards */}
      <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {metrics.map((metric, index) => (
          <motion.div
            key={metric.label}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.05, duration: 0.2 }}
          >
            <MetricCard metric={metric} />
          </motion.div>
        ))}
      </section>

      {/* Priority queue + charts row */}
      <section className="grid gap-4 xl:grid-cols-[320px_1fr]">
        {/* Priority queue */}
        <Card className="flex flex-col">
          <div className="flex items-center justify-between">
            <CardTitle>Needs attention</CardTitle>
            <AlertTriangle className="h-4 w-4 text-amber-400" />
          </div>
          <p className="mt-1 text-xs text-slate-500">High-severity open incidents</p>
          <div className="mt-4 flex-1 space-y-2">
            {attentionItems.length === 0 ? (
              <div className="flex items-center gap-2 rounded-lg border border-dashed border-[#1e2d42] px-4 py-6 text-center">
                <CheckCircle2 className="mx-auto h-5 w-5 text-emerald-400" />
                <span className="text-sm text-slate-400">No urgent items</span>
              </div>
            ) : (
              attentionItems.map((incident) => (
                <Link
                  key={incident.id}
                  href={`/incidents/${incident.id}`}
                  className="group flex items-center justify-between rounded-lg border border-[#1e2d42] bg-[#141c2b] px-4 py-3 transition-colors hover:border-[#1e3a5f] hover:bg-[#162030]"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-white">
                      {formatIncidentType(incident.type)}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500">{incident.location}</p>
                  </div>
                  <div className="ml-3 flex shrink-0 items-center gap-2">
                    <Badge tone="danger">{incident.severity}</Badge>
                    <ChevronRight className="h-3.5 w-3.5 text-slate-600 transition group-hover:text-slate-300" />
                  </div>
                </Link>
              ))
            )}
          </div>
          <Link
            href="/incidents"
            className="mt-4 flex items-center gap-1.5 text-xs text-blue-400 transition hover:text-blue-300"
          >
            View all incidents
            <ArrowRight className="h-3 w-3" />
          </Link>
        </Card>

        {/* Event timeline */}
        <Card>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Event Timeline</CardTitle>
              <CardDescription className="mt-1">
                Hourly event volume · blue = all events, red = critical
              </CardDescription>
            </div>
            <Badge tone="neutral">Today</Badge>
          </div>
          <div className="mt-4 h-64">
            {chartsReady ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={timeline}>
                  <defs>
                    <linearGradient id="totalFill" x1="0" x2="0" y1="0" y2="1">
                      <stop offset="0%" stopColor="#3b82f6" stopOpacity={0.3} />
                      <stop offset="100%" stopColor="#3b82f6" stopOpacity={0.02} />
                    </linearGradient>
                    <linearGradient id="critFill" x1="0" x2="0" y1="0" y2="1">
                      <stop offset="0%" stopColor="#ef4444" stopOpacity={0.3} />
                      <stop offset="100%" stopColor="#ef4444" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <Tooltip
                    contentStyle={{
                      background: "#0f1623",
                      border: "1px solid #1e2d42",
                      borderRadius: 8,
                      fontSize: 12,
                    }}
                    labelStyle={{ color: "#94a3b8" }}
                  />
                  <Area
                    type="monotone"
                    dataKey="count"
                    stroke="#3b82f6"
                    fill="url(#totalFill)"
                    strokeWidth={1.5}
                    name="Total"
                  />
                  <Area
                    type="monotone"
                    dataKey="critical"
                    stroke="#ef4444"
                    fill="url(#critFill)"
                    strokeWidth={1.5}
                    name="Critical"
                  />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full rounded-lg border border-[#1e2d42] bg-[#141c2b]" />
            )}
          </div>
        </Card>
      </section>

      {/* Recent events + event types row */}
      <section className="grid gap-4 xl:grid-cols-[1fr_300px]">
        {/* Recent events table */}
        <Card>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Recent Events</CardTitle>
              <CardDescription className="mt-1">
                Click any row to open the incident investigation
              </CardDescription>
            </div>
            <Link
              href="/incidents"
              className="flex items-center gap-1.5 text-xs text-blue-400 transition hover:text-blue-300"
            >
              Full feed
              <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
          <div className="mt-4 overflow-x-auto">
            <table className="min-w-full text-left text-sm">
              <thead>
                <tr className="border-b border-[#1e2d42]">
                  <th className="pb-2.5 pr-4 text-xs font-medium text-slate-500">Event</th>
                  <th className="pb-2.5 pr-4 text-xs font-medium text-slate-500">Location</th>
                  <th className="pb-2.5 pr-4 text-xs font-medium text-slate-500">Time</th>
                  <th className="pb-2.5 pr-4 text-xs font-medium text-slate-500">Severity</th>
                  <th className="pb-2.5 text-xs font-medium text-slate-500">Status</th>
                </tr>
              </thead>
              <tbody>
                {recentIncidents.map((incident) => (
                  <tr
                    key={incident.id}
                    className="group border-b border-[#1e2d42]/50 last:border-0"
                  >
                    <td className="py-3 pr-4">
                      <Link
                        href={`/incidents/${incident.id}`}
                        className="block"
                      >
                        <span className="font-medium text-white transition group-hover:text-blue-300">
                          {formatIncidentType(incident.type)}
                        </span>
                        <span className="mt-0.5 block text-xs text-slate-500">
                          {incident.amount > 0 ? formatCurrency(incident.amount) : incident.cameraId}
                        </span>
                      </Link>
                    </td>
                    <td className="py-3 pr-4 text-xs text-slate-400">{incident.location}</td>
                    <td className="py-3 pr-4 text-xs text-slate-400">
                      <span className="flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        {formatTimestamp(incident.timestamp)}
                      </span>
                    </td>
                    <td className="py-3 pr-4">
                      <Badge
                        tone={
                          incident.severity === "high"
                            ? "danger"
                            : incident.severity === "medium"
                              ? "warning"
                              : "success"
                        }
                      >
                        {incident.severity}
                      </Badge>
                    </td>
                    <td className="py-3">
                      <Badge tone="neutral">{incident.status}</Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        {/* Event breakdown */}
        <Card>
          <CardTitle>Event Types</CardTitle>
          <CardDescription className="mt-1">Breakdown across 40 seeded events</CardDescription>
          <div className="mt-4 h-44">
            {chartsReady ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={eventBreakdown}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={50}
                    outerRadius={72}
                    paddingAngle={3}
                  >
                    {eventBreakdown.map((segment, index) => (
                      <Cell
                        key={segment.name}
                        fill={pieColors[index % pieColors.length]}
                      />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      background: "#0f1623",
                      border: "1px solid #1e2d42",
                      borderRadius: 8,
                      fontSize: 12,
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full rounded-lg border border-[#1e2d42] bg-[#141c2b]" />
            )}
          </div>
          <div className="mt-3 space-y-1.5">
            {eventBreakdown.slice(0, 5).map((segment, index) => (
              <div
                key={segment.name}
                className="flex items-center justify-between text-xs"
              >
                <div className="flex items-center gap-2">
                  <span
                    className="h-2 w-2 shrink-0 rounded-full"
                    style={{ backgroundColor: pieColors[index % pieColors.length] }}
                  />
                  <span className="text-slate-400">{formatIncidentType(segment.name)}</span>
                </div>
                <span className="font-medium text-white">{segment.value}</span>
              </div>
            ))}
          </div>
        </Card>
      </section>

      {/* Control notes */}
      <Card>
        <CardTitle>Shift Handoff Notes</CardTitle>
        <CardDescription className="mt-1">Quick-glance context for the incoming operator</CardDescription>
        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          {[
            { icon: VideoOff, text: "Store #301 has two unresolved camera health incidents tied to checkout 4.", tone: "warning" as const },
            { icon: ShieldAlert, text: "Large refund activity concentrated in Stores #102 and #118 after 11:00.", tone: "danger" as const },
            { icon: AlertTriangle, text: "After-hours motion appears clustered on entrances with degraded firmware.", tone: "neutral" as const },
          ].map(({ icon: Icon, text, tone }) => (
            <div
              key={text}
              className="flex gap-3 rounded-lg border border-[#1e2d42] bg-[#141c2b] p-4"
            >
              <Icon className={`mt-0.5 h-4 w-4 shrink-0 ${tone === "warning" ? "text-amber-400" : tone === "danger" ? "text-red-400" : "text-slate-500"}`} />
              <p className="text-sm text-slate-300">{text}</p>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}

function MetricCard({ metric }: { metric: { label: string; value: number; changeLabel: string } }) {
  const isAlert = metric.label.toLowerCase().includes("alert") || metric.label.toLowerCase().includes("high");
  const isGood = metric.value === 0;

  return (
    <Card className="flex flex-col gap-3">
      <p className="text-xs font-medium text-slate-500">{metric.label}</p>
      <p
        className={`text-3xl font-semibold tabular-nums ${
          isGood ? "text-emerald-400" : isAlert ? "text-red-400" : "text-white"
        }`}
      >
        {metric.value}
      </p>
      <p className="text-xs text-slate-600">{metric.changeLabel}</p>
    </Card>
  );
}
