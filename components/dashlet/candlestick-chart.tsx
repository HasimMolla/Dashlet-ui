"use client";

import { linePath, scale, type Point } from "@/lib/dashlet";
import { Plot, type PlotProps } from "@/components/dashlet/chart";

export interface Candle {
  label: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume?: number;
}

export interface CandlestickChartProps extends Pick<
  PlotProps<Candle>,
  "label" | "height" | "format" | "axisFormat" | "className"
> {
  data: Candle[];
  /** Length of the moving average line, in candles. */
  average?: number;
}

/** Price action with volume. Rising candles are hollow, falling ones are solid. */
export function CandlestickChart({ data, average, height = 320, ...props }: CandlestickChartProps) {
  const lo = Math.min(...data.map(d => d.low));
  const hi = Math.max(...data.map(d => d.high));
  const pad = (hi - lo) * 0.06;
  const hasVolume = data.some(d => d.volume);
  const most = Math.max(...data.map(d => d.volume ?? 0), 1);
  return (
    <Plot
      {...props}
      height={height}
      data={data}
      x="label"
      band
      tag={data.at(-1)?.close}
      legend={false}
      series={["open", "high", "low", "close"].map(key => ({
        key,
        label: key[0].toUpperCase() + key.slice(1),
        color: "transparent",
      }))}
      domain={[lo - pad - (hasVolume ? (hi - lo) * 0.24 : 0), hi + pad]}
    >
      {({ sx, sy, step, bottom, top }) => {
        const w = Math.max(2, Math.min(14, step * 0.64));
        const vol = scale(0, most, 0, (bottom - top) * 0.17);
        const mean = average
          ? data.map((_, i): Point | null =>
              i < average - 1
                ? null
                : [
                    sx(i),
                    sy(
                      data.slice(i - average + 1, i + 1).reduce((a, d) => a + d.close, 0) / average,
                    ),
                  ],
            )
          : null;
        return (
          <>
            {data.map((d, i) => {
              const up = d.close >= d.open;
              const ink = up ? "var(--good)" : "var(--critical)";
              const y = sy(Math.max(d.open, d.close));
              const h = Math.max(1.5, Math.abs(sy(d.open) - sy(d.close)));
              return (
                <g key={i}>
                  {d.volume && (
                    <rect
                      x={sx(i) - w / 2}
                      width={w}
                      y={bottom - vol(d.volume)}
                      height={vol(d.volume)}
                      fill={ink}
                      opacity={0.28}
                    />
                  )}
                  <path
                    d={`M${sx(i)},${sy(d.high)}V${y}M${sx(i)},${y + h}V${sy(d.low)}`}
                    stroke={ink}
                    strokeWidth={1.25}
                  />
                  <rect
                    x={sx(i) - w / 2 + 0.6}
                    width={w - 1.2}
                    y={y}
                    height={h}
                    stroke={ink}
                    strokeWidth={1.25}
                    fill={up ? "var(--card)" : ink}
                  />
                </g>
              );
            })}
            {mean && (
              <path d={linePath(mean)} fill="none" stroke="var(--chart-5)" strokeWidth={1.75} />
            )}
          </>
        );
      }}
    </Plot>
  );
}
