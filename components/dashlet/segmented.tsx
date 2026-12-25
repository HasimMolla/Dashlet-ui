"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export interface SegmentedProps<T extends string> {
  /** Names the group for screen readers. */
  label: string;
  options: readonly (T | { value: T; label: React.ReactNode })[];
  value: T;
  onChange: (value: T) => void;
  size?: "sm" | "md";
  className?: string;
}

/** A row of linked keys where one stays down. Built on radio buttons, so arrow keys work. */
export function Segmented<T extends string>({
  label,
  options,
  value,
  onChange,
  size = "sm",
  className,
}: SegmentedProps<T>) {
  const name = React.useId();
  return (
    <div
      role="radiogroup"
      aria-label={label}
      className={cn(
        "bg-muted inline-flex max-w-full [scrollbar-width:none] overflow-x-auto rounded-md p-[3px]",
        className,
      )}
    >
      {options.map(o => {
        const { value: v, label: text } = typeof o === "string" ? { value: o, label: o } : o;
        return (
          <label
            key={v}
            className={cn(
              "text-muted-foreground hover:text-foreground has-checked:bg-card has-checked:text-foreground has-focus-visible:outline-ring relative flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-sm font-medium whitespace-nowrap transition-colors has-checked:shadow-raised has-focus-visible:outline-2 [&_svg]:size-3.5",
              size === "sm" ? "h-6 px-2 text-xs" : "h-8 px-3 text-[13px]",
            )}
          >
            <input
              type="radio"
              name={name}
              value={v}
              checked={v === value}
              onChange={() => onChange(v)}
              className="absolute inset-0 cursor-pointer opacity-0"
            />
            {text}
          </label>
        );
      })}
    </div>
  );
}
