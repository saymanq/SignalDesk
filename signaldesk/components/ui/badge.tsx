import type { HTMLAttributes } from "react";

import { cn } from "@/lib/utils";

type BadgeProps = HTMLAttributes<HTMLSpanElement> & {
  tone?: "default" | "success" | "warning" | "danger" | "neutral";
};

const toneStyles = {
  default: "bg-blue-500/12 text-blue-300 ring-1 ring-blue-500/20",
  success: "bg-emerald-500/12 text-emerald-300 ring-1 ring-emerald-500/20",
  warning: "bg-amber-500/12 text-amber-300 ring-1 ring-amber-500/20",
  danger: "bg-red-500/12 text-red-300 ring-1 ring-red-500/20",
  neutral: "bg-white/6 text-slate-300 ring-1 ring-white/10",
};

export function Badge({ className, tone = "default", ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center rounded-md px-2 py-0.5 text-xs font-medium",
        toneStyles[tone],
        className,
      )}
      {...props}
    />
  );
}
