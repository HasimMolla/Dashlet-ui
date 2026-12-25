"use client";

import * as React from "react";
import { polar } from "@/lib/dashlet";
import { ChartView, Legend, read, seriesColor, type Series } from "@/components/dashlet/chart";

export interface RadarChartProps<T extends { label: string }> {
  /** Names the chart for screen readers and titles its table. */
  label: string;
  /** One row per spoke. Five to eight spokes read best. */
  data: T[];
  /** One shape per series. Two at most, so neither hides. */
  series: Series[];
  /** Value at the outer ring. */
  max?: number;
  format?: (v: number) => string;
  className?: string;
}

/** A profile across several scores that share one scale. */
export function RadarChart<T extends { label: string }>({
  label,
  data,
  series,
  max = 100,
  format = String,
  className,
}: RadarChartProps<T>) {
  const [on, setOn] = React.useState<number | null>(null);
  const deg = 360 / data.length;
  const at = (i: number, v: number) => polar(130, 112, (v / max) * 82, i * deg);
  const ring = (v: number) => `M${data.map((_, i) => at(i, v).join(",")).join("L")}Z`;
  return (
    <ChartView
      label={label}
      className={className}
      columns={["", ...series.map(s => s.label)]}
      rows={data.map(d => [d.label, ...series.map(s => format(read(d, s.key) ?? 0))])}
    >
      {series.length > 1 && (
        <Legend items={series.map((s, i) => ({ label: s.label, color: seriesColor(s, i) }))} />
      )}
      <svg viewBox="-20 0 300 224" className="mx-auto block w-full max-w-84" aria-hidden>
        {[0.25, 0.5, 0.75, 1].map(t => (
          <path key={t} d={ring(max * t)} fill="none" className="stroke-border" />
        ))}
        {data.map((d, i) => {
          const [x, y] = polar(130, 112, 97, i * deg);
          const end = at(i, max);
          return (
            <g key={d.label} onPointerEnter={() => setOn(i)} onPointerLeave={() => setOn(null)}>
              <line
                x1={130}
                y1={112}
                x2={end[0]}
                y2={end[1]}
                className={on === i ? "stroke-foreground" : "stroke-border"}
              />
              <circle cx={x} cy={y} r={18} fill="transparent" />
              <text
                x={x}
                y={y}
                dy="0.32em"
                textAnchor={Math.abs(x - 130) < 8 ? "middle" : x > 130 ? "start" : "end"}
                className={
                  on === i
                    ? "fill-foreground text-[10px] font-medium"
                    : "fill-muted-foreground text-[10px]"
                }
              >
                {on === i ? series.map(s => format(read(d, s.key) ?? 0)).join(" / ") : d.label}
              </text>
            </g>
          );
        })}
        {series.map((s, j) => (
          <g key={s.key} className="pointer-events-none">
            <path
              d={`M${data.map((d, i) => at(i, read(d, s.key) ?? 0).join(",")).join("L")}Z`}
              fill={seriesColor(s, j)}
              fillOpacity={0.14}
              stroke={seriesColor(s, j)}
              strokeWidth={2}
              strokeLinejoin="round"
            />
            {data.map((d, i) => {
              const [x, y] = at(i, read(d, s.key) ?? 0);
              return (
                <circle
                  key={i}
                  cx={x}
                  cy={y}
                  r={on === i ? 4 : 2.5}
                  fill={seriesColor(s, j)}
                  className="stroke-card"
                />
              );
            })}
          </g>
        ))}
      </svg>
    </ChartView>
  );
}
