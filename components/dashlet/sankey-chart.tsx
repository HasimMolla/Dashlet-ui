"use client";

import * as React from "react";
import { sum } from "@/lib/dashlet";
import { ChartView, seriesColor, Tip, useTip, useWidth } from "@/components/dashlet/chart";

export interface SankeyChartProps {
  /** Names the chart for screen readers and titles its table. */
  label: string;
  /** Stages, listed in the order they stack from the top. */
  nodes: { id: string; label: string; color?: string }[];
  /** Amounts that move between them. Loops are not supported. */
  links: { from: string; to: string; value: number }[];
  format?: (v: number) => string;
  height?: number;
  className?: string;
}

/** Where an amount comes from and where it ends up. */
export function SankeyChart({
  label,
  nodes,
  links,
  format = v => v.toLocaleString("en-US"),
  height = 300,
  className,
}: SankeyChartProps) {
  const [ref, width] = useWidth();
  const [tip, bind] = useTip();
  const [on, setOn] = React.useState<string | null>(null);
  const id = React.useId();

  // Column = longest path from a source.
  const depth = new Map(nodes.map(n => [n.id, 0]));
  nodes.forEach(() =>
    links.forEach(l => depth.set(l.to, Math.max(depth.get(l.to)!, depth.get(l.from)! + 1))),
  );
  const last = Math.max(...depth.values());
  const size = (id: string) =>
    Math.max(
      sum(links.filter(l => l.from === id).map(l => l.value)),
      sum(links.filter(l => l.to === id).map(l => l.value)),
    );
  const columns = Array.from({ length: last + 1 }, (_, i) =>
    nodes.filter(n => depth.get(n.id) === i),
  );
  const gap = 14;
  const k = Math.min(
    ...columns.map(c => (height - gap * (c.length - 1)) / sum(c.map(n => size(n.id)))),
  );
  const bar = 10;
  const place = new Map<
    string,
    { x: number; y: number; h: number; color: string; label: string }
  >();
  columns.forEach((c, i) => {
    let y = (height - sum(c.map(n => size(n.id))) * k - gap * (c.length - 1)) / 2;
    c.forEach(n => {
      const h = Math.max(2, size(n.id) * k);
      place.set(n.id, {
        x: (i / last) * (width - bar),
        y,
        h,
        color: seriesColor(n, nodes.indexOf(n)),
        label: n.label,
      });
      y += h + gap;
    });
  });

  const out = new Map<string, number>();
  const into = new Map<string, number>();
  const take = (m: Map<string, number>, id: string, h: number) => {
    const at = m.get(id) ?? 0;
    m.set(id, at + h);
    return place.get(id)!.y + at + h / 2;
  };
  const order = (id: string) => nodes.findIndex(n => n.id === id);
  const ribbons = [...links]
    .sort((a, b) => order(a.from) - order(b.from) || order(a.to) - order(b.to))
    .map(l => {
      const h = l.value * k;
      const a = place.get(l.from)!;
      const b = place.get(l.to)!;
      const x0 = a.x + bar;
      const mid = (x0 + b.x) / 2;
      return {
        ...l,
        h,
        x0,
        x1: b.x,
        color: a.color,
        end: b.color,
        name: `${a.label} to ${b.label}`,
        d: `M${x0},${take(out, l.from, h)}C${mid},${place.get(l.from)!.y + out.get(l.from)! - h / 2},${mid},${place.get(l.to)!.y + (into.get(l.to) ?? 0) + h / 2},${b.x},${take(into, l.to, h)}`,
      };
    });

  return (
    <ChartView
      label={label}
      className={className}
      columns={["From", "To", "Amount"]}
      rows={links.map(l => [place.get(l.from)!.label, place.get(l.to)!.label, format(l.value)])}
    >
      <div ref={ref} data-tip className="relative">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="block w-full overflow-visible"
          aria-hidden
        >
          <defs>
            {ribbons.map((l, i) => (
              <linearGradient
                key={i}
                id={`${id}${i}`}
                gradientUnits="userSpaceOnUse"
                x1={l.x0}
                x2={l.x1}
              >
                <stop stopColor={l.color} />
                <stop offset={1} stopColor={l.end} />
              </linearGradient>
            ))}
          </defs>
          {ribbons.map((l, i) => {
            const lit = !on || l.from === on || l.to === on;
            return (
              <path
                key={l.from + l.to}
                d={l.d}
                fill="none"
                stroke={`url(#${id}${i})`}
                strokeWidth={Math.max(1, l.h)}
                opacity={lit ? (on ? 0.5 : 0.28) : 0.07}
                className="transition-opacity hover:opacity-60"
                {...bind(l.name, [{ label: "", value: format(l.value) }])}
              />
            );
          })}
          {nodes.map(n => {
            const p = place.get(n.id)!;
            const end = depth.get(n.id) === last;
            return (
              <g key={n.id} onPointerEnter={() => setOn(n.id)} onPointerLeave={() => setOn(null)}>
                <rect x={p.x} y={p.y} width={bar} height={p.h} rx={2} fill={p.color} />
                <text
                  x={end ? p.x - 8 : p.x + bar + 8}
                  y={p.y + p.h / 2}
                  textAnchor={end ? "end" : "start"}
                  className="stroke-card fill-foreground text-[12px] font-medium [paint-order:stroke]"
                  strokeWidth={3}
                  strokeLinejoin="round"
                  dy={p.h > 30 ? "-0.15em" : "0.35em"}
                >
                  {n.label}
                  {p.h > 30 ? (
                    <tspan
                      x={end ? p.x - 8 : p.x + bar + 8}
                      dy="1.35em"
                      className="fill-muted-foreground font-figure text-[10px]"
                    >
                      {format(size(n.id))}
                    </tspan>
                  ) : (
                    <tspan dx={6} className="fill-muted-foreground font-figure text-[10px]">
                      {format(size(n.id))}
                    </tspan>
                  )}
                </text>
              </g>
            );
          })}
        </svg>
        <Tip tip={tip} width={width} />
      </div>
    </ChartView>
  );
}
