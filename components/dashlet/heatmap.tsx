"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { inkOn } from "@/lib/dashlet";
import { ChartView, Tip, useTip, useWidth } from "@/components/dashlet/chart";

/** One hue from the face colour up to full strength. */
export const shade = (t: number, color = "var(--chart-1)") =>
  `color-mix(in oklab, ${color} ${Math.round(6 + t * 94)}%, var(--card))`;

/** The "less to more" key shared by every heatmap. */
export function ShadeKey({
  from,
  to,
  color,
  className,
}: {
  from: string;
  to: string;
  color?: string;
  className?: string;
}) {
  return (
    <div className={cn("text-muted-foreground flex items-center gap-2 text-xs", className)}>
      {from}
      <span className="flex gap-px" aria-hidden>
        {[0, 0.25, 0.5, 0.75, 1].map(t => (
          <span
            key={t}
            className="h-2 w-4 first:rounded-l-xs last:rounded-r-xs"
            style={{ background: shade(t, color) }}
          />
        ))}
      </span>
      {to}
    </div>
  );
}

export interface HeatmapProps {
  /** Names the chart for screen readers and titles its table. */
  label: string;
  /** Row names, top to bottom. */
  rows: string[];
  /** Column names, left to right. */
  columns: string[];
  /** values[row][column]. Use null where there is no data. */
  values: (number | null)[][];
  format?: (v: number) => string;
  /** Any CSS colour for the high end. */
  color?: string;
  /** Print the value in each cell. Best under about ten columns. */
  print?: boolean;
  /** Height of one row in pixels. */
  rowHeight?: number;
  className?: string;
}

/** Two categories against each other, such as weekday by hour. */
export function Heatmap({
  label,
  rows,
  columns,
  values,
  format = v => v.toLocaleString("en-US"),
  color = "var(--chart-1)",
  print,
  rowHeight = 22,
  className,
}: HeatmapProps) {
  const [ref, width] = useWidth();
  const [tip, bind] = useTip();
  const known = values.flat().filter(v => v !== null);
  const lo = Math.min(...known);
  const hi = Math.max(...known);
  const longest = Math.max(...columns.map(c => c.length)) * 6.6 + 8;
  const every = Math.ceil(longest / ((width - 40) / columns.length));
  return (
    <ChartView
      label={label}
      className={className}
      columns={["", ...columns]}
      rows={values.map((row, i) => [rows[i], ...row.map(v => (v === null ? "–" : format(v)))])}
    >
      <div ref={ref} data-tip className="relative">
        <div
          className="grid gap-0.5"
          style={{ gridTemplateColumns: `auto repeat(${columns.length}, minmax(0, 1fr))` }}
          aria-hidden
        >
          {values.map((row, i) => (
            <React.Fragment key={rows[i]}>
              <span className="font-figure text-muted-foreground self-center pr-2 text-[10px]">
                {rows[i]}
              </span>
              {row.map((v, j) => {
                const t = v === null ? 0 : (v - lo) / (hi - lo || 1);
                return (
                  <div
                    key={j}
                    {...bind(`${rows[i]}, ${columns[j]}`, [
                      { label: "", value: v === null ? "No data" : format(v) },
                    ])}
                    className={cn(
                      "font-figure hover:outline-foreground grid place-items-center rounded-xs text-[10px] hover:outline-2",
                      v === null && "border border-dashed",
                    )}
                    style={{
                      height: rowHeight,
                      background: v === null ? undefined : shade(t, color),
                      color: print && v !== null ? inkOn(shade(t, color)) : undefined,
                    }}
                  >
                    {print && v !== null && format(v)}
                  </div>
                );
              })}
            </React.Fragment>
          ))}
          <span />
          {columns.map((c, j) => (
            <span
              key={j}
              className="font-figure text-muted-foreground h-4 overflow-visible text-center text-[10px] whitespace-nowrap"
            >
              {j % every === 0 && c}
            </span>
          ))}
        </div>
        <Tip tip={tip} width={width} />
        <ShadeKey className="mt-1 justify-end" from={format(lo)} to={format(hi)} color={color} />
      </div>
    </ChartView>
  );
}
