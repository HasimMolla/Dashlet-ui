"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { ChartView, Tip, useTip, useWidth } from "@/components/dashlet/chart";

export interface PixelChartProps {
  /** Names the chart for screen readers and titles its table. */
  label: string;
  data: { label: string; value: number; color?: string }[];
  format?: (v: number) => string;
  /** Pixels in a full column. */
  rows?: number;
  /** The value of a full column. Defaults to the largest one. */
  max?: number;
  /** "dot" for round pixels. */
  shape?: "square" | "dot";
  /** Any CSS colour. */
  color?: string;
  className?: string;
}

/** Columns of small pixels, lit from the bottom. Values are rounded to one pixel; the exact ones show on hover. */
export function PixelChart({
  label,
  data,
  format = v => v.toLocaleString("en-US"),
  rows = 10,
  max = Math.max(...data.map(d => d.value)),
  shape = "square",
  color = "var(--chart-1)",
  className,
}: PixelChartProps) {
  const [ref, width] = useWidth();
  const [tip, bind] = useTip();
  const longest = Math.max(...data.map(d => d.label.length)) * 6.4 + 6;
  const every = Math.ceil(longest / (width / data.length));
  return (
    <ChartView
      label={label}
      className={className}
      columns={["", label]}
      rows={data.map(d => [d.label, format(d.value)])}
    >
      <div ref={ref} data-tip className="relative">
        <div className="flex" aria-hidden>
          {data.map((d, i) => {
            const lit = Math.max(d.value > 0 ? 1 : 0, Math.round((d.value / max) * rows));
            return (
              <div
                key={i}
                className="group flex min-w-0 flex-1 flex-col items-center gap-[3px] px-[1.5px]"
                {...bind(d.label, [{ label: "", value: format(d.value) }])}
              >
                {Array.from({ length: rows }, (_, r) => {
                  const on = rows - r <= lit;
                  return (
                    <span
                      key={r}
                      className={cn(
                        "aspect-square w-full max-w-4",
                        shape === "dot" ? "rounded-full" : "rounded-[2px]",
                        !on && "bg-foreground/7 group-hover:bg-foreground/12",
                      )}
                      style={on ? { background: d.color ?? color } : undefined}
                    />
                  );
                })}
                <span className="text-muted-foreground font-figure h-4 pt-1 text-[10px] leading-none whitespace-nowrap">
                  {i % every === 0 && d.label}
                </span>
              </div>
            );
          })}
        </div>
        <Tip tip={tip} width={width} />
      </div>
    </ChartView>
  );
}
