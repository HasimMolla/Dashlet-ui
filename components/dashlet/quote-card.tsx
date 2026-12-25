"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { clamp, money } from "@/lib/dashlet";
import { AreaChart } from "@/components/dashlet/area-chart";
import { Delta } from "@/components/dashlet/delta";
import { Segmented } from "@/components/dashlet/segmented";

export interface QuoteCardProps extends React.ComponentProps<"section"> {
  /** The company or the pair in words. */
  name: string;
  /** Ticker or pair, such as "PNCR" or "EUR/USD". */
  symbol: string;
  price: number;
  /** When the price is from, such as "Closed at 16:00". */
  time: string;
  /**
   * Prices per range, the day first. Each one ends at the current price, and `about` says
   * what the change is measured from: "since Wednesday", "in a month".
   */
  ranges: { label: string; about: string; points: { at: string; price: number }[] }[];
  /** Lowest and highest price of the day, and the last price of the day before. */
  day: { low: number; high: number; before: number };
  /** Four more figures, already formatted. */
  facts: { label: string; value: string }[];
  format?: (v: number) => string;
}

/** The price of a share or a currency pair, how it got there, and where it sits in today's range. */
export function QuoteCard({
  name,
  symbol,
  price,
  time,
  ranges,
  day,
  facts,
  format = v => money(v, 2),
  className,
  ...props
}: QuoteCardProps) {
  const [open, setOpen] = React.useState(ranges[0].label);
  const range = ranges.find(r => r.label === open)!;
  const first = range === ranges[0];
  const from = first ? day.before : range.points[0].price;
  const all = [...range.points.map(p => p.price), from];
  const [low, high] = [Math.min(...all), Math.max(...all)];
  const room = (high - low) * 0.08;
  const tile = "bg-card rounded-lg shadow-raised";
  return (
    <section
      className={cn(
        "bg-tray ring-foreground/6 @container rounded-xl p-1.5 text-[13px] ring-1 ring-inset",
        className,
      )}
      {...props}
    >
      <header className="flex flex-wrap items-center gap-x-2 pr-1 pb-1.5 pl-3.5">
        <h3 className="min-w-0 py-1.25 leading-5 font-medium">{name}</h3>
        <p className="text-muted-foreground mr-auto text-xs leading-5">{symbol}</p>
        <Segmented
          label="Range"
          options={ranges.map(r => r.label)}
          value={open}
          onChange={setOpen}
        />
      </header>

      <div className={cn(tile, "p-3.5")}>
        <p className="font-display text-[28px] leading-none font-medium tracking-tight tabular-nums">
          {format(price)}
        </p>
        <p
          className="text-muted-foreground mt-2 flex items-center gap-2 text-xs"
          aria-live="polite"
        >
          <Delta value={(price / from - 1) * 100} digits={2} />
          {range.about}
          <span className="ml-auto">{time}</span>
        </p>
        <AreaChart
          key={open}
          label={`${name}, ${open}`}
          className="mt-3"
          data={range.points}
          x="at"
          series={[{ key: "price", label: symbol }]}
          format={format}
          height={168}
          domain={[low - room, high + room]}
          curve="linear"
          reference={first ? { value: day.before, label: "Last close" } : undefined}
        />
      </div>

      <div className={cn(tile, "font-figure mt-1.5 flex items-center gap-3 px-3.5 py-3 text-xs")}>
        <span className="text-muted-foreground font-sans">Day</span>
        <span>
          <span className="sr-only">Low </span>
          {format(day.low)}
        </span>
        <span className="bg-foreground/8 relative h-1.5 flex-1 rounded-full" aria-hidden>
          <span
            className="bg-card ring-chart-1 absolute top-1/2 size-2.5 -translate-1/2 rounded-full ring-2"
            style={{ left: `${clamp(((price - day.low) / (day.high - day.low)) * 100, 0, 100)}%` }}
          />
        </span>
        <span>
          <span className="sr-only">High </span>
          {format(day.high)}
        </span>
      </div>

      <dl className="mt-1.5 grid grid-cols-2 gap-1.5 @sm:grid-cols-4">
        {facts.map(f => (
          <div key={f.label} className={cn(tile, "min-w-0 px-3.5 py-2.5")}>
            <dt className="text-muted-foreground truncate text-xs">{f.label}</dt>
            <dd className="font-figure mt-0.5 truncate font-medium">{f.value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
