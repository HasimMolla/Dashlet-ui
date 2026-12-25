"use client";

import { cn } from "@/lib/utils";
import type { Status } from "@/lib/dashlet";
import { Tip, useTip, useWidth } from "@/components/dashlet/chart";

const looks: Record<Status, { word: string; className: string }> = {
  good: { word: "No problems", className: "h-full bg-good" },
  warn: { word: "Slow or partly down", className: "h-3/5 bg-warn" },
  critical: { word: "Outage", className: "h-1/3 bg-critical" },
  idle: { word: "Not monitored", className: "h-full bg-input" },
};

export interface UptimeStripProps extends React.ComponentProps<"div"> {
  /** Names the strip for screen readers. */
  label: string;
  /** One entry per day or hour, oldest first. `note` appears on hover. */
  days: { label: string; status: Status; note?: string }[];
}

/** Service history, one bar per day. Bad days are shorter as well as redder. */
export function UptimeStrip({ label, days, className, ...props }: UptimeStripProps) {
  const [ref, width] = useWidth();
  const [tip, bind] = useTip();
  const bad = days.filter(d => d.status === "warn" || d.status === "critical");
  return (
    <div
      ref={ref}
      data-tip
      role="img"
      aria-label={`${label}: ${days.length - bad.length} of ${days.length} periods without problems.${bad.map(d => ` ${d.label}, ${d.note ?? looks[d.status].word}.`).join("")}`}
      className={cn("relative flex h-7 items-end gap-0.5", className)}
      {...props}
    >
      {days.map((d, i) => (
        <span
          key={i}
          {...bind(d.label, [{ label: "", value: d.note ?? looks[d.status].word }])}
          className="flex h-full flex-1 items-end"
        >
          <span className={cn("w-full rounded-[1.5px]", looks[d.status].className)} />
        </span>
      ))}
      <Tip tip={tip && { ...tip, y: 34 }} width={width} />
    </div>
  );
}
