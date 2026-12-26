"use client";

import * as React from "react";
import { scale } from "@/lib/dashlet";
import { ChartView, seriesColor, Tip, useTip, useWidth } from "@/components/dashlet/chart";

export interface TimelineChartProps {
  /** Names the chart for screen readers and titles its table. */
  label: string;
  /** One lane per row. `start` and `end` use the same units as `domain`. */
  rows: {
    label: string;
    items: {
      label: string;
      start: number;
      end: number;
      color?: string;
      /** Share finished, 0 to 1. */ done?: number;
    }[];
  }[];
  /** First and last value on the ruler. */
  domain: [number, number];
  /** Major marks on the ruler. */
  marks: { at: number; label: string }[];
  /** Draws the needle at the current moment. */
  now?: number;
  /** Formats a start or end for the tooltip and the table. */
  format?: (v: number) => string;
  className?: string;
}

/** Work laid out on a ruler: project plans, theatre lists, shift rotas. */
export function TimelineChart({
  label,
  rows,
  domain,
  marks,
  now,
  format = String,
  className,
}: TimelineChartProps) {
  const id = React.useId();
  const [ref, width] = useWidth(720);
  const [tip, bind] = useTip();
  const names = Math.min(140, Math.max(...rows.map(r => r.label.length)) * 7.2 + 14);
  const sx = scale(domain[0], domain[1], names, width - 4);
  const lane = 34;
  const height = rows.length * lane + 24;
  return (
    <ChartView
      label={label}
      className={className}
      columns={["", "Lane", "Start", "End"]}
      rows={rows.flatMap(r => r.items.map(i => [i.label, r.label, format(i.start), format(i.end)]))}
    >
      <div ref={ref} data-tip className="relative">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="block w-full overflow-visible"
          aria-hidden
        >
          {marks.map((m, i) => (
            <g key={i}>
              <line x1={sx(m.at)} x2={sx(m.at)} y1={18} y2={height} className="stroke-border/70" />
              <line
                x1={sx(m.at)}
                x2={sx(m.at)}
                y1={14}
                y2={20}
                className="stroke-muted-foreground"
              />
              <text
                x={sx(m.at)}
                y={9}
                textAnchor={
                  i === marks.length - 1 && sx(m.at) > width - 24 ? "end" : i ? "middle" : "start"
                }
                className="fill-muted-foreground font-figure text-[10px]"
              >
                {m.label}
              </text>
            </g>
          ))}
          {rows.map((row, r) => {
            const y = 24 + r * lane;
            return (
              <g key={row.label}>
                <line x1={0} x2={width} y1={y + lane} y2={y + lane} className="stroke-border/70" />
                <text y={y + lane / 2} dy="0.35em" className="fill-foreground text-[12px]">
                  {row.label}
                </text>
                {row.items.map((item, i) => {
                  const x = sx(item.start) + 1;
                  const w = Math.max(3, sx(item.end) - sx(item.start) - 2);
                  const ink = seriesColor(item, 0);
                  return (
                    <g
                      key={i}
                      {...bind(item.label, [
                        { label: "", value: `${format(item.start)} – ${format(item.end)}` },
                      ])}
                    >
                      <clipPath id={`${id}-${r}-${i}`}>
                        <rect x={x} y={y + 6} width={w} height={lane - 12} rx={4} />
                      </clipPath>
                      <g clipPath={`url(#${id}-${r}-${i})`}>
                        <rect
                          x={x}
                          y={y + 6}
                          width={w}
                          height={lane - 12}
                          fill={ink}
                          opacity={0.24}
                        />
                        {item.done !== undefined && (
                          <rect
                            x={x}
                            y={y + 6}
                            width={w * item.done}
                            height={lane - 12}
                            fill={ink}
                            opacity={0.32}
                          />
                        )}
                        <rect x={x} y={y + 6} width={4} height={lane - 12} fill={ink} />
                        <text
                          x={x + 10}
                          y={y + lane / 2}
                          dy="0.35em"
                          className="fill-foreground text-[11px] font-medium"
                        >
                          {w > item.label.length * 6 + 14 && item.label}
                        </text>
                      </g>
                    </g>
                  );
                })}
              </g>
            );
          })}
          {now !== undefined && (
            <g className="pointer-events-none">
              <line
                x1={sx(now)}
                x2={sx(now)}
                y1={16}
                y2={height}
                className="stroke-critical"
                strokeWidth={1.5}
              />
              <path d={`M${sx(now)},20l-4.5,-8h9z`} className="fill-critical" />
            </g>
          )}
        </svg>
        <Tip tip={tip} width={width} />
      </div>
    </ChartView>
  );
}
