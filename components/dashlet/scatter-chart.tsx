"use client";

import * as React from "react";
import { scale, ticks } from "@/lib/dashlet";
import { ChartView, Legend, Tip, useWidth } from "@/components/dashlet/chart";

export interface ScatterPoint {
  label: string;
  x: number;
  y: number;
  /** Sizes the bubble by area. */
  size?: number;
  /** Colours by group. Three groups at most stay tellable apart here. */
  group?: string;
}

export interface ScatterChartProps {
  /** Names the chart for screen readers and titles its table. */
  label: string;
  data: ScatterPoint[];
  xLabel: string;
  yLabel: string;
  /** What the bubble size means. */
  sizeLabel?: string;
  xFormat?: (v: number) => string;
  yFormat?: (v: number) => string;
  /** Lines that split the plot into four quadrants. */
  split?: { x: number; y: number };
  height?: number;
  className?: string;
}

/** Two measures against each other. Points to the nearest dot, so small ones are easy to read. */
export function ScatterChart({
  label,
  data,
  xLabel,
  yLabel,
  sizeLabel = "Size",
  xFormat = String,
  yFormat = String,
  split,
  height = 280,
  className,
}: ScatterChartProps) {
  const [ref, width] = useWidth();
  const [on, setOn] = React.useState<number | null>(null);
  const groups = [...new Set(data.map(d => d.group ?? ""))];
  const color = (d: ScatterPoint) => `var(--chart-${groups.indexOf(d.group ?? "") + 1})`;

  const span = (key: "x" | "y") => {
    const all = data.map(d => d[key]);
    return ticks(Math.min(...all), Math.max(...all), 4);
  };
  const xt = span("x");
  const yt = span("y");
  const left = Math.max(...yt.map(t => yFormat(t).length)) * 6.6 + 12;
  const bottom = height - 40;
  const sx = scale(xt[0], xt[xt.length - 1], left, width - 14);
  const sy = scale(yt[0], yt[yt.length - 1], bottom, 22);
  const most = Math.max(...data.map(d => d.size ?? 1));
  const radius = (d: ScatterPoint) => (d.size ? 4 + Math.sqrt(d.size / most) * 16 : 5);

  const near = (e: React.PointerEvent) => {
    const box = e.currentTarget.getBoundingClientRect();
    const px = e.clientX - box.left;
    const py = e.clientY - box.top;
    const far = data.map(d => Math.hypot(sx(d.x) - px, sy(d.y) - py) - radius(d));
    const i = far.indexOf(Math.min(...far));
    setOn(far[i] < 28 ? i : null);
  };
  const step = (e: React.KeyboardEvent) => {
    const by = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (!by) return;
    e.preventDefault();
    const order = data.map((_, i) => i).sort((a, b) => data[a].x - data[b].x);
    const at = on === null ? (by > 0 ? -1 : 0) : order.indexOf(on);
    setOn(order[(at + by + order.length) % order.length]);
  };
  const p = on === null ? null : data[on];

  return (
    <ChartView
      label={label}
      className={className}
      columns={[
        "",
        ...(groups[0] ? ["Group"] : []),
        xLabel,
        yLabel,
        ...(data[0]?.size ? [sizeLabel] : []),
      ]}
      rows={data.map(d => [
        d.label,
        ...(groups[0] ? [d.group!] : []),
        xFormat(d.x),
        yFormat(d.y),
        ...(d.size ? [d.size.toLocaleString("en-US")] : []),
      ])}
    >
      {groups.length > 1 && (
        <Legend
          className="mb-2"
          items={groups.map((g, i) => ({ label: g, color: `var(--chart-${i + 1})` }))}
        />
      )}
      <div
        ref={ref}
        tabIndex={0}
        role="group"
        aria-label={`${label}. Use the left and right arrow keys to move between points.`}
        onPointerMove={near}
        onPointerLeave={() => setOn(null)}
        onBlur={() => setOn(null)}
        onKeyDown={step}
        className="relative rounded-sm"
      >
        <span className="sr-only" aria-live="polite">
          {p && `${p.label}: ${xLabel} ${xFormat(p.x)}, ${yLabel} ${yFormat(p.y)}`}
        </span>
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="block w-full overflow-visible"
          aria-hidden
        >
          <text y={9} className="fill-muted-foreground text-[11px]">
            {yLabel}
          </text>
          <text
            x={width - 14}
            y={height - 3}
            textAnchor="end"
            className="fill-muted-foreground text-[11px]"
          >
            {xLabel}
          </text>
          {yt.map(t => (
            <g key={t}>
              <line x1={left} x2={width - 14} y1={sy(t)} y2={sy(t)} className="stroke-border/70" />
              <text
                x={left - 8}
                y={sy(t)}
                dy="0.32em"
                textAnchor="end"
                className="fill-muted-foreground font-figure text-[10px]"
              >
                {yFormat(t)}
              </text>
            </g>
          ))}
          {xt.map(t => (
            <g key={t}>
              <line
                x1={sx(t)}
                x2={sx(t)}
                y1={bottom + 4}
                y2={bottom + 10}
                className="stroke-muted-foreground"
              />
              <text
                x={sx(t)}
                y={bottom + 22}
                textAnchor="middle"
                className="fill-muted-foreground font-figure text-[10px]"
              >
                {xFormat(t)}
              </text>
            </g>
          ))}
          {split && (
            <path
              d={`M${sx(split.x)},16V${bottom}M${left},${sy(split.y)}H${width - 14}`}
              strokeDasharray="6 4"
              strokeWidth={1.5}
              className="stroke-muted-foreground/60"
            />
          )}
          {data.map((d, i) => (
            <circle
              key={d.label}
              cx={sx(d.x)}
              cy={sy(d.y)}
              r={radius(d)}
              fill={color(d)}
              fillOpacity={d.size ? (on === i ? 0.75 : 0.4) : 1}
              stroke={d.size ? color(d) : "var(--card)"}
              strokeWidth={d.size ? 1.5 : 2}
            />
          ))}
          {p && (
            <circle
              cx={sx(p.x)}
              cy={sy(p.y)}
              r={radius(p) + 3}
              fill="none"
              strokeWidth={1.5}
              className="stroke-foreground"
            />
          )}
        </svg>
        <Tip
          width={width}
          tip={
            p && {
              x: sx(p.x),
              y: sy(p.y) - 12,
              title: p.label,
              rows: [
                { label: xLabel, value: xFormat(p.x) },
                { label: yLabel, value: yFormat(p.y) },
                ...(p.size ? [{ label: sizeLabel, value: p.size.toLocaleString("en-US") }] : []),
              ],
            }
          }
        />
      </div>
    </ChartView>
  );
}
