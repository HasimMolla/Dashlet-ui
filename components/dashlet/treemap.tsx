"use client";

import { inkOn, percent, squarify, sum } from "@/lib/dashlet";
import { ChartView, Tip, useTip, useWidth } from "@/components/dashlet/chart";

export interface TreemapProps {
  /** Names the chart for screen readers and titles its table. */
  label: string;
  /** Area shows `value`. `change` tints the tile green or red. Without it, bigger tiles are darker. */
  data: { label: string; value: number; change?: number }[];
  format?: (v: number) => string;
  height?: number;
  className?: string;
}

/** Many parts of one whole, sized by share. */
export function Treemap({
  label,
  data,
  format = v => v.toLocaleString("en-US"),
  height = 260,
  className,
}: TreemapProps) {
  const [ref, width] = useWidth();
  const [tip, bind] = useTip();
  const items = data.filter(d => d.value > 0).sort((a, b) => b.value - a.value);
  const total = sum(items.map(d => d.value));
  const tiles = squarify(
    items.map(d => d.value),
    width,
    height,
  );
  const swing = Math.max(...items.map(d => Math.abs(d.change ?? 0)), 0.01);
  const signed = (c: number) => `${c > 0 ? "+" : ""}${percent(c, 1)}`;
  const fill = (d: (typeof items)[number]) =>
    d.change === undefined
      ? `color-mix(in oklab, var(--chart-1) ${Math.round(24 + (d.value / items[0].value) * 76)}%, var(--muted))`
      : `color-mix(in oklab, var(--${d.change < 0 ? "critical" : "good"}) ${Math.round(18 + (Math.abs(d.change) / swing) * 72)}%, var(--muted))`;
  return (
    <ChartView
      label={label}
      className={className}
      columns={["", "Amount", "Share", ...(items[0]?.change === undefined ? [] : ["Change"])]}
      rows={items.map(d => [
        d.label,
        format(d.value),
        percent((d.value / total) * 100, 1),
        ...(d.change === undefined ? [] : [signed(d.change)]),
      ])}
    >
      <div ref={ref} data-tip className="relative" style={{ height }}>
        {items.map((d, i) => {
          const t = tiles[i];
          return (
            <div
              key={d.label}
              {...bind(d.label, [
                { label: percent((d.value / total) * 100, 1), value: format(d.value) },
                ...(d.change === undefined ? [] : [{ label: "change", value: signed(d.change) }]),
              ])}
              className="hover:outline-foreground absolute overflow-hidden rounded-sm p-1.5 text-xs leading-tight hover:outline-2"
              style={{
                left: `${(t.x / width) * 100}%`,
                top: t.y,
                width: `calc(${(t.w / width) * 100}% - 2px)`,
                height: Math.max(1, t.h - 2),
                background: fill(d),
                color: inkOn(fill(d)),
              }}
              aria-hidden
            >
              {t.w > 44 && t.h > 24 && (
                <>
                  <div className="truncate font-medium">{d.label}</div>
                  {t.h > 40 && (
                    <div className="font-figure truncate text-[10px]">
                      {d.change === undefined ? format(d.value) : signed(d.change)}
                    </div>
                  )}
                </>
              )}
            </div>
          );
        })}
        <Tip tip={tip} width={width} />
      </div>
    </ChartView>
  );
}
