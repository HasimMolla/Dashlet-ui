"use client";

import * as React from "react";
import { barPath } from "@/lib/dashlet";
import { Plot, read, seriesColor, type PlotProps } from "@/components/dashlet/chart";

export interface BarChartProps<T extends object> extends PlotProps<T> {
  /** Stack the series in one column instead of placing them side by side. */
  stacked?: boolean;
  /** Draw columns as lit cells, like a level meter. Heights stay exact. */
  led?: boolean;
  /** Keep matching columns in colour and dim the rest. */
  highlight?: (row: T, index: number) => boolean;
  /** Print the value on each cap. Only for a handful of columns. */
  labels?: boolean;
}

/** Amounts per period or category: grouped, stacked, or below zero. */
export function BarChart<T extends object>({
  stacked,
  led,
  highlight,
  labels,
  ...props
}: BarChartProps<T>) {
  const { data, series, format = String } = props;
  const id = React.useId();
  return (
    <Plot {...props} band total={stacked}>
      {({ sx, sy, step }) => {
        const lanes = stacked ? 1 : series.length;
        const w = Math.max(1, Math.min(24, (step * 0.74) / lanes - 2));
        const zero = sy(0);
        return (
          <>
            {led && (
              <defs>
                {series.map((s, j) => (
                  <pattern
                    key={s.key}
                    id={`${id}${j}`}
                    width={w}
                    height={5}
                    y={zero}
                    patternUnits="userSpaceOnUse"
                  >
                    <rect y={1.5} width={999} height={3.5} fill={seriesColor(s, j)} />
                  </pattern>
                ))}
              </defs>
            )}
            {data.map((d, i) => {
              const dim = highlight && !highlight(d, i);
              let up = 0;
              let down = 0;
              return (
                <g key={i}>
                  {series.map((s, j) => {
                    const v = read(d, s.key);
                    if (!v) return null;
                    const from = stacked ? (v > 0 ? up : down) : 0;
                    if (stacked) {
                      if (v > 0) up += v;
                      else down += v;
                    }
                    const x = stacked
                      ? sx(i) - w / 2
                      : sx(i) - (lanes * (w + 2) - 2) / 2 + j * (w + 2);
                    const y0 = sy(from) - (from ? 2 * Math.sign(v) : 0);
                    const h = y0 - sy(from + v);
                    if (h * v <= 0) return null;
                    const fill = led ? `url(#${id}${j})` : seriesColor(s, j);
                    const last =
                      !stacked || !series.slice(j + 1).some(q => (read(d, q.key) ?? 0) * v > 0);
                    return (
                      <React.Fragment key={s.key}>
                        <path
                          d={barPath(x, y0, w, h, led || !last ? 0 : 4)}
                          fill={fill}
                          opacity={dim ? 0.32 : 1}
                        />
                        {labels && last && (
                          <text
                            x={x + w / 2}
                            y={y0 - h + (v > 0 ? -6 : 14)}
                            textAnchor="middle"
                            className="fill-foreground font-figure text-[10px]"
                          >
                            {format(stacked ? from + v : v)}
                          </text>
                        )}
                      </React.Fragment>
                    );
                  })}
                </g>
              );
            })}
          </>
        );
      }}
    </Plot>
  );
}
