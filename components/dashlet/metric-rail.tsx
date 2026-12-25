"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { Delta, type DeltaProps } from "@/components/dashlet/delta";

export interface MetricRailProps<K extends string> {
  /** Names the group for screen readers. */
  label: string;
  metrics: {
    key: K;
    label: string;
    value: string;
    delta?: number;
    good?: DeltaProps["good"];
    deltaSuffix?: string;
  }[];
  value: K;
  onChange: (key: K) => void;
  className?: string;
  /** The chart for the chosen metric. */
  children: React.ReactNode;
}

/** A row of figures that double as tabs. Pick one and the chart below follows. */
export function MetricRail<K extends string>({
  label,
  metrics,
  value,
  onChange,
  className,
  children,
}: MetricRailProps<K>) {
  const name = React.useId();
  return (
    <section
      className={cn("bg-card flex min-w-0 flex-col overflow-hidden rounded-lg border", className)}
    >
      <div
        role="radiogroup"
        aria-label={label}
        className="grid [scrollbar-width:none] auto-cols-[minmax(8.5rem,1fr)] grid-flow-col divide-x overflow-x-auto border-b"
      >
        {metrics.map(m => (
          <label
            key={m.key}
            className="bg-tray/60 hover:bg-tray has-checked:bg-card has-focus-visible:outline-ring relative cursor-pointer px-4 pt-3 pb-3.5 transition-colors has-focus-visible:outline-2 has-focus-visible:-outline-offset-2"
          >
            <input
              type="radio"
              name={name}
              checked={m.key === value}
              onChange={() => onChange(m.key)}
              className="peer absolute inset-0 cursor-pointer opacity-0"
            />
            <span className="bg-primary absolute inset-x-0 -bottom-px h-0.5 opacity-0 peer-checked:opacity-100" />
            <span className="text-muted-foreground block truncate text-xs">{m.label}</span>
            <span className="mt-1 flex flex-wrap items-baseline gap-x-2 gap-y-1">
              <span className="font-display text-[22px] leading-none font-medium tracking-tight tabular-nums">
                {m.value}
              </span>
              {m.delta !== undefined && (
                <Delta
                  value={m.delta}
                  good={m.good}
                  suffix={m.deltaSuffix}
                  className="text-xs [&_svg]:size-3"
                />
              )}
            </span>
          </label>
        ))}
      </div>
      <div className="flex-1 p-4">{children}</div>
    </section>
  );
}
