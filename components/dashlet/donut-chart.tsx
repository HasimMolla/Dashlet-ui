"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { arcPath, foldTail, percent, sum } from "@/lib/dashlet";
import { ChartView, seriesColor } from "@/components/dashlet/chart";

export interface Part {
  label: string;
  value: number;
  color?: string;
}

export interface DonutChartProps {
  /** Names the chart for screen readers and titles its table. */
  label: string;
  /** Six slices at most; the smallest are folded into "Other". */
  data: Part[];
  format?: (v: number) => string;
  /** Text under the total in the middle. */
  caption?: string;
  className?: string;
}

/** Parts of one whole, with the figures beside it so nobody has to judge angles. */
export function DonutChart({
  label,
  data,
  format = v => v.toLocaleString("en-US"),
  caption = "Total",
  className,
}: DonutChartProps) {
  const [on, setOn] = React.useState<number | null>(null);
  const parts = foldTail(data);
  const total = sum(parts.map(p => p.value));
  return (
    <ChartView
      label={label}
      className={cn("@container", className)}
      columns={["", "Amount", "Share"]}
      rows={parts.map(p => [p.label, format(p.value), percent((p.value / total) * 100, 1)])}
    >
      <div className="flex flex-col items-center gap-4 @xs:flex-row">
        <svg viewBox="0 0 120 120" className="w-36 shrink-0" aria-hidden>
          {parts.map((p, i) => {
            const from = (sum(parts.slice(0, i).map(q => q.value)) / total) * 360;
            const to = from + (p.value / total) * 360;
            return (
              <path
                key={p.label}
                d={arcPath(60, 60, 49, from + 1.4, Math.max(from + 1.6, to - 1.4))}
                fill="none"
                stroke={seriesColor(p, i)}
                strokeWidth={on === i ? 18 : 15}
                opacity={on === null || on === i ? 1 : 0.35}
                className="transition-[stroke-width,opacity]"
                onPointerEnter={() => setOn(i)}
                onPointerLeave={() => setOn(null)}
              />
            );
          })}
          <text
            x={60}
            y={60}
            textAnchor="middle"
            className="fill-foreground text-[17px] font-medium tracking-tight"
          >
            {on === null ? format(total) : percent((parts[on].value / total) * 100)}
          </text>
          <text x={60} y={73} textAnchor="middle" className="fill-muted-foreground text-[8.5px]">
            {on === null ? caption : parts[on].label}
          </text>
        </svg>
        <ul className="w-full min-w-0 flex-1 text-[13px]">
          {parts.map((p, i) => (
            <li
              key={p.label}
              onPointerEnter={() => setOn(i)}
              onPointerLeave={() => setOn(null)}
              className="flex items-center gap-2 border-b py-1.5 last:border-0"
            >
              <span
                className="size-2 shrink-0 rounded-[2px]"
                style={{ background: seriesColor(p, i) }}
              />
              <span className="truncate">{p.label}</span>
              <span className="font-figure ml-auto text-xs">{format(p.value)}</span>
            </li>
          ))}
        </ul>
      </div>
    </ChartView>
  );
}
