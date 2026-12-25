"use client";

import * as React from "react";
import { foldTail, inkOn, percent, sum } from "@/lib/dashlet";
import { ChartView, Legend, seriesColor, Tip, useTip, useWidth } from "@/components/dashlet/chart";
import type { Part } from "@/components/dashlet/donut-chart";

export interface SegmentBarProps {
  /** Names the chart for screen readers and titles its table. */
  label: string;
  /** Six parts at most; the smallest are folded into "Other". */
  data: Part[];
  format?: (v: number) => string;
  /** A slim bar with no figures or legend, for use above a list. */
  thin?: boolean;
  /** Keep the given order, for stages or grades. */
  ordered?: boolean;
  className?: string;
}

/** One whole split into parts, on one line. */
export function SegmentBar({
  label,
  data,
  format = v => v.toLocaleString("en-US"),
  thin,
  ordered,
  className,
}: SegmentBarProps) {
  const [ref, width] = useWidth();
  const [tip, bind] = useTip();
  const parts = (ordered ? data : foldTail(data)).filter(p => p.value > 0);
  const total = sum(parts.map(p => p.value)) || 1;
  const share = (p: Part) => percent((p.value / total) * 100);
  return (
    <ChartView
      label={label}
      className={className}
      columns={["", "Amount", "Share"]}
      rows={parts.map(p => [p.label, format(p.value), share(p)])}
    >
      <div ref={ref} data-tip className="relative">
        <div className={thin ? "flex h-2 gap-0.5" : "flex h-7 gap-0.5"}>
          {parts.map((p, i) => (
            <div
              key={p.label}
              {...bind(p.label, [{ label: share(p), value: format(p.value) }])}
              className={
                thin
                  ? "first:rounded-l-full last:rounded-r-full"
                  : "font-figure flex items-center overflow-hidden rounded-sm pl-2 text-[11px] font-bold transition-[filter] hover:brightness-110"
              }
              style={{
                flex: `${p.value} 1 0`,
                background: seriesColor(p, i),
                color: inkOn(seriesColor(p, i)),
              }}
            >
              {!thin && (p.value / total) * width > 42 && share(p)}
            </div>
          ))}
        </div>
        <Tip tip={tip && { ...tip, y: thin ? 14 : 34 }} width={width} />
      </div>
      {!thin && (
        <Legend
          className="mt-2.5"
          items={parts.map((p, i) => ({ label: p.label, color: seriesColor(p, i) }))}
        />
      )}
    </ChartView>
  );
}
