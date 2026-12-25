"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { sum } from "@/lib/dashlet";
import { ChartView, seriesColor } from "@/components/dashlet/chart";

export interface DotChartProps {
  /** Names the chart for screen readers and titles its table. */
  label: string;
  /** Up to six groups. */
  data: { label: string; value: number; color?: string }[];
  format?: (v: number) => string;
  /** How many dots to share out. With 100, one dot is one percent. */
  dots?: number;
  /** Dots in one row. */
  across?: number;
  shape?: "dot" | "square";
  className?: string;
}

/** Hands out whole dots so they always add up to the total. */
export function shareOut(values: number[], dots: number) {
  const total = sum(values) || 1;
  const exact = values.map(v => (v / total) * dots);
  const out = exact.map(Math.floor);
  const order = exact.map((v, i) => [v - out[i], i]).sort((a, b) => b[0] - a[0]);
  for (let k = 0; sum(out) < dots && k < order.length; k++) out[order[k][1]]++;
  return out;
}

/** A share of a hundred people, seats or orders, drawn as that many dots. */
export function DotChart({
  label,
  data,
  format = v => v.toLocaleString("en-US"),
  dots = 100,
  across = 10,
  shape = "dot",
  className,
}: DotChartProps) {
  const [on, setOn] = React.useState<number | null>(null);
  const counts = shareOut(
    data.map(d => d.value),
    dots,
  );
  const owner = counts.flatMap((n, i) => Array<number>(n).fill(i));
  const watch = (i: number) => ({
    onPointerEnter: () => setOn(i),
    onPointerLeave: () => setOn(null),
  });
  return (
    <ChartView
      label={label}
      className={cn("@container", className)}
      columns={["", "Amount"]}
      rows={data.map(d => [d.label, format(d.value)])}
    >
      <div className="flex flex-col gap-4 @xs:flex-row @xs:items-center">
        <div
          className="grid w-full max-w-44 shrink-0 gap-[3px]"
          style={{ gridTemplateColumns: `repeat(${across}, minmax(0, 1fr))` }}
          aria-hidden
        >
          {owner.map((i, k) => (
            <span
              key={k}
              {...watch(i)}
              className={cn(
                "aspect-square transition-opacity",
                shape === "dot" ? "rounded-full" : "rounded-[2px]",
                on !== null && on !== i && "opacity-25",
              )}
              style={{ background: seriesColor(data[i], i) }}
            />
          ))}
        </div>
        <ul className="min-w-0 flex-1 text-[13px]">
          {data.map((d, i) => (
            <li key={d.label} {...watch(i)} className="flex items-center gap-2 py-1">
              <span
                className={cn(
                  "size-2 shrink-0",
                  shape === "dot" ? "rounded-full" : "rounded-[2px]",
                )}
                style={{ background: seriesColor(d, i) }}
              />
              <span className="truncate">{d.label}</span>
              <span className="font-figure ml-auto pl-2 text-xs">{format(d.value)}</span>
            </li>
          ))}
        </ul>
      </div>
    </ChartView>
  );
}
