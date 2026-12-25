"use client";

import { linePath, type Curve, type Point } from "@/lib/dashlet";
import { Plot, read, seriesColor, type PlotProps } from "@/components/dashlet/chart";

export interface LineChartProps<T extends object> extends PlotProps<T> {
  curve?: Curve;
  /** Keep this series in colour and turn the others grey. */
  focus?: string;
}

/** Several series over the same axis. Use `focus` when one of them is the story. */
export function LineChart<T extends object>({
  curve = "smooth",
  focus,
  ...props
}: LineChartProps<T>) {
  const { data } = props;
  const series = focus
    ? props.series.map(s => (s.key === focus ? s : { ...s, color: "var(--input)" }))
    : props.series;
  return (
    <Plot {...props} series={series}>
      {({ sx, sy }) =>
        series.map((s, j) => (
          <path
            key={s.key}
            d={linePath(
              data.map((d, i): Point | null => {
                const v = read(d, s.key);
                return v === null ? null : [sx(i), sy(v)];
              }),
              curve,
            )}
            fill="none"
            stroke={seriesColor(s, j)}
            strokeWidth={s.key === focus ? 2.5 : 2}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        ))
      }
    </Plot>
  );
}
