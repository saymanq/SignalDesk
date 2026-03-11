"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Search, ShieldAlert, Siren, Video } from "lucide-react";

import { useSignalDeskStore } from "@/lib/store";
import { formatIncidentType, formatTimestamp } from "@/lib/utils";

type ResultCategory = "incident" | "camera" | "alert";

type Result = {
  id: string;
  label: string;
  sublabel: string;
  href: string;
  category: ResultCategory;
};

const categoryConfig: Record<
  ResultCategory,
  { icon: typeof Siren; bg: string; text: string; label: string }
> = {
  incident: {
    icon: Siren,
    bg: "bg-red-500/12",
    text: "text-red-400",
    label: "Incidents",
  },
  camera: {
    icon: Video,
    bg: "bg-blue-500/12",
    text: "text-blue-400",
    label: "Cameras",
  },
  alert: {
    icon: ShieldAlert,
    bg: "bg-amber-500/12",
    text: "text-amber-400",
    label: "Alert Rules",
  },
};

export function CommandPalette({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const router = useRouter();
  const { state } = useSignalDeskStore();
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setQuery("");
      setActiveIndex(0);
      // slight delay so the element is mounted before focus
      const t = setTimeout(() => inputRef.current?.focus(), 30);
      return () => clearTimeout(t);
    }
  }, [open]);

  // Cmd+K / Ctrl+K to close too
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [onClose]);

  const results: Result[] = (() => {
    const q = query.trim().toLowerCase();

    if (!q) {
      // Default: show the 6 most recent incidents
      return state.events.slice(0, 6).map((e) => ({
        id: e.id,
        label: formatIncidentType(e.type),
        sublabel: `${e.location} · ${formatTimestamp(e.timestamp)}`,
        href: `/incidents/${e.id}`,
        category: "incident" as ResultCategory,
      }));
    }

    const incidents: Result[] = state.events
      .filter(
        (e) =>
          e.type.includes(q) ||
          e.location.toLowerCase().includes(q) ||
          e.cameraId.toLowerCase().includes(q) ||
          e.id.toLowerCase().includes(q) ||
          formatIncidentType(e.type).toLowerCase().includes(q),
      )
      .slice(0, 5)
      .map((e) => ({
        id: e.id,
        label: formatIncidentType(e.type),
        sublabel: `${e.location} · ${e.cameraId} · ${formatTimestamp(e.timestamp)}`,
        href: `/incidents/${e.id}`,
        category: "incident" as ResultCategory,
      }));

    const cameras: Result[] = state.cameras
      .filter(
        (c) =>
          c.id.toLowerCase().includes(q) ||
          c.location.toLowerCase().includes(q) ||
          c.status.includes(q),
      )
      .slice(0, 3)
      .map((c) => ({
        id: c.id,
        label: c.id,
        sublabel: `${c.location} · ${c.status} · firmware ${c.firmware}`,
        href: `/devices`,
        category: "camera" as ResultCategory,
      }));

    const alerts: Result[] = state.alerts
      .filter(
        (a) =>
          a.name.toLowerCase().includes(q) ||
          a.condition.toLowerCase().includes(q),
      )
      .slice(0, 3)
      .map((a) => ({
        id: a.id,
        label: a.name,
        sublabel: a.condition,
        href: `/alerts`,
        category: "alert" as ResultCategory,
      }));

    return [...incidents, ...cameras, ...alerts];
  })();

  const navigate = (href: string) => {
    router.push(href);
    onClose();
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((i) => Math.min(i + 1, results.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((i) => Math.max(i - 1, 0));
    } else if (e.key === "Enter" && results[activeIndex]) {
      navigate(results[activeIndex].href);
    }
  };

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  if (!open) return null;

  // Group results by category for section headers
  const grouped: { category: ResultCategory; items: (Result & { globalIndex: number })[] }[] = [];
  let globalIndex = 0;
  const categories: ResultCategory[] = ["incident", "camera", "alert"];
  for (const cat of categories) {
    const items = results
      .filter((r) => r.category === cat)
      .map((r) => ({ ...r, globalIndex: globalIndex++ }));
    if (items.length > 0) grouped.push({ category: cat, items });
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center px-4 pt-[14vh]"
      style={{ background: "rgba(0,0,0,0.65)" }}
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl overflow-hidden rounded-xl border border-[#1e2d42] bg-[#0f1623] shadow-[0_24px_60px_rgba(0,0,0,0.6)]"
        onClick={(e) => e.stopPropagation()}
        onKeyDown={handleKeyDown}
      >
        {/* Input row */}
        <div className="flex items-center gap-3 border-b border-[#1e2d42] px-4 py-3">
          <Search className="h-4 w-4 shrink-0 text-slate-500" />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search incidents, cameras, alert rules…"
            className="min-w-0 flex-1 bg-transparent text-sm text-white outline-none placeholder:text-slate-500"
          />
          {query && (
            <button
              onClick={() => setQuery("")}
              className="text-xs text-slate-600 hover:text-slate-400"
            >
              Clear
            </button>
          )}
          <kbd className="rounded border border-[#1e2d42] bg-[#141c2b] px-1.5 py-0.5 text-[10px] text-slate-600">
            ESC
          </kbd>
        </div>

        {/* Results */}
        <div className="max-h-[400px] overflow-y-auto">
          {results.length === 0 && query.trim() !== "" && (
            <p className="px-4 py-10 text-center text-sm text-slate-500">
              No results for &ldquo;{query}&rdquo;
            </p>
          )}

          {grouped.map(({ category, items }) => {
            const cfg = categoryConfig[category];
            const Icon = cfg.icon;
            return (
              <div key={category}>
                <div className="flex items-center gap-2 px-4 py-2">
                  <Icon className={`h-3 w-3 ${cfg.text}`} />
                  <span className="text-[10px] font-medium uppercase tracking-widest text-slate-600">
                    {cfg.label}
                  </span>
                </div>
                {items.map((result) => {
                  const isActive = result.globalIndex === activeIndex;
                  return (
                    <button
                      key={result.id}
                      onClick={() => navigate(result.href)}
                      onMouseEnter={() => setActiveIndex(result.globalIndex)}
                      className={`flex w-full items-center gap-3 px-4 py-2.5 text-left transition-colors ${
                        isActive ? "bg-blue-500/10" : "hover:bg-white/4"
                      }`}
                    >
                      <div
                        className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${cfg.bg}`}
                      >
                        <Icon className={`h-3.5 w-3.5 ${cfg.text}`} />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p
                          className={`truncate text-sm font-medium ${isActive ? "text-blue-200" : "text-slate-200"}`}
                        >
                          {result.label}
                        </p>
                        <p className="truncate text-xs text-slate-500">{result.sublabel}</p>
                      </div>
                      <ArrowRight
                        className={`h-3.5 w-3.5 shrink-0 transition-colors ${isActive ? "text-blue-400" : "text-slate-700"}`}
                      />
                    </button>
                  );
                })}
              </div>
            );
          })}

          {!query.trim() && (
            <p className="px-4 pb-2 pt-1 text-[10px] text-slate-600">
              Showing recent incidents — type to search all data
            </p>
          )}
        </div>

        {/* Footer hints */}
        <div className="flex items-center gap-4 border-t border-[#1e2d42] px-4 py-2.5">
          <span className="text-[10px] text-slate-600">↑↓ navigate</span>
          <span className="text-[10px] text-slate-600">↵ open</span>
          <span className="text-[10px] text-slate-600">esc close</span>
          <span className="ml-auto text-[10px] text-slate-700">{results.length} result{results.length !== 1 ? "s" : ""}</span>
        </div>
      </div>
    </div>
  );
}
