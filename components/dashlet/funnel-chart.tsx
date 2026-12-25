"use client";

import { barPath, percent } from "@/lib/dashlet";
import { ChartView, Tip, useTip, useWidth } from "@/components/dashlet/chart";

export interface FunnelChartProps {
  /** Names the chart for screen readers and titles its table. */
  label: string;
  /** Stages in order. Each value is the number that reached that stage. */
  data: { label: string; value: number }[];
  format?: (v: number) => string;
  height?: number;
  className?: string;
}

/** How many make it through each stage, and where the rest are lost. */
export function FunnelChart({
  label,
  data,
  format = v => v.toLocaleString("en-US"),
  height = 200,
  className,
}: FunnelChartProps) {
  const [ref, width] = useWidth();
  const [tip, bind] = useTip();
  const top = 58;
  const col = width / data.length;
  const bar = Math.min(56, col * 0.42);
  const h = (v: number) => Math.max(2, (v / data[0].value) * (height - top));
  const kept = (i: number) => (i ? (data[i].value / data[i - 1].value) * 100 : 100);
  return (
    <ChartView
      label={label}
      className={className}
      columns={["Stage", "Reached", "From previous", "From start"]}
      rows={data.map((d, i) => [
        d.label,
        format(d.value),
        percent(kept(i), 1),
        percent((d.value / data[0].value) * 100, 1),
      ])}
    >
      <div ref={ref} data-tip className="relative">
        <svg viewBox={`0 0 ${width} ${height}`} className="block w-full" aria-hidden>
          {data.map((d, i) => {
            const x = i * col;
            const next = data[i + 1];
            return (
              <g
                key={d.label}
                {...bind(d.label, [
                  { label: "reached this stage", value: format(d.value) },
                  ...(i
                    ? [{ label: "lost before it", value: format(data[i - 1].value - d.value) }]
                    : []),
                ])}
              >
                <rect x={x} width={col} height={height} fill="transparent" />
                <text x={x} y={12} className="fill-muted-foreground text-[12px]">
                  {d.label}
                </text>
                <text
                  x={x}
                  y={33}
                  className="fill-foreground text-[17px] font-medium tracking-tight"
                >
                  {format(d.value)}
                </text>
                {next && (
                  <>
                    <path
                      d={`M${x + bar},${height - h(d.value)}C${x + col * 0.75},${height - h(d.value)},${x + col * 0.75},${height - h(next.value)},${x + col},${height - h(next.value)}V${height}H${x + bar}Z`}
                      fill="var(--chart-1)"
                      opacity={0.16}
                    />
                    <text
                      x={x + (bar + col) / 2}
                      y={height - 8}
                      textAnchor="middle"
                      className="fill-foreground font-figure text-[10px]"
                    >
                      {percent(kept(i + 1))}
                    </text>
                  </>
                )}
                <path d={barPath(x, height, bar, h(d.value), 4)} fill="var(--chart-1)" />
              </g>
            );
          })}
        </svg>
        <Tip tip={tip} width={width} />
      </div>
    </ChartView>
  );
}
