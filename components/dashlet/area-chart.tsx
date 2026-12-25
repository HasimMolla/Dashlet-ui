"use client";

import * as React from "react";
import { areaPath, clamp, linePath, type Curve, type Point } from "@/lib/dashlet";
import { Plot, read, seriesColor, type PlotProps } from "@/components/dashlet/chart";

export interface AreaChartProps<T extends object> extends PlotProps<T> {
  /** Stack the series, so the top edge is the total. */
  stacked?: boolean;
  curve?: Curve;
}

/** A level over time. Only the first series is filled, so the others stay readable. */
export function AreaChart<T extends object>({
  stacked,
  curve = "smooth",
  ...props
}: AreaChartProps<T>) {
  const { data, series } = props;
  const id = React.useId();
  return (
    <Plot {...props} total={stacked}>
      {({ sx, sy, top, bottom }) => {
        const base = clamp(sy(0), top, bottom);
        if (stacked) {
          let floor = data.map((_, i): Point => [sx(i), base]);
          const run = data.map(() => 0);
          return series.map((s, j) => {
            const edge = data.map((d, i): Point => {
              run[i] += read(d, s.key) ?? 0;
              return [sx(i), sy(run[i])];
            });
            const d = areaPath(edge, floor, curve);
            floor = edge;
            return (
              <path
                key={s.key}
                d={d}
                fill={seriesColor(s, j)}
                className="stroke-card"
                strokeWidth={2}
              />
            );
          });
        }
        return (
          <>
            <defs>
              <pattern id={`${id}dots`} width={5} height={5} patternUnits="userSpaceOnUse">
                <circle cx={1.5} cy={1.5} r={1} fill={seriesColor(series[0], 0)} />
              </pattern>
              <linearGradient id={`${id}fade`} x2={0} y2={1}>
                <stop stopColor="#fff" stopOpacity={0.75} />
                <stop offset={1} stopColor="#fff" stopOpacity={0.06} />
              </linearGradient>
              <mask id={`${id}mask`}>
                <rect width="100%" height={bottom} fill={`url(#${id}fade)`} />
              </mask>
            </defs>
            {series.map((s, j) => {
              const pts = data.map((d, i): Point | null => {
                const v = read(d, s.key);
                return v === null ? null : [sx(i), sy(v)];
              });
              const area = areaPath(pts, base, curve);
              return (
                <g key={s.key}>
                  {j === 0 && (
                    <>
                      <path d={area} fill={seriesColor(s, j)} opacity={0.09} />
                      <path d={area} fill={`url(#${id}dots)`} mask={`url(#${id}mask)`} />
                    </>
                  )}
                  <path
                    d={linePath(pts, curve)}
                    fill="none"
                    stroke={seriesColor(s, j)}
                    strokeWidth={2}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </g>
              );
            })}
          </>
        );
      }}
    </Plot>
  );
}
