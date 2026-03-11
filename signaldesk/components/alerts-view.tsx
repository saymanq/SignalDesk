"use client";

import { Bell, BellOff, Info } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardTitle } from "@/components/ui/card";
import { estimateRuleMatches } from "@/lib/selectors";
import { useSignalDeskStore } from "@/lib/store";
import { useFilteredState } from "@/lib/store-filter";

export function AlertsView() {
  const { state: rawState, toggleAlertRule } = useSignalDeskStore();
  const state = useFilteredState(rawState);
  const enabledCount = state.alerts.filter((a) => a.enabled).length;

  return (
    <div className="space-y-5">
      {/* Page header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-lg font-semibold text-white">Alert Rules</h1>
          <p className="mt-0.5 text-sm text-slate-400">
            {enabledCount} of {state.alerts.length} rules active
          </p>
        </div>
      </div>

      {/* Rules list */}
      <div className="grid gap-4 xl:grid-cols-[1fr_320px]">
        <div className="space-y-3">
          {state.alerts.map((alert) => {
            const matches = estimateRuleMatches(alert, state.events);
            return (
              <Card key={alert.id} className="p-5">
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-semibold text-white">{alert.name}</h3>
                      <Badge tone={alert.enabled ? "success" : "neutral"}>
                        {alert.enabled ? "active" : "disabled"}
                      </Badge>
                    </div>
                    <p className="mt-1 text-xs font-mono text-slate-400">{alert.condition}</p>
                    <p className="mt-2 text-xs text-slate-500">
                      {matches} matching incident{matches !== 1 ? "s" : ""} in seeded data
                    </p>
                  </div>
                  <Button
                    variant={alert.enabled ? "secondary" : "primary"}
                    size="sm"
                    className="shrink-0"
                    onClick={() => toggleAlertRule(alert.id)}
                  >
                    {alert.enabled ? (
                      <>
                        <BellOff className="h-3.5 w-3.5" />
                        Disable
                      </>
                    ) : (
                      <>
                        <Bell className="h-3.5 w-3.5" />
                        Enable
                      </>
                    )}
                  </Button>
                </div>
                {/* Match count bar */}
                <div className="mt-4">
                  <div className="mb-1 flex items-center justify-between text-[10px] text-slate-600">
                    <span>Signal coverage</span>
                    <span>{matches} events</span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#1e2d42]">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
                        alert.enabled ? "bg-blue-500" : "bg-slate-600"
                      }`}
                      style={{ width: `${Math.min((matches / 40) * 100, 100)}%` }}
                    />
                  </div>
                </div>
              </Card>
            );
          })}
        </div>

        {/* Rule posture sidebar */}
        <div className="space-y-4">
          <Card>
            <div className="flex items-center gap-2">
              <CardTitle>Rule Posture</CardTitle>
              <Info className="h-4 w-4 text-slate-500" />
            </div>
            <CardDescription className="mt-1">Notes on the current detection setup</CardDescription>
            <div className="mt-4 space-y-3">
              {[
                "Large refunds and camera outages are the dominant live signals in the seeded data.",
                "After-hours motion is disabled by default to demonstrate rule control.",
                "Rules operate on seeded data only — no backend required.",
              ].map((note) => (
                <div
                  key={note}
                  className="flex gap-3 rounded-lg border border-[#1e2d42] bg-[#141c2b] p-3"
                >
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-slate-600" />
                  <p className="text-sm text-slate-400">{note}</p>
                </div>
              ))}
            </div>
          </Card>

          <Card>
            <p className="text-xs font-medium uppercase tracking-widest text-slate-500">Summary</p>
            <div className="mt-3 grid grid-cols-2 gap-3">
              <div className="rounded-lg border border-[#1e2d42] bg-[#141c2b] p-3 text-center">
                <p className="text-2xl font-semibold text-emerald-400">{enabledCount}</p>
                <p className="mt-1 text-xs text-slate-500">Active</p>
              </div>
              <div className="rounded-lg border border-[#1e2d42] bg-[#141c2b] p-3 text-center">
                <p className="text-2xl font-semibold text-slate-400">{state.alerts.length - enabledCount}</p>
                <p className="mt-1 text-xs text-slate-500">Disabled</p>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
