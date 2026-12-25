"use client";

import { ChartView, Tip, useTip, useWidth } from "@/components/dashlet/chart";
import { shade } from "@/components/dashlet/heatmap";

const DAY = 864e5;
const day = new Intl.DateTimeFormat("en-GB", {
  weekday: "short",
  day: "numeric",
  month: "short",
  timeZone: "UTC",
});
const month = new Intl.DateTimeFormat("en-GB", { month: "short", timeZone: "UTC" });

export interface CalendarHeatmapProps {
  /** Names the chart for screen readers and titles its table. */
  label: string;
  /** Date of the first value, as YYYY-MM-DD. */
  start: string;
  /** One value per day, in order. */
  values: number[];
  format?: (v: number) => string;
  /** Any CSS colour for the high end. */
  color?: string;
  className?: string;
}

/** A year of days. Dots grow as well as darken, so it reads without colour. */
export function CalendarHeatmap({
  label,
  start,
  values,
  format = v => v.toLocaleString("en-US"),
  color = "var(--chart-1)",
  className,
}: CalendarHeatmapProps) {
  const [ref, width] = useWidth(720);
  const [tip, bind] = useTip();
  const from = Date.parse(`${start}T00:00:00Z`);
  const offset = (new Date(from).getUTCDay() + 6) % 7; // weeks start on Monday
  const weeks = Math.ceil((values.length + offset) / 7);
  const cell = Math.max(11, (width - 28) / weeks);
  const hi = Math.max(...values, 1);
  const date = (i: number) => new Date(from + i * DAY);
  return (
    <ChartView
      label={label}
      className={className}
      columns={["Day", "Value"]}
      rows={values.map((v, i) => [day.format(date(i)), format(v)])}
    >
      <div ref={ref} data-tip className="relative">
        <div className="overflow-x-auto">
          <svg
            width={Math.max(width, 28 + weeks * cell)}
            height={cell * 7 + 20}
            className="block"
            aria-hidden
          >
            {["Mon", "Wed", "Fri"].map((d, i) => (
              <text
                key={d}
                y={cell * (i * 2 + 0.5)}
                dy="0.35em"
                className="fill-muted-foreground font-figure text-[10px]"
              >
                {d}
              </text>
            ))}
            {values.map((v, i) => {
              const at = i + offset;
              const x = 28 + Math.floor(at / 7) * cell;
              const y = (at % 7) * cell;
              const first = date(i).getUTCDate() === 1;
              return (
                <g key={i} {...bind(day.format(date(i)), [{ label: "", value: format(v) }])}>
                  <rect x={x} y={y} width={cell} height={cell} fill="transparent" />
                  <circle
                    cx={x + cell / 2}
                    cy={y + cell / 2}
                    r={v ? cell * (0.2 + 0.24 * (v / hi)) : cell * 0.1}
                    fill={v ? shade(0.25 + 0.75 * (v / hi), color) : "var(--input)"}
                  />
                  {first && (
                    <text
                      x={x}
                      y={cell * 7 + 14}
                      className="fill-muted-foreground font-figure text-[10px]"
                    >
                      {month.format(date(i))}
                    </text>
                  )}
                </g>
              );
            })}
          </svg>
        </div>
        <Tip tip={tip} width={width} />
      </div>
    </ChartView>
  );
}
