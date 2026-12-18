"use client";

import { Minus, Plus } from "lucide-react";
import { cn } from "@/lib/utils";

export function Quantity({
  value,
  onChange,
  className,
  size = "default",
}: {
  value: number;
  onChange: (v: number) => void;
  className?: string;
  size?: "default" | "sm";
}) {
  const btn = size === "sm" ? "size-8" : "size-11";
  return (
    <div className={cn("inline-flex items-center rounded-full border border-border bg-card", className)}>
      <button
        type="button"
        aria-label="Decrease quantity"
        className={cn(btn, "grid place-items-center rounded-full transition hover:bg-muted disabled:opacity-40")}
        onClick={() => onChange(value - 1)}
        disabled={value <= 1}
      >
        <Minus className="size-3.5" />
      </button>
      <span className={cn("w-7 text-center tabular-nums", size === "sm" ? "text-sm" : "font-medium")} aria-live="polite">
        {value}
      </span>
      <button
        type="button"
        aria-label="Increase quantity"
        className={cn(btn, "grid place-items-center rounded-full transition hover:bg-muted disabled:opacity-40")}
        onClick={() => onChange(value + 1)}
        disabled={value >= 10}
      >
        <Plus className="size-3.5" />
      </button>
    </div>
  );
}
