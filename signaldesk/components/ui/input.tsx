import type { InputHTMLAttributes } from "react";

import { cn } from "@/lib/utils";

export function Input({ className, ...props }: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      className={cn(
        "h-9 w-full rounded-lg border border-[#1e2d42] bg-[#141c2b] px-3 text-sm text-white outline-none placeholder:text-slate-500 transition-colors focus:border-blue-500/50 focus:bg-[#162030]",
        className,
      )}
      {...props}
    />
  );
}
