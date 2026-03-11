"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { ChevronRight, Search, SlidersHorizontal } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Card, CardDescription, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { filterIncidents, getIncidentFilterOptions } from "@/lib/selectors";
import { useSignalDeskStore } from "@/lib/store";
import { useFilteredState, useStoreFilter } from "@/lib/store-filter";
import { formatCurrency, formatIncidentType, formatTimestamp } from "@/lib/utils";

export function IncidentsView() {
  const router = useRouter();
  const { state: rawState } = useSignalDeskStore();
  const { selectedStore } = useStoreFilter();
  const state = useFilteredState(rawState);
  const options = getIncidentFilterOptions(state);
  const [filters, setFilters] = useState({
    search: "",
    type: "all",
    severity: "all",
    status: "all",
    location: "all",
  });

  const incidents = filterIncidents(state, filters);

  return (
    <div className="space-y-5">
      {/* Page header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-lg font-semibold text-white">Incident Feed</h1>
          <p className="mt-0.5 text-sm text-slate-400">
            {incidents.length} incidents · {selectedStore ?? "All Stores"} · click any row to investigate
          </p>
        </div>
      </div>

      {/* Filters */}
      <Card className="p-4">
        <div className="flex flex-wrap items-center gap-2">
          <SlidersHorizontal className="h-4 w-4 shrink-0 text-slate-500" />
          <div className="relative min-w-[200px] flex-1">
            <Input
              value={filters.search}
              onChange={(e) => setFilters((c) => ({ ...c, search: e.target.value }))}
              className="pl-8"
              placeholder="Search incidents, cameras, stores…"
            />
            <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
          </div>
          <FilterSelect
            label="Type"
            allLabel="All Types"
            value={filters.type}
            onChange={(v) => setFilters((c) => ({ ...c, type: v }))}
            options={["all", ...options.types]}
          />
          <FilterSelect
            label="Severity"
            allLabel="All Severities"
            value={filters.severity}
            onChange={(v) => setFilters((c) => ({ ...c, severity: v }))}
            options={["all", ...options.severities]}
          />
          <FilterSelect
            label="Status"
            allLabel="All Statuses"
            value={filters.status}
            onChange={(v) => setFilters((c) => ({ ...c, status: v }))}
            options={["all", ...options.statuses]}
          />
          <FilterSelect
            label="Location"
            allLabel="All Locations"
            value={filters.location}
            onChange={(v) => setFilters((c) => ({ ...c, location: v }))}
            options={["all", ...options.locations]}
          />
        </div>
      </Card>

      {/* Table */}
      <Card className="p-0">
        <div className="flex items-center justify-between border-b border-[#1e2d42] px-5 py-4">
          <div>
            <CardTitle>Investigation Queue</CardTitle>
            <CardDescription className="mt-0.5">
              Click a row to open footage, notes, and AI summary
            </CardDescription>
          </div>
          <Badge tone="neutral">{incidents.length} results</Badge>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead>
              <tr className="border-b border-[#1e2d42]">
                <th className="px-5 py-3 text-xs font-medium text-slate-500">Event</th>
                <th className="px-3 py-3 text-xs font-medium text-slate-500">Location</th>
                <th className="px-3 py-3 text-xs font-medium text-slate-500">Timestamp</th>
                <th className="px-3 py-3 text-xs font-medium text-slate-500">Amount</th>
                <th className="px-3 py-3 text-xs font-medium text-slate-500">Severity</th>
                <th className="px-3 py-3 text-xs font-medium text-slate-500">Status</th>
                <th className="px-3 py-3 text-xs font-medium text-slate-500" />
              </tr>
            </thead>
            <tbody>
              {incidents.map((incident) => (
                <tr
                  key={incident.id}
                  onClick={() => router.push(`/incidents/${incident.id}`)}
                  className="group cursor-pointer border-b border-[#1e2d42]/50 transition-colors hover:bg-[#141c2b] last:border-0"
                >
                  <td className="px-5 py-3.5">
                    <p className="font-medium text-white group-hover:text-blue-300 transition-colors">
                      {formatIncidentType(incident.type)}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500">{incident.cameraId}</p>
                  </td>
                  <td className="px-3 py-3.5 text-sm text-slate-400">{incident.location}</td>
                  <td className="px-3 py-3.5 text-xs text-slate-400">
                    {formatTimestamp(incident.timestamp)}
                  </td>
                  <td className="px-3 py-3.5 text-sm text-slate-300">
                    {incident.amount > 0 ? formatCurrency(incident.amount) : <span className="text-slate-600">—</span>}
                  </td>
                  <td className="px-3 py-3.5">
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
                  <td className="px-3 py-3.5">
                    <Badge tone="neutral">{incident.status}</Badge>
                  </td>
                  <td className="px-3 py-3.5">
                    <ChevronRight className="h-4 w-4 text-slate-600 transition-colors group-hover:text-slate-300" />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {incidents.length === 0 && (
            <div className="px-5 py-12 text-center text-sm text-slate-500">
              No incidents match your filters.
            </div>
          )}
        </div>
      </Card>
    </div>
  );
}

function FilterSelect({
  label,
  allLabel,
  value,
  onChange,
  options,
}: {
  label: string;
  allLabel: string;
  value: string;
  onChange: (value: string) => void;
  options: string[];
}) {
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="h-9 rounded-lg border border-[#1e2d42] bg-[#141c2b] px-3 text-sm text-white outline-none transition-colors hover:border-[#2a3d56] focus:border-blue-500/50"
      aria-label={label}
    >
      {options.map((option) => (
        <option key={option} value={option} className="bg-[#0f1623]">
          {option === "all" ? allLabel : formatIncidentType(option)}
        </option>
      ))}
    </select>
  );
}
