"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { areaPath, linePath, scale, type Point } from "@/lib/dashlet";
import { useWidth } from "@/components/dashlet/chart";

export interface LiveChartProps extends React.ComponentProps<"div"> {
  /** Names the chart for screen readers. */
  label: string;
  /** Readings so far, oldest first. Add to the end to move the trace. */
  values: number[];
  /** How many readings fit across the screen. */
  window?: number;
  domain?: [number, number];
  format?: (v: number) => string;
  /** Readings above this turn the trace red. */
  limit?: number;
  height?: number;
}

/** A trace on a scope for readings that arrive every second. */
export function LiveChart({
  label,
  values,
  window: size = 60,
  domain = [0, 100],
  format = String,
  limit,
  height = 160,
  className,
  ...props
}: LiveChartProps) {
  const [ref, width] = useWidth();
  const shown = values.slice(-size);
  const now = shown[shown.length - 1] ?? 0;
  const sx = scale(0, size - 1, 0, width - 14);
  const sy = scale(domain[0], domain[1], height - 8, Math.min(32, height * 0.2));
  const pts = shown.map((v, i): Point => [sx(size - shown.length + i), sy(v)]);
  const hot = limit !== undefined && now > limit;
  const ink = hot ? "var(--critical)" : "var(--primary-text)";
  const cell = width / 12;
  const id = React.useId();
  return (
    <div
      ref={ref}
      role="img"
      aria-label={`${label}: now ${format(now)}`}
      className={cn(
        "bg-tray text-foreground relative overflow-hidden rounded-md",
        className,
      )}
      {...props}
    >
      <svg viewBox={`0 0 ${width} ${height}`} className="block w-full" aria-hidden>
        <pattern id={id} width={cell} height={height / 5} patternUnits="userSpaceOnUse">
          <path
            d={`M${cell},0H0V${height / 5}`}
            fill="none"
            className="stroke-foreground/9"
            strokeWidth={1.5}
          />
        </pattern>
        <rect width={width} height={height} fill={`url(#${id})`} />
        {limit !== undefined && (
          <line
            x1={0}
            x2={width}
            y1={sy(limit)}
            y2={sy(limit)}
            stroke="var(--critical)"
            strokeDasharray="6 4"
            strokeWidth={1.5}
          />
        )}
        {pts.length > 1 && (
          <>
            <path d={areaPath(pts, height, "linear")} fill={ink} opacity={0.12} />
            <path
              d={linePath(pts, "linear")}
              fill="none"
              stroke={ink}
              strokeWidth={2}
              strokeLinejoin="round"
            />
            <circle cx={pts[pts.length - 1][0]} cy={sy(now)} r={4} fill={ink} />
            <circle cx={pts[pts.length - 1][0]} cy={sy(now)} r={8} fill={ink} opacity={0.25} />
          </>
        )}
      </svg>
      <span className="bg-tray/75 absolute top-1.5 left-2 rounded-xs px-1 py-0.5 text-xs">
        {label}
      </span>
      <span
        className="font-figure absolute top-1.5 right-3 text-base font-bold"
        style={hot ? { color: ink } : undefined}
      >
        {format(now)}
      </span>
    </div>
  );
}
