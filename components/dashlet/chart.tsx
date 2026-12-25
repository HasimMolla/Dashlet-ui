"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { clamp, scale, sum, ticks } from "@/lib/dashlet";
import { useTableView } from "@/components/dashlet/panel";

export interface Series {
  /** Field to read from each row. Rows without a number there show a gap. */
  key: string;
  label: string;
  /** Any CSS colour. Defaults to the theme's chart colours, in order. */
  color?: string;
}

export const seriesColor = (s: { color?: string }, i: number) =>
  s.color ?? `var(--chart-${(i % 6) + 1})`;

export const read = (row: object, key: string) => {
  const v = (row as Record<string, unknown>)[key];
  return typeof v === "number" && Number.isFinite(v) ? v : null;
};

/** Measures an element so SVG can be drawn at real pixels, never stretched. */
export function useWidth(initial = 560) {
  const ref = React.useRef<HTMLDivElement>(null);
  const [width, setWidth] = React.useState(initial);
  React.useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => {
      if (e.contentRect.width) setWidth(Math.round(e.contentRect.width));
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, width] as const;
}

/**
 * Wraps any chart with its table twin. Screen readers always get the table;
 * everyone else can switch to it from the panel header.
 */
export function ChartView({
  label,
  columns,
  rows,
  className,
  children,
}: {
  label: string;
  columns: string[];
  rows: (string | number)[][];
  className?: string;
  children: React.ReactNode;
}) {
  const asTable = useTableView();
  return (
    <figure className={cn("relative min-w-0", className)} aria-label={label}>
      {!asTable && children}
      <div
        className={asTable ? "max-h-80 overflow-auto" : "sr-only"}
        tabIndex={asTable ? 0 : undefined}
      >
        <table className="w-full text-left text-xs">
          <caption className="sr-only">{label}</caption>
          <thead>
            <tr>
              {columns.map((c, i) => (
                <th
                  key={i}
                  scope="col"
                  className={cn(
                    "bg-card text-muted-foreground sticky top-0 py-1.5 pr-4 font-medium",
                    i > 0 && "text-right",
                  )}
                >
                  {c}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, i) => (
              <tr key={i} className="border-t">
                {row.map((v, j) => (
                  <td
                    key={j}
                    className={cn("py-1.5 pr-4", j > 0 && "font-figure text-right text-[11px]")}
                  >
                    {v}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </figure>
  );
}

export function Legend({
  items,
  className,
}: {
  items: { label: string; color: string }[];
  className?: string;
}) {
  return (
    <ul className={cn("text-muted-foreground flex flex-wrap gap-x-4 gap-y-1 text-xs", className)}>
      {items.map(s => (
        <li key={s.label} className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-[2px]" style={{ background: s.color }} />
          {s.label}
        </li>
      ))}
    </ul>
  );
}

export interface TipState {
  /** Pixels from the left and top of the positioned parent. */
  x: number;
  y: number;
  title: React.ReactNode;
  rows?: { label: string; value: string; color?: string }[];
}

/** The reading tag. Flips to the other side when it would leave the chart. */
export function Tip({ tip, width }: { tip: TipState | null; width: number }) {
  if (!tip) return null;
  const flip = tip.x > width / 2;
  return (
    <div
      className="bg-foreground text-background pointer-events-none absolute z-20 w-max max-w-56 rounded-md px-2.5 py-2 text-xs shadow-lg"
      style={{
        left: tip.x,
        top: tip.y,
        transform: `translate(${flip ? "calc(-100% - 12px)" : "12px"}, 0)`,
      }}
    >
      <div className="opacity-70">{tip.title}</div>
      {tip.rows?.map(row => (
        <div key={row.label} className="mt-1 flex items-center gap-2">
          {row.color && (
            <span className="h-0.5 w-2.5 rounded-full" style={{ background: row.color }} />
          )}
          <span className="font-figure font-bold">{row.value}</span>
          <span className="opacity-70">{row.label}</span>
        </div>
      ))}
    </div>
  );
}

/** Pointer tooltip for charts made of separate marks: cells, slices, nodes. */
export function useTip() {
  const [tip, setTip] = React.useState<TipState | null>(null);
  const bind = (title: React.ReactNode, rows?: TipState["rows"]) => ({
    onPointerMove: (e: React.PointerEvent) => {
      const box = e.currentTarget.closest("[data-tip]")?.getBoundingClientRect();
      if (box)
        setTip({
          x: e.clientX - box.left,
          y: clamp(e.clientY - box.top - 12, 0, box.height),
          title,
          rows,
        });
    },
    onPointerLeave: () => setTip(null),
  });
  return [tip, bind] as const;
}

/** Splits a name at the space nearest its middle. */
const halve = (text: string) => {
  const cuts = [...text.matchAll(/ /g)].map(m => m.index);
  if (!cuts.length) return [text];
  const cut = cuts.reduce((a, b) =>
    Math.abs(b - text.length / 2) < Math.abs(a - text.length / 2) ? b : a,
  );
  return [text.slice(0, cut), text.slice(cut + 1)];
};

export interface PlotContext {
  /** Horizontal centre of row i. */
  sx: (i: number) => number;
  /** Vertical position of a value. */
  sy: (v: number) => number;
  /** Width of one band. */
  step: number;
  /** Plot edges in pixels. */
  left: number;
  right: number;
  top: number;
  bottom: number;
  /** Row under the pointer or keyboard cursor. */
  active: number | null;
}

export interface PlotProps<T extends object> {
  /** Names the chart for screen readers and titles its table. */
  label: string;
  data: T[];
  /** Field to use along the horizontal axis. */
  x: keyof T & string;
  series: Series[];
  height?: number;
  /** Formats values on the axis, in the reading tag and in the table. */
  format?: (v: number) => string;
  /** Shorter format for the axis only. */
  axisFormat?: (v: number) => string;
  /** A dashed line for a target, limit or average. */
  reference?: { value: number; label: string };
  /** Fix the vertical range. By default it covers the data and includes zero. */
  domain?: [number, number];
  /** Show the legend. Defaults to on when there is more than one series. */
  legend?: boolean;
  /** Hide the value axis when the numbers are printed elsewhere. */
  axis?: boolean;
  /** Hide the gridlines. */
  grid?: boolean;
  className?: string;
}

/**
 * The shared base of every chart with an x and a y: ruler, gridlines, needle,
 * reading tag, keyboard control and table twin. Draw the marks as a child.
 */
export function Plot<T extends object>({
  label,
  data,
  x,
  series,
  height = 220,
  format = v => v.toLocaleString("en-US"),
  axisFormat = format,
  reference,
  domain,
  legend = series.length > 1,
  axis = true,
  grid = true,
  band = false,
  total = false,
  tag,
  className,
  children,
}: PlotProps<T> & {
  /** Marks one value on the axis, such as the latest price. */
  tag?: number;
  /** Series are stacked: size the axis to their sum and read out the total. */
  total?: boolean;
  /** Centre marks in equal bands (bars) instead of edge to edge (lines). */
  band?: boolean;
  children: (c: PlotContext) => React.ReactNode;
}) {
  const [ref, width] = useWidth();
  const [active, setActive] = React.useState<number | null>(null);

  const values = data.flatMap(d => {
    const v = series.map(s => read(d, s.key)).filter(v => v !== null);
    return total ? [sum(v.filter(n => n > 0)), sum(v.filter(n => n < 0))] : v;
  });
  const [lo, hi] = domain ?? [
    Math.min(0, ...values),
    Math.max(0, reference?.value ?? 0, ...values),
  ];
  const yTicks = ticks(lo, hi, height < 140 ? 2 : 4);
  const min = domain ? lo : yTicks[0];
  const max = domain ? hi : yTicks[yTicks.length - 1];
  const yLabels = yTicks.map(axisFormat);

  const left = axis ? Math.max(...yLabels.map(l => l.length)) * 6.6 + 12 : 2;
  const right = width - (band ? 2 : 6);
  const top = 10;
  const n = data.length;
  const step = (right - left) / Math.max(1, band ? n : n - 1);
  const sx = (i: number) => left + (band ? (i + 0.5) * step : i * step);

  // Long category names wrap onto two lines. Only when that fails are some dropped.
  const xLabels = data.map(d => String(d[x]));
  const room = (ls: string[]) => Math.max(1, ...ls.map(l => l.length)) * 6.2 + (band ? 8 : 18);
  const halves = xLabels.map(halve);
  const wrap = band && room(xLabels) > step && room(halves.flat()) <= step;
  const every = wrap ? 1 : Math.max(1, Math.ceil(room(xLabels) / Math.max(step, 0.1)));
  const bottom = height - (wrap ? 38 : 26);
  const sy = scale(min, max, bottom, top);

  const move = (e: React.PointerEvent) => {
    const px = e.clientX - e.currentTarget.getBoundingClientRect().left - left;
    setActive(clamp(band ? Math.floor(px / step) : Math.round(px / step), 0, n - 1));
  };
  const key = (e: React.KeyboardEvent) => {
    const at = active ?? -1;
    const to = {
      ArrowRight: at + 1,
      ArrowLeft: at < 0 ? n - 1 : at - 1,
      Home: 0,
      End: n - 1,
    }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    setActive(clamp(to, 0, n - 1));
  };

  // Put the reference label at whichever end has more free space above the line.
  const free = (row: T) => {
    const all = series.map(s => read(row, s.key) ?? 0);
    const below = (reference?.value ?? 0) - (total ? sum(all) : Math.max(...all));
    return below > 0 ? below + (max - min) : band ? 0 : -below;
  };
  const refAtStart = n > 1 && free(data[0]) > free(data[n - 1]);

  const rowText = (i: number) =>
    series.map(s => {
      const v = read(data[i], s.key);
      return v === null ? "No data" : format(v);
    });
  const level = (i: number, j: number) =>
    total
      ? sum(series.slice(0, j + 1).map(s => read(data[i], s.key) ?? 0))
      : read(data[i], series[j].key);

  if (!n)
    return (
      <div className="text-muted-foreground grid place-items-center text-sm" style={{ height }}>
        No data for this period
      </div>
    );

  return (
    <ChartView
      label={label}
      className={className}
      columns={["", ...series.map(s => s.label)]}
      rows={data.map((_, i) => [xLabels[i], ...rowText(i)])}
    >
      {legend && (
        <Legend
          className="mb-2"
          items={series.map((s, i) => ({
            label: s.label,
            color: seriesColor(s, i),
          }))}
        />
      )}
      <div
        ref={ref}
        role="slider"
        tabIndex={0}
        aria-label={`${label}. Use the arrow keys to read each value.`}
        aria-valuemin={0}
        aria-valuemax={n - 1}
        aria-valuenow={active ?? 0}
        aria-valuetext={
          active === null
            ? "No reading selected"
            : `${xLabels[active]}: ${series.map((s, i) => `${s.label} ${rowText(active)[i]}`).join(", ")}`
        }
        className="relative touch-pan-y rounded-sm"
        onPointerMove={move}
        onPointerLeave={() => setActive(null)}
        onBlur={() => setActive(null)}
        onKeyDown={key}
      >
        <svg
          viewBox={`0 0 ${width} ${height}`}
          height={height}
          className="block w-full overflow-visible"
          aria-hidden
        >
          {yTicks
            .filter(t => t >= min && t <= max)
            .map((t, i) => (
              <g key={t}>
                {grid && (
                  <line
                    x1={left}
                    x2={right}
                    y1={sy(t)}
                    y2={sy(t)}
                    className={t === 0 ? "stroke-input" : "stroke-border/70"}
                  />
                )}
                {axis && (tag === undefined || Math.abs(sy(t) - sy(tag)) > 14) && (
                  <text
                    x={left - 8}
                    y={sy(t)}
                    dy="0.32em"
                    textAnchor="end"
                    className="fill-muted-foreground font-figure text-[10px]"
                  >
                    {domain ? axisFormat(t) : yLabels[i]}
                  </text>
                )}
              </g>
            ))}

          {/* Ruler */}
          {data.map((_, i) => {
            const major = i % every === 0;
            if (!major && step < 5) return null;
            const half = xLabels[i].length * 3.3;
            return (
              <g key={i}>
                <line
                  x1={sx(i)}
                  x2={sx(i)}
                  y1={bottom + 4}
                  y2={bottom + (major ? 10 : 7)}
                  className={major ? "stroke-muted-foreground" : "stroke-input"}
                />
                {major && (
                  <text
                    x={sx(i)}
                    y={bottom + 23}
                    textAnchor={
                      sx(i) < half - 10 ? "start" : sx(i) + half > width + 10 ? "end" : "middle"
                    }
                    className="fill-muted-foreground font-figure text-[10px]"
                  >
                    {wrap
                      ? halves[i].map((l, j) => (
                          <tspan key={j} x={sx(i)} dy={j * 12}>
                            {l}
                          </tspan>
                        ))
                      : xLabels[i]}
                  </text>
                )}
              </g>
            );
          })}

          {band && active !== null && (
            <rect
              x={sx(active) - step / 2}
              width={step}
              y={top - 4}
              height={bottom - top + 4}
              rx={3}
              className="fill-foreground/6"
            />
          )}

          {children({ sx, sy, step, left, right, top, bottom, active })}

          {reference && (
            <g>
              <line
                x1={left}
                x2={right}
                y1={sy(reference.value)}
                y2={sy(reference.value)}
                strokeDasharray="6 4"
                strokeWidth={1.5}
                className="stroke-muted-foreground"
              />
            </g>
          )}

          {tag !== undefined && (
            <g>
              <line
                x1={left}
                x2={right}
                y1={sy(tag)}
                y2={sy(tag)}
                className="stroke-foreground/50"
                strokeDasharray="2 3"
              />
              <rect
                x={-4}
                y={sy(tag) - 9}
                width={left}
                height={18}
                rx={3}
                className="fill-foreground"
              />
              <text
                x={left - 8}
                y={sy(tag)}
                dy="0.35em"
                textAnchor="end"
                className="fill-background font-figure text-[10px] font-bold"
              >
                {axisFormat(tag)}
              </text>
            </g>
          )}

          {/* Needle */}
          {!band && active !== null && (
            <g>
              <line
                x1={sx(active)}
                x2={sx(active)}
                y1={top - 4}
                y2={bottom + 4}
                className="stroke-foreground"
              />
              <path d={`M${sx(active)},${bottom + 1}l4,7h-8z`} className="fill-foreground" />
              {series.map((s, i) => {
                const v = level(active, i);
                return v === null ? null : (
                  <circle
                    key={s.key}
                    cx={sx(active)}
                    cy={sy(v)}
                    r={4.5}
                    fill={seriesColor(s, i)}
                    strokeWidth={2}
                    className="stroke-card"
                  />
                );
              })}
            </g>
          )}
        </svg>
        {reference && (
          <span
            className="bg-card text-muted-foreground pointer-events-none absolute rounded-xs px-1 text-[11px] leading-4 whitespace-nowrap"
            style={{
              top: sy(reference.value) - 19,
              ...(refAtStart ? { left: left + 2 } : { right: width - right }),
            }}
            aria-hidden
          >
            {reference.label} {format(reference.value)}
          </span>
        )}
        <Tip
          width={width}
          tip={
            active === null
              ? null
              : {
                  x: sx(active),
                  y: 0,
                  title: xLabels[active],
                  rows: [
                    ...series.map((s, i) => ({
                      label: s.label,
                      value: rowText(active)[i],
                      color: seriesColor(s, i),
                    })),
                    ...(total && series.length > 1
                      ? [
                          {
                            label: "Total",
                            value: format(level(active, series.length - 1)!),
                          },
                        ]
                      : []),
                  ],
                }
          }
        />
      </div>
    </ChartView>
  );
}
