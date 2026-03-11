"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { Brain, ChevronLeft, CircleAlert, Clock, MapPin, MessageSquare, ShieldAlert } from "lucide-react";
import Link from "next/link";

import { generateInvestigationSummary } from "@/app/actions";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { getIncidentById, getRelatedIncidents } from "@/lib/selectors";
import { useSignalDeskStore } from "@/lib/store";
import { createId, formatCurrency, formatIncidentType, formatTimestamp } from "@/lib/utils";

export function IncidentDetailView({ incidentId }: { incidentId: string }) {
  const { state, addIncidentComment, cacheAiSummary, saveIncidentNotes, updateIncidentStatus } =
    useSignalDeskStore();
  const incident = getIncidentById(state, incidentId);
  const related = incident
    ? getRelatedIncidents(state, incident.cameraId, incident.id)
    : [];
  const [commentDraft, setCommentDraft] = useState("");
  const [isPending, startTransition] = useTransition();

  if (!incident) {
    return (
      <Card>
        <CardTitle>Incident not found</CardTitle>
        <CardDescription className="mt-2">
          The requested incident is not available in the local data snapshot.
        </CardDescription>
      </Card>
    );
  }

  const addComment = () => {
    const value = commentDraft.trim();
    if (!value) return;
    addIncidentComment(incident.id, {
      id: createId("cmt"),
      text: value,
      createdAt: new Date().toISOString(),
    });
    setCommentDraft("");
    toast.success("Comment added.");
  };

  const escalateIncident = () => {
    updateIncidentStatus(incident.id, "investigating");
    addIncidentComment(incident.id, {
      id: createId("cmt"),
      text: "Escalated to the regional security desk for manual review.",
      createdAt: new Date().toISOString(),
    });
    toast.success("Incident escalated.");
  };

  const requestSummary = () => {
    startTransition(async () => {
      const result = await generateInvestigationSummary(incident.id);
      if (result.error) {
        toast.error(result.error);
        return;
      }
      if (result.summary) {
        cacheAiSummary(incident.id, result.summary);
        toast.success("AI summary generated.");
      }
    });
  };

  return (
    <div className="space-y-5">
      {/* Back + header */}
      <div>
        <Link
          href="/incidents"
          className="mb-3 inline-flex items-center gap-1.5 text-xs text-slate-500 transition hover:text-slate-300"
        >
          <ChevronLeft className="h-3.5 w-3.5" />
          Back to Incidents
        </Link>
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-lg font-semibold text-white">
              {formatIncidentType(incident.type)}
            </h1>
            <p className="mt-0.5 text-sm text-slate-400">{incident.id}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Badge
              tone={
                incident.severity === "high"
                  ? "danger"
                  : incident.severity === "medium"
                    ? "warning"
                    : "success"
              }
            >
              {incident.severity} severity
            </Badge>
            <Badge tone="neutral">{incident.status}</Badge>
          </div>
        </div>
      </div>

      {/* Main 3-col layout */}
      <section className="grid gap-4 xl:grid-cols-[260px_1fr_260px]">
        {/* Left: metadata + actions */}
        <div className="space-y-4">
          <Card>
            <CardTitle>Event Details</CardTitle>
            <div className="mt-4 space-y-3">
              <MetadataRow icon={Clock} label="Time" value={formatTimestamp(incident.timestamp)} />
              <MetadataRow icon={MapPin} label="Location" value={incident.location} />
              <MetadataRow
                label="Transaction"
                value={incident.amount > 0 ? formatCurrency(incident.amount) : "N/A"}
              />
              <MetadataRow label="Camera" value={incident.cameraId} mono />
              <MetadataRow label="Status" value={incident.status} />
            </div>
          </Card>

          <Card>
            <CardTitle>Actions</CardTitle>
            <div className="mt-4 flex flex-col gap-2">
              <Button
                className="w-full justify-start"
                onClick={() => updateIncidentStatus(incident.id, "investigating")}
              >
                Mark Investigating
              </Button>
              <Button
                variant="secondary"
                className="w-full justify-start"
                onClick={() => updateIncidentStatus(incident.id, "resolved")}
              >
                Mark Resolved
              </Button>
              <Button
                variant="danger"
                className="w-full justify-start"
                onClick={escalateIncident}
              >
                <ShieldAlert className="h-4 w-4" />
                Escalate
              </Button>
            </div>
          </Card>
        </div>

        {/* Middle: video + AI */}
        <Card className="overflow-hidden">
          <div className="flex items-center justify-between">
            <CardTitle>Camera Footage</CardTitle>
            <Badge tone="neutral">Demo clip</Badge>
          </div>
          <div className="mt-4 overflow-hidden rounded-lg border border-[#1e2d42] bg-black">
            <video
              controls
              preload="metadata"
              className="aspect-video w-full object-cover"
              src={incident.clip}
            >
              Your browser does not support video playback.
            </video>
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            <Button onClick={requestSummary} disabled={isPending}>
              <Brain className="h-4 w-4" />
              {isPending ? "Generating…" : "AI Summary"}
            </Button>
            <Button variant="secondary" onClick={escalateIncident}>
              <CircleAlert className="h-4 w-4" />
              Flag for review
            </Button>
          </div>
          {incident.aiSummary ? (
            <div className="mt-4 rounded-lg border border-blue-500/20 bg-blue-500/8 p-4">
              <p className="mb-2 text-xs font-medium uppercase tracking-widest text-blue-400">
                AI Summary
              </p>
              <p className="text-sm leading-relaxed text-slate-200">{incident.aiSummary}</p>
            </div>
          ) : (
            <div className="mt-4 rounded-lg border border-dashed border-[#1e2d42] p-4">
              <p className="text-sm text-slate-500">
                Generate an AI summary to speed up shift handoff and investigation notes.
              </p>
            </div>
          )}
        </Card>

        {/* Right: camera context + related */}
        <div className="space-y-4">
          {incident.camera && (
            <Card>
              <CardTitle>Camera Context</CardTitle>
              <div className="mt-4 space-y-3">
                <MetadataRow label="Camera ID" value={incident.camera.id} mono />
                <MetadataRow
                  label="Status"
                  value={incident.camera.status}
                  valueClass={
                    incident.camera.status === "online"
                      ? "text-emerald-400"
                      : incident.camera.status === "degraded"
                        ? "text-amber-400"
                        : "text-red-400"
                  }
                />
                <MetadataRow label="Last heartbeat" value={incident.camera.lastHeartbeat} />
                <MetadataRow label="Firmware" value={incident.camera.firmware} mono />
              </div>
            </Card>
          )}

          <Card>
            <p className="text-xs font-medium uppercase tracking-widest text-slate-500">
              Same camera · recent
            </p>
            <div className="mt-3 space-y-2">
              {related.length === 0 ? (
                <p className="text-sm text-slate-600">No other incidents on this camera.</p>
              ) : (
                related.map((item) => (
                  <Link
                    key={item.id}
                    href={`/incidents/${item.id}`}
                    className="group flex items-center justify-between rounded-lg border border-[#1e2d42] bg-[#141c2b] px-3 py-2.5 transition-colors hover:border-[#1e3a5f] hover:bg-[#162030]"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-white group-hover:text-blue-300">
                        {formatIncidentType(item.type)}
                      </p>
                      <p className="text-xs text-slate-500">{formatTimestamp(item.timestamp)}</p>
                    </div>
                    <ChevronLeft className="ml-2 h-3.5 w-3.5 rotate-180 shrink-0 text-slate-600 group-hover:text-slate-400" />
                  </Link>
                ))
              )}
            </div>
          </Card>
        </div>
      </section>

      {/* Notes + comments */}
      <section className="grid gap-4 xl:grid-cols-2">
        <Card>
          <CardTitle>Investigation Notes</CardTitle>
          <CardDescription className="mt-1">
            Persisted locally — survives page refresh
          </CardDescription>
          <Textarea
            className="mt-4"
            value={incident.notes}
            onChange={(e) => saveIncidentNotes(incident.id, e.target.value)}
            placeholder="Capture what the footage shows, who handled the transaction, and what still needs follow-up."
          />
        </Card>

        <Card>
          <div className="flex items-center gap-2">
            <CardTitle>Comments</CardTitle>
            <MessageSquare className="h-4 w-4 text-slate-500" />
          </div>
          <CardDescription className="mt-1">
            {incident.comments.length} comment{incident.comments.length !== 1 ? "s" : ""}
          </CardDescription>
          <div className="mt-4 flex gap-2">
            <Input
              value={commentDraft}
              onChange={(e) => setCommentDraft(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && addComment()}
              placeholder="Add a comment… (Enter to submit)"
            />
            <Button onClick={addComment}>Post</Button>
          </div>
          <div className="mt-4 space-y-2">
            {incident.comments.length === 0 ? (
              <div className="rounded-lg border border-dashed border-[#1e2d42] p-4 text-center text-sm text-slate-500">
                No comments yet
              </div>
            ) : (
              incident.comments.map((comment) => (
                <div
                  key={comment.id}
                  className="rounded-lg border border-[#1e2d42] bg-[#141c2b] p-3"
                >
                  <p className="text-sm text-slate-200">{comment.text}</p>
                  <p className="mt-1.5 text-[10px] uppercase tracking-widest text-slate-600">
                    {formatTimestamp(comment.createdAt)}
                  </p>
                </div>
              ))
            )}
          </div>
        </Card>
      </section>
    </div>
  );
}

function MetadataRow({
  icon: Icon,
  label,
  value,
  mono,
  valueClass,
}: {
  icon?: typeof Clock;
  label: string;
  value: string;
  mono?: boolean;
  valueClass?: string;
}) {
  return (
    <div className="flex items-center justify-between gap-3 border-b border-[#1e2d42]/60 pb-3 last:border-0 last:pb-0">
      <span className="flex items-center gap-1.5 text-xs text-slate-500">
        {Icon && <Icon className="h-3 w-3 shrink-0" />}
        {label}
      </span>
      <span
        className={`text-right text-xs font-medium ${mono ? "font-mono text-slate-300" : ""} ${valueClass ?? "text-white"}`}
      >
        {value}
      </span>
    </div>
  );
}
