"use client";

import { PikaIcon } from "@pikaicons/react";
import { CalendarIcon } from "@pikaicons/core-free";
import { Popover } from "@/components/dashlet/popover";
import { fieldStyles } from "@/components/dashlet/input";

export interface Range {
  /** First and last day, both included, as YYYY-MM-DD. */
  from: string;
  to: string;
}

const iso = (d: Date) => d.toISOString().slice(0, 10);
const shift = (day: string, by: number) => iso(new Date(Date.parse(day) + by * 864e5));
const show = (day: string, year = false) =>
  new Date(day).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: year ? "numeric" : undefined,
    timeZone: "UTC",
  });

const presets: [string, (today: string) => Range][] = [
  ["Today", t => ({ from: t, to: t })],
  ["Last 7 days", t => ({ from: shift(t, -6), to: t })],
  ["Last 30 days", t => ({ from: shift(t, -29), to: t })],
  ["This month", t => ({ from: `${t.slice(0, 8)}01`, to: t })],
  ["Last 90 days", t => ({ from: shift(t, -89), to: t })],
  ["This year", t => ({ from: `${t.slice(0, 4)}-01-01`, to: t })],
];

export interface DateRangeProps {
  value: Range;
  onChange: (value: Range) => void;
  /** The day presets count back from. Defaults to today in UTC. */
  today?: string;
  align?: "start" | "end";
  size?: "sm" | "md";
}

/** Common periods first, exact dates below. */
export function DateRange({
  value,
  onChange,
  today = iso(new Date()),
  align = "end",
  size = "sm",
}: DateRangeProps) {
  const named = presets.find(([, make]) => {
    const r = make(today);
    return r.from === value.from && r.to === value.to;
  });
  return (
    <Popover
      align={align}
      size={size}
      suppressHydrationWarning
      button={
        <>
          <PikaIcon icon={CalendarIcon} />
          {named?.[0] ?? `${show(value.from)} to ${show(value.to, true)}`}
        </>
      }
    >
      {close => (
        <div className="w-60">
          <div className="grid grid-cols-2 gap-1">
            {presets.map(([name, make]) => (
              <button
                key={name}
                type="button"
                aria-pressed={name === named?.[0]}
                onClick={() => {
                  onChange(make(today));
                  close();
                }}
                className="hover:bg-accent aria-pressed:bg-primary aria-pressed:text-primary-foreground rounded-sm px-2 py-1.5 text-left"
              >
                {name}
              </button>
            ))}
          </div>
          <div className="mt-1.5 grid grid-cols-2 gap-1.5 border-t px-1 pt-2.5 pb-1">
            {(["from", "to"] as const).map(end => (
              <label key={end} className="text-muted-foreground text-xs">
                {end === "from" ? "From" : "To"}
                <input
                  type="date"
                  value={value[end]}
                  min={end === "to" ? value.from : undefined}
                  max={end === "from" ? value.to : undefined}
                  onChange={e => e.target.value && onChange({ ...value, [end]: e.target.value })}
                  className={`${fieldStyles} text-foreground mt-1 px-2 text-xs`}
                />
              </label>
            ))}
          </div>
        </div>
      )}
    </Popover>
  );
}
