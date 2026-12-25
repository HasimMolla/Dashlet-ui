"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { arcPath, polar } from "@/lib/dashlet";
import { ChartView } from "@/components/dashlet/chart";

export interface DayDialProps {
  /** Names the chart for screen readers and titles its table. */
  label: string;
  /** One value per hour, starting at midnight. */
  values: number[];
  format?: (v: number) => string;
  /** The hour to point at, such as 14.5 for half past two. */
  now?: number;
  /** Hours to shade as night: from, to. */
  night?: readonly [number, number];
  /** A line under the figure in the middle. */
  caption?: string;
  /** Any CSS colour. */
  color?: string;
  className?: string;
}

const hour = (h: number) => `${String(h % 24).padStart(2, "0")}:00`;

/** A day as a clock with 24 hours. Midnight is at the top, and longer rays are larger values. */
export function DayDial({
  label,
  values,
  format = v => v.toLocaleString("en-US"),
  now,
  night = [18, 6],
  caption,
  color = "var(--chart-1)",
  className,
}: DayDialProps) {
  const [on, setOn] = React.useState<number | null>(null);
  const max = Math.max(...values) || 1;
  const at = on ?? (now === undefined ? values.indexOf(max) : Math.floor(now));
  const ray = (i: number) => {
    const deg = i * 15 + 7.5;
    const [x0, y0] = polar(100, 100, 44, deg);
    const [x1, y1] = polar(100, 100, 44 + (Math.max(0, values[i]) / max) * 36, deg);
    return `M${x0} ${y0}L${x1} ${y1}`;
  };
  const [nx, ny] = polar(100, 100, 40, (now ?? 0) * 15);
  const [mx, my] = polar(100, 100, 84, (now ?? 0) * 15);
  return (
    <ChartView
      label={label}
      className={className}
      columns={["Hour", label]}
      rows={values.map((v, i) => [hour(i), format(v)])}
    >
      <svg viewBox="0 0 200 200" className={cn("mx-auto w-full max-w-72")} aria-hidden>
        <circle cx={100} cy={100} r={86} className="stroke-border fill-none" />
        <path
          d={arcPath(100, 100, 86, night[0] * 15, (night[1] + (night[1] < night[0] ? 24 : 0)) * 15)}
          className="stroke-foreground fill-none stroke-2"
        />
        {values.map((_, i) => (
          <g key={i} onPointerEnter={() => setOn(i)} onPointerLeave={() => setOn(null)}>
            <path
              d={arcPath(100, 100, 62, i * 15, i * 15 + 15)}
              className="fill-none stroke-transparent stroke-[40]"
              pointerEvents="stroke"
            />
            <path
              d={ray(i)}
              stroke={color}
              strokeWidth={7}
              opacity={i === at ? 1 : 0.42}
              className="pointer-events-none transition-opacity"
            />
          </g>
        ))}
        {[0, 6, 12, 18].map(h => {
          const [x, y] = polar(100, 100, 95, h * 15);
          return (
            <text
              key={h}
              x={x}
              y={y + 3}
              textAnchor="middle"
              className="fill-muted-foreground font-figure text-[8px]"
            >
              {String(h).padStart(2, "0")}
            </text>
          );
        })}
        {now !== undefined && (
          <path
            d={`M${nx} ${ny}L${mx} ${my}`}
            className="stroke-critical pointer-events-none stroke-[1.5]"
            strokeLinecap="round"
          />
        )}
        <text
          x={100}
          y={101}
          textAnchor="middle"
          className="fill-foreground font-display text-[17px] font-medium tracking-tight"
        >
          {format(values[at])}
        </text>
        <text x={100} y={114} textAnchor="middle" className="fill-muted-foreground text-[8px]">
          {on === null && caption ? caption : `${hour(at)} to ${hour(at + 1)}`}
        </text>
      </svg>
    </ChartView>
  );
}
