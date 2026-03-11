"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  ChevronLeft,
  ChevronRight,
  Command,
  LayoutDashboard,
  Menu,
  Search,
  ShieldAlert,
  Siren,
  Store,
  Video,
  X,
} from "lucide-react";

import { CommandPalette } from "@/components/command-palette";
import { cn } from "@/lib/utils";
import { useSignalDeskStore } from "@/lib/store";
import { getStoreLocations, useStoreFilter } from "@/lib/store-filter";

const navigation = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/incidents", label: "Incidents", icon: Siren },
  { href: "/devices", label: "Devices", icon: Video },
  { href: "/alerts", label: "Alerts", icon: ShieldAlert },
];

export function SignalDeskShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [desktopCollapsed, setDesktopCollapsed] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const { state } = useSignalDeskStore();
  const { selectedStore, setSelectedStore } = useStoreFilter();
  const stores = getStoreLocations(state);

  // Cmd+K / Ctrl+K global shortcut
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setPaletteOpen((open) => !open);
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

  return (
    <div className="min-h-screen bg-[#080d16] text-slate-100">
      <CommandPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} />

      <div className="mx-auto flex min-h-screen w-full max-w-[1680px]">
        {/* Desktop sidebar */}
        <aside
          className={cn(
            "hidden border-r border-[#1e2d42] bg-[#0a1020] lg:flex lg:flex-col",
            desktopCollapsed ? "w-[64px]" : "w-[240px]",
            "transition-[width] duration-200",
          )}
        >
          <SidebarContent
            pathname={pathname}
            collapsed={desktopCollapsed}
            onToggleCollapse={() => setDesktopCollapsed((c) => !c)}
          />
        </aside>

        {/* Mobile sidebar overlay */}
        <AnimatePresence>
          {mobileOpen ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm lg:hidden"
              onClick={() => setMobileOpen(false)}
            >
              <motion.aside
                initial={{ x: -16, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                exit={{ x: -16, opacity: 0 }}
                className="h-full w-[240px] border-r border-[#1e2d42] bg-[#0a1020]"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="flex items-center justify-between border-b border-[#1e2d42] px-4 py-4">
                  <div className="flex items-center gap-2.5">
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-500/15">
                      <Command className="h-4 w-4 text-blue-400" />
                    </div>
                    <span className="font-semibold text-white">SignalDesk</span>
                  </div>
                  <button
                    onClick={() => setMobileOpen(false)}
                    className="rounded-lg p-1.5 text-slate-400 transition hover:bg-white/8 hover:text-white"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
                <SidebarContent
                  pathname={pathname}
                  onNavigate={() => setMobileOpen(false)}
                />
              </motion.aside>
            </motion.div>
          ) : null}
        </AnimatePresence>

        {/* Main content */}
        <div className="flex min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-30 flex items-center gap-2 border-b border-[#1e2d42] bg-[#080d16]/90 px-4 py-3 backdrop-blur-sm sm:gap-3 sm:px-6">
            <button
              className="rounded-lg p-1.5 text-slate-400 transition hover:bg-white/8 hover:text-white lg:hidden"
              onClick={() => setMobileOpen(true)}
            >
              <Menu className="h-5 w-5" />
            </button>

            {/* Search bar — opens command palette */}
            <button
              onClick={() => setPaletteOpen(true)}
              className="flex h-9 flex-1 items-center gap-2 rounded-lg border border-[#1e2d42] bg-[#141c2b] px-3 text-sm text-slate-500 transition hover:border-[#2a3d56] hover:text-slate-400 sm:max-w-xs"
            >
              <Search className="h-3.5 w-3.5 shrink-0" />
              <span className="hidden sm:block">Search…</span>
              <kbd className="ml-auto hidden rounded border border-[#1e2d42] bg-[#0f1623] px-1.5 py-0.5 text-[10px] text-slate-600 sm:block">
                ⌘K
              </kbd>
            </button>

            {/* Store filter picker */}
            <div className="flex items-center gap-1.5 rounded-lg border border-[#1e2d42] bg-[#141c2b] px-2.5 py-2">
              <Store className="h-3.5 w-3.5 shrink-0 text-slate-500" />
              <select
                value={selectedStore ?? "all"}
                onChange={(e) =>
                  setSelectedStore(e.target.value === "all" ? null : e.target.value)
                }
                className="bg-transparent text-sm text-white outline-none"
                aria-label="Filter by store"
              >
                <option value="all" className="bg-[#0f1623]">
                  All Stores
                </option>
                {stores.map((store) => (
                  <option key={store} value={store} className="bg-[#0f1623]">
                    {store}
                  </option>
                ))}
              </select>
            </div>

            {/* Active store badge */}
            {selectedStore && (
              <div className="hidden items-center gap-1.5 rounded-lg border border-blue-500/25 bg-blue-500/10 px-2.5 py-1.5 sm:flex">
                <span className="text-xs font-medium text-blue-300">{selectedStore}</span>
                <button
                  onClick={() => setSelectedStore(null)}
                  className="text-blue-400/60 transition hover:text-blue-300"
                  aria-label="Clear store filter"
                >
                  <X className="h-3 w-3" />
                </button>
              </div>
            )}

            <div className="ml-auto flex items-center gap-2">
              <div className="hidden items-center gap-2.5 rounded-lg border border-[#1e2d42] bg-[#0f1623] px-3 py-2 sm:flex">
                <div className="h-7 w-7 rounded-full bg-blue-500/30 ring-1 ring-blue-500/40" />
                <div>
                  <p className="text-xs font-medium text-white">Dana Mercer</p>
                  <p className="text-[10px] text-slate-500">Regional Ops</p>
                </div>
              </div>
            </div>
          </header>

          <main className="flex-1 px-4 py-5 sm:px-6 lg:px-8 lg:py-6">
            <motion.div
              key={pathname}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2, ease: "easeOut" }}
            >
              {children}
            </motion.div>
          </main>
        </div>
      </div>
    </div>
  );
}

function SidebarContent({
  pathname,
  collapsed = false,
  onNavigate,
  onToggleCollapse,
}: {
  pathname: string;
  collapsed?: boolean;
  onNavigate?: () => void;
  onToggleCollapse?: () => void;
}) {
  return (
    <div className="flex flex-1 flex-col overflow-hidden">
      {/* Logo — only on desktop sidebar (mobile has its own header) */}
      {!onNavigate && (
        <div
          className={cn(
            "flex items-center border-b border-[#1e2d42] py-4",
            collapsed ? "justify-center px-0" : "gap-2.5 px-4",
          )}
        >
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-blue-500/15">
            <Command className="h-4 w-4 text-blue-400" />
          </div>
          {!collapsed && (
            <div className="min-w-0">
              <p className="truncate font-semibold text-white">SignalDesk</p>
              <p className="text-[10px] uppercase tracking-widest text-slate-500">
                Control Room
              </p>
            </div>
          )}
        </div>
      )}

      {/* Navigation */}
      <nav className="flex-1 space-y-0.5 px-2 py-3">
        {navigation.map((item) => {
          const active = pathname === item.href;
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onNavigate}
              title={collapsed ? item.label : undefined}
              aria-label={item.label}
              className={cn(
                "group flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                collapsed && "justify-center px-0 py-3",
                active
                  ? "bg-blue-500/15 text-blue-300"
                  : "text-slate-400 hover:bg-white/6 hover:text-slate-100",
              )}
            >
              <Icon
                className={cn(
                  "h-4 w-4 shrink-0",
                  active
                    ? "text-blue-400"
                    : "text-slate-500 group-hover:text-slate-300",
                )}
              />
              {!collapsed && item.label}
            </Link>
          );
        })}
      </nav>

      {/* Shift readiness widget */}
      {!collapsed && (
        <div className="mx-3 mb-3 rounded-lg border border-[#1e2d42] bg-[#141c2b] p-4">
          <p className="text-[10px] uppercase tracking-widest text-slate-500">
            Shift Readiness
          </p>
          <p className="mt-1.5 text-2xl font-semibold text-white">4 sites</p>
          <p className="mt-1 text-xs text-slate-400">need review this shift</p>
        </div>
      )}

      {/* Collapse button — clearly separated at bottom */}
      {onToggleCollapse && (
        <div
          className={cn(
            "border-t border-[#1e2d42] p-2",
            collapsed && "flex justify-center",
          )}
        >
          <button
            type="button"
            onClick={onToggleCollapse}
            title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            className={cn(
              "flex items-center gap-2 rounded-lg px-3 py-2 text-xs text-slate-500 transition-colors hover:bg-white/6 hover:text-slate-300",
              collapsed && "w-10 justify-center px-0 py-2.5",
            )}
          >
            {collapsed ? (
              <ChevronRight className="h-4 w-4" />
            ) : (
              <>
                <ChevronLeft className="h-4 w-4" />
                <span>Collapse</span>
              </>
            )}
          </button>
        </div>
      )}
    </div>
  );
}
