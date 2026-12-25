"use client";

import * as React from "react";
import { linePath, type Point } from "@/lib/dashlet";
import { ChartView, seriesColor, useWidth } from "@/components/dashlet/chart";

export interface RankChartProps {
  /** Names the chart for screen readers and titles its table. */
  label: string;
  /** Period names, left to right. */
  periods: string[];
  /** Each item's position in every period, 1 being the top. */
  items: { label: string; ranks: number[]; color?: string }[];
  /** Item shown in colour until another is pointed at. */
  focus?: string;
  className?: string;
}

/** Who overtook whom. Point at a line to follow it. */
export function RankChart({ label, periods, items, focus, className }: RankChartProps) {
  const [ref, width] = useWidth();
  const [on, setOn] = React.useState(focus ?? items[0].label);
  const names = Math.max(...items.map(i => i.label.length)) * 6.8 + 16;
  const row = 30;
  const height = items.length * row + 22;
  const sx = (i: number) => 14 + (i / (periods.length - 1)) * (width - names - 28);
  const sy = (rank: number) => (rank - 0.5) * row;
  const lines = items.map((item, i) => ({
    ...item,
    lit: item.label === on,
    ink: item.label === on ? seriesColor(item, 0) : "var(--input)",
    i,
  }));
  return (
    <ChartView
      label={label}
      className={className}
      columns={["", ...periods]}
      rows={items.map(i => [i.label, ...i.ranks.map(r => `#${r}`)])}
    >
      <div ref={ref}>
        <svg viewBox={`0 0 ${width} ${height}`} className="block w-full" aria-hidden>
          {periods.map((p, i) => (
            <text
              key={p}
              x={sx(i)}
              y={height - 4}
              textAnchor="middle"
              className="fill-muted-foreground font-figure text-[10px]"
            >
              {p}
            </text>
          ))}
          {[...lines]
            .sort((a, b) => Number(a.lit) - Number(b.lit))
            .map(l => {
              const pts = l.ranks.map((r, i): Point => [sx(i), sy(r)]);
              return (
                <g key={l.label} onPointerEnter={() => setOn(l.label)}>
                  <path d={linePath(pts)} fill="none" stroke="transparent" strokeWidth={24} />
                  <path
                    d={linePath(pts)}
                    fill="none"
                    stroke={l.ink}
                    strokeWidth={l.lit ? 4 : 3}
                    strokeLinecap="round"
                  />
                  {pts.map(([x, y], i) => (
                    <g key={i}>
                      <circle
                        cx={x}
                        cy={y}
                        r={9}
                        fill={l.lit ? l.ink : "var(--card)"}
                        stroke={l.ink}
                        strokeWidth={2}
                      />
                      <text
                        x={x}
                        y={y}
                        dy="0.36em"
                        textAnchor="middle"
                        className={
                          l.lit
                            ? "font-figure fill-white text-[9px] font-bold"
                            : "fill-muted-foreground font-figure text-[9px]"
                        }
                      >
                        {l.ranks[i]}
                      </text>
                    </g>
                  ))}
                  <text
                    x={width - names + 4}
                    y={sy(l.ranks[l.ranks.length - 1])}
                    dy="0.35em"
                    className={
                      l.lit
                        ? "fill-foreground text-[12px] font-medium"
                        : "fill-muted-foreground text-[12px]"
                    }
                  >
                    {l.label}
                  </text>
                </g>
              );
            })}
        </svg>
      </div>
    </ChartView>
  );
}
