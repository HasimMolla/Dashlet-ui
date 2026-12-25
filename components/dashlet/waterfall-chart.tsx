"use client";

import { barPath } from "@/lib/dashlet";
import { Plot, type PlotProps } from "@/components/dashlet/chart";

export interface WaterfallStep {
  label: string;
  /** A change, or the full amount when `total` is set. */
  value: number;
  /** Draw from zero, for opening and closing balances. */
  total?: boolean;
}

export interface WaterfallChartProps extends Pick<
  PlotProps<WaterfallStep>,
  "label" | "height" | "format" | "axisFormat" | "className"
> {
  data: WaterfallStep[];
}

/** How an opening figure became a closing one, change by change. */
export function WaterfallChart({ data, format = String, ...props }: WaterfallChartProps) {
  const bars = data.reduce<(WaterfallStep & { from: number; to: number })[]>((done, d) => {
    const level = done.at(-1)?.to ?? 0;
    return [...done, { ...d, from: d.total ? 0 : level, to: d.total ? d.value : level + d.value }];
  }, []);
  const edges = bars.flatMap(b => [b.from, b.to]);
  const hi = Math.max(...edges);
  // Zoom to the changes when they are small next to the totals. The totals then
  // carry a break mark, because their height no longer starts at zero.
  const floor = Math.min(...bars.filter(b => !b.total).flatMap(b => [b.from, b.to]));
  const base = floor > hi * 0.6 ? floor - (hi - floor) * 0.9 : Math.min(0, ...edges);
  return (
    <Plot
      {...props}
      data={bars}
      x="label"
      series={[{ key: "value", label: "Amount" }]}
      format={format}
      band
      axis={false}
      grid={false}
      domain={[base, hi + (hi - base) * 0.12]}
    >
      {({ sx, sy, step }) => {
        const w = Math.min(44, step * 0.62);
        return bars.map((b, i) => {
          const y0 = sy(Math.max(b.from, base));
          const h = y0 - sy(b.to);
          const next = bars[i + 1];
          return (
            <g key={b.label}>
              {next && (
                <line
                  x1={sx(i) + w / 2}
                  x2={sx(i + 1) - w / 2}
                  y1={sy(b.to)}
                  y2={sy(b.to)}
                  className="stroke-input"
                />
              )}
              <path
                d={barPath(sx(i) - w / 2, y0, w, h, 4)}
                fill={
                  b.total ? "var(--foreground)" : b.value >= 0 ? "var(--chart-1)" : "var(--chart-2)"
                }
              />
              {b.total && base > 0 && (
                <path
                  d={`M${sx(i) - w / 2 - 3},${y0 - 12}l${w / 4 + 1.5},-5l${w / 4 + 1.5},5l${w / 4 + 1.5},-5l${w / 4 + 1.5},5`}
                  fill="none"
                  strokeWidth={4}
                  className="stroke-card"
                />
              )}
              <text
                x={sx(i)}
                y={Math.min(y0, sy(b.to)) - 7}
                textAnchor="middle"
                className="fill-foreground font-figure text-[10px]"
              >
                {!b.total && b.value > 0 ? "+" : ""}
                {format(b.value)}
              </text>
            </g>
          );
        });
      }}
    </Plot>
  );
}
