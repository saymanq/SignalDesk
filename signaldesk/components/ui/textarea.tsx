import type { TextareaHTMLAttributes } from "react";

import { cn } from "@/lib/utils";

export function Textarea({
  className,
  ...props
}: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      className={cn(
        "min-h-32 w-full rounded-lg border border-[#1e2d42] bg-[#141c2b] px-3 py-2.5 text-sm text-white outline-none placeholder:text-slate-500 transition-colors focus:border-blue-500/50 focus:bg-[#162030] resize-y",
        className,
      )}
      {...props}
    />
  );
}
