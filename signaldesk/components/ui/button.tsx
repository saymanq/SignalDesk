"use client";

import type { ButtonHTMLAttributes } from "react";

import { cn } from "@/lib/utils";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "ghost" | "danger";
  size?: "sm" | "md" | "icon";
};

const variantStyles = {
  primary:
    "bg-accent text-white hover:bg-accent-hover",
  secondary:
    "bg-white/8 text-slate-200 ring-1 ring-white/12 hover:bg-white/12 hover:text-white",
  ghost: "bg-transparent text-slate-300 hover:bg-white/8 hover:text-white",
  danger: "bg-red-500/15 text-red-300 ring-1 ring-red-500/25 hover:bg-red-500/25 hover:text-red-200",
};

const sizeStyles = {
  sm: "h-8 px-3 text-xs",
  md: "h-9 px-4 text-sm",
  icon: "h-9 w-9 shrink-0",
};

export function Button({
  className,
  variant = "primary",
  size = "md",
  ...props
}: ButtonProps) {
  return (
    <button
      className={cn(
        "inline-flex shrink-0 items-center justify-center gap-2 rounded-lg font-medium whitespace-nowrap transition-colors duration-150 disabled:cursor-not-allowed disabled:opacity-50",
        variantStyles[variant],
        sizeStyles[size],
        className,
      )}
      {...props}
    />
  );
}
