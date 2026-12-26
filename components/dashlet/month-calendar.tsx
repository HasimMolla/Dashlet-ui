"use client";

import * as React from "react";
import { PikaIcon } from "@pikaicons/react";
import { ChevronLeftIcon, ChevronRightIcon, PlusIcon } from "@pikaicons/core-free";
import { cn } from "@/lib/utils";
import { Button } from "@/components/dashlet/button";

export interface CalendarEvent {
  id: string;
  /** The day as YYYY-MM-DD. */
  day: string;
  label: string;
  /** Start, such as "09:30". Leave it out for something that takes the whole day. */
  time?: string;
  /** Which chart colour marks it, for example one per team. */
  color?: 1 | 2 | 3 | 4 | 5;
}

export interface MonthCalendarProps extends React.ComponentProps<"section"> {
  events: CalendarEvent[];
  /** Today as YYYY-MM-DD. The calendar opens on this month. */
  today: string;
  onOpen?: (event: CalendarEvent) => void;
  /** Shows a button that adds something on the chosen day. */
  onAdd?: (day: string) => void;
}

/* Days are text and the sums run in UTC, so no time zone can move them. */
const shift = (day: string, by: number) =>
  new Date(Date.parse(day) + by * 864e5).toISOString().slice(0, 10);
const spell = (day: string, style: Intl.DateTimeFormatOptions) =>
  new Date(day).toLocaleDateString("en-GB", { ...style, timeZone: "UTC" });
const full = { weekday: "long", day: "numeric", month: "long" } as const;
const colors = ["", "bg-chart-1", "bg-chart-2", "bg-chart-3", "bg-chart-4", "bg-chart-5"];

/** A month with what happens on each day. Where there is little room, the days keep a mark and the list stands below. */
export function MonthCalendar({
  events,
  today,
  onOpen,
  onAdd,
  className,
  ...props
}: MonthCalendarProps) {
  const [month, setMonth] = React.useState(`${today.slice(0, 7)}-01`);
  const [chosen, setChosen] = React.useState(today);
  const start = shift(month, -((new Date(month).getUTCDay() + 6) % 7));
  const go = (by: number) => {
    const [y, m] = month.split("-").map(Number);
    const to = new Date(Date.UTC(y, m - 1 + by, 1)).toISOString().slice(0, 10);
    setMonth(to);
    setChosen(to.slice(0, 7) === today.slice(0, 7) ? today : to);
  };
  const on = (day: string) =>
    events.filter(e => e.day === day).sort((a, b) => (a.time ?? "").localeCompare(b.time ?? ""));
  const line = (e: CalendarEvent) => (
    <li key={e.id}>
      <button
        type="button"
        onClick={() => onOpen?.(e)}
        title={e.label}
        className="bg-muted hover:bg-accent flex w-full min-w-0 items-center gap-1.5 rounded-sm px-1.5 py-1 text-left text-xs transition-colors"
      >
        <span
          className={cn("h-3 w-0.75 shrink-0 rounded-full", colors[e.color ?? 1])}
          aria-hidden
        />
        <span className="min-w-0 flex-1 truncate font-medium">{e.label}</span>
        {e.time && (
          <span className="text-muted-foreground font-figure text-[11px] @lg:hidden @3xl:inline">
            {e.time}
          </span>
        )}
      </button>
    </li>
  );
  return (
    <section
      aria-label="Calendar"
      className={cn(
        "bg-tray ring-foreground/6 @container w-full rounded-xl p-1.5 text-[13px] ring-1 ring-inset",
        className,
      )}
      {...props}
    >
      <header className="flex flex-wrap items-center gap-1 px-2 pt-0.5 pb-2">
        <h3 aria-live="polite" className="mr-auto text-[15px] font-medium">
          {spell(month, { month: "long", year: "numeric" })}
        </h3>
        <Button variant="ghost" size="icon-sm" aria-label="Previous month" onClick={() => go(-1)}>
          <PikaIcon icon={ChevronLeftIcon} />
        </Button>
        <Button variant="ghost" size="icon-sm" aria-label="Next month" onClick={() => go(1)}>
          <PikaIcon icon={ChevronRightIcon} />
        </Button>
        {onAdd && (
          <Button size="sm" className="ml-1.5" onClick={() => onAdd(chosen)}>
            <PikaIcon icon={PlusIcon} /> Add
          </Button>
        )}
      </header>
      <div className="bg-card shadow-raised overflow-hidden rounded-lg">
        <table className="w-full table-fixed border-collapse">
          <thead>
            <tr className="text-muted-foreground text-xs">
              {Array.from({ length: 7 }, (_, i) => (
                <th
                  key={i}
                  scope="col"
                  abbr={spell(shift(start, i), { weekday: "long" })}
                  className="h-8 font-medium"
                >
                  {spell(shift(start, i), { weekday: "short" })}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {Array.from({ length: 6 }, (_, week) => week * 7)
              .filter(w => w === 0 || shift(start, w).slice(0, 7) === month.slice(0, 7))
              .map(w => (
                <tr key={w}>
                  {Array.from({ length: 7 }, (_, i) => {
                    const day = shift(start, w + i);
                    const list = on(day);
                    const room = list.length > 3 ? 2 : 3;
                    return (
                      <td
                        key={day}
                        className={cn(
                          "border-t border-l p-1 align-top first:border-l-0 @lg:h-26",
                          day.slice(0, 7) !== month.slice(0, 7) && "bg-tray text-muted-foreground",
                          day === chosen && "bg-primary/6",
                        )}
                      >
                        <button
                          type="button"
                          aria-pressed={day === chosen}
                          aria-current={day === today ? "date" : undefined}
                          aria-label={`${spell(day, full)}, ${list.length || "no"} ${list.length === 1 ? "event" : "events"}`}
                          onClick={() => setChosen(day)}
                          className="hover:bg-foreground/7 flex h-10 w-full flex-col items-center justify-center gap-1 rounded-md @lg:h-7 @lg:items-start"
                        >
                          <span
                            className={cn(
                              "font-figure grid h-5.5 min-w-5.5 place-items-center rounded-full px-1 text-xs",
                              day === today && "bg-primary text-primary-foreground font-medium",
                            )}
                          >
                            {Number(day.slice(8))}
                          </span>
                          <span className="flex h-1 gap-0.5 @lg:hidden">
                            {list.slice(0, 3).map(e => (
                              <span
                                key={e.id}
                                className={cn("size-1 rounded-full", colors[e.color ?? 1])}
                              />
                            ))}
                          </span>
                        </button>
                        <ul className="mt-0.5 hidden space-y-0.5 @lg:block">
                          {list.slice(0, room).map(line)}
                          {list.length > room && (
                            <li className="text-muted-foreground px-1.5 text-[11px]">
                              {list.length - room} more
                            </li>
                          )}
                        </ul>
                      </td>
                    );
                  })}
                </tr>
              ))}
          </tbody>
        </table>
      </div>
      <div className={cn("px-2 pt-3 pb-1.5", on(chosen).length <= 3 && "@lg:hidden")}>
        <h4 className="font-medium">{spell(chosen, full)}</h4>
        {on(chosen).length ? (
          <ul className="mt-2 space-y-1">{on(chosen).map(line)}</ul>
        ) : (
          <p className="text-muted-foreground mt-1">Nothing planned.</p>
        )}
      </div>
    </section>
  );
}
