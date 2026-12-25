"use client";

import * as React from "react";
import { ChartView, Tip, useTip, useWidth } from "@/components/dashlet/chart";
import { Iso, project, type Box } from "@/components/dashlet/iso";

export interface BlockChartProps {
  /** Names the chart for screen readers and titles its table. */
  label: string;
  /** Names along the front, left to right. Eight at most. */
  columns: string[];
  /** One row of blocks each, from front to back. One row makes a plain bar chart. */
  rows: { label: string; values: number[]; color?: string }[];
  format?: (v: number) => string;
  /** Height of the tallest block, in blocks. */
  tall?: number;
  className?: string;
}

/** Bars as solid blocks on a floor. For a headline comparison; with one row, the figures are printed in front. */
export function BlockChart({
  label,
  columns,
  rows,
  format = v => v.toLocaleString("en-US"),
  tall = 4,
  className,
}: BlockChartProps) {
  const [ref, width] = useWidth();
  const [tip, bind] = useTip();
  const max = Math.max(...rows.flatMap(r => r.values)) || 1;
  const step = 1.55;
  const n = rows.length;
  const deep = n * step + 0.55;
  const wide = columns.length * step + 0.55;
  const place = (i: number, j: number) => [0.55 + i * step, 0.55 + (n - 1 - j) * step] as const;
  const boxes: Box[] = [
    {
      at: [0, 0, -0.18],
      size: [wide, deep, 0.18],
      color: "var(--tray)",
    },
    ...rows.flatMap((r, j) =>
      r.values.map((v, i): Box => {
        const [x, y] = place(i, j);
        return {
          at: [x, y],
          size: [1, 1, Math.max(0.04, (v / max) * tall)],
          color: r.color ?? `var(--chart-${j + 1})`,
          group: {
            className: "transition-opacity hover:opacity-80",
            ...bind(n > 1 ? `${r.label}, ${columns[i]}` : columns[i], [
              { label: "", value: format(v) },
            ]),
          },
        };
      }),
    ),
  ];
  return (
    <ChartView
      label={label}
      className={className}
      columns={["", ...rows.map(r => r.label)]}
      rows={columns.map((c, i) => [c, ...rows.map(r => format(r.values[i]))])}
    >
      <div ref={ref} data-tip className="relative">
        <Iso boxes={boxes} pad={0.9} className="mx-auto max-w-xl" aria-hidden>
          {columns.map((c, i) => {
            const [x, y] = project([place(i, 0)[0] + 0.05, deep + 0.25, 0]);
            return (
              <g key={c} transform={`matrix(0.866 0.5 0 1 ${x} ${y + 0.4})`}>
                {n === 1 && (
                  <text className="fill-foreground font-figure text-[0.44px] font-medium">
                    {format(rows[0].values[i])}
                  </text>
                )}
                <text y={n === 1 ? 0.55 : 0} className="fill-muted-foreground text-[0.42px]">
                  {c}
                </text>
              </g>
            );
          })}
        </Iso>
        <Tip tip={tip} width={width} />
      </div>
    </ChartView>
  );
}
