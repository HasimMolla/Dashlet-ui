"use client";

import * as React from "react";
import { PikaIcon } from "@pikaicons/react";
import { ChevronLeftIcon, ChevronRightIcon } from "@pikaicons/core-free";
import { cn } from "@/lib/utils";
import { Button } from "@/components/dashlet/button";

export interface Range {
  /** First and last day, both included, as YYYY-MM-DD. */
  from: string;
  to: string;
}

/* Days are text such as "2026-12-25" and the sums run in UTC, so no time zone can move them. */
const iso = (time: number) => new Date(time).toISOString().slice(0, 10);
const addDays = (day: string, by: number) => iso(Date.parse(day) + by * 864e5);
/** The same day of another month, or its last day when that month is shorter. */
const addMonths = (day: string, by: number) => {
  const [y, m, d] = day.split("-").map(Number);
  const last = new Date(Date.UTC(y, m + by, 0)).getUTCDate();
  return iso(Date.UTC(y, m - 1 + by, Math.min(d, last)));
};
const weekday = (day: string) => (new Date(day).getUTCDay() + 6) % 7;
/** ISO 8601: the week belongs to the year that holds its Thursday. */
const weekOf = (day: string) => {
  const thursday = addDays(day, 3 - weekday(day));
  return Math.ceil(
    (Date.parse(thursday) - Date.parse(`${thursday.slice(0, 4)}-01-01`) + 1) / 6048e5,
  );
};
const spell = (day: string, style: Intl.DateTimeFormatOptions) =>
  new Date(day).toLocaleDateString("en-GB", { ...style, timeZone: "UTC" });

const steps: Record<string, (day: string) => string> = {
  ArrowLeft: d => addDays(d, -1),
  ArrowRight: d => addDays(d, 1),
  ArrowUp: d => addDays(d, -7),
  ArrowDown: d => addDays(d, 7),
  PageUp: d => addMonths(d, -1),
  PageDown: d => addMonths(d, 1),
  Home: d => addDays(d, -weekday(d)),
  End: d => addDays(d, 6 - weekday(d)),
};

export interface CalendarProps<R extends boolean = false> extends Omit<
  React.ComponentProps<"div">,
  "onChange" | "children"
> {
  /** Pick a first and a last day in place of one day. */
  range?: R;
  /** The chosen day as YYYY-MM-DD, or the first and last day of a range. */
  value?: R extends true ? Range : string;
  onChange: (value: R extends true ? Range : string) => void;
  /** The first day that can be chosen. */
  min?: string;
  /** The last day that can be chosen. */
  max?: string;
  /** Public holidays and closed days. They get a dot, and their names stand under the month. */
  daysOff?: readonly { day: string; label: string }[];
  /** Adds the number of each week at the left. */
  weekNumbers?: boolean;
  /** The day to mark as today. Defaults to today in UTC. */
  today?: string;
}

/** A month to pick a day or a range from. Arrows move by day and week, Page Up and Down by month. */
export function Calendar<R extends boolean = false>({
  range,
  value,
  onChange,
  min = "",
  max = "9999",
  daysOff,
  weekNumbers,
  today = new Date().toISOString().slice(0, 10),
  className,
  ...props
}: CalendarProps<R>) {
  const id = React.useId();
  const chosen: Range | undefined =
    typeof value === "string" ? { from: value, to: value } : (value as Range | undefined);
  const change = onChange as (value: Range | string) => void;

  // The day that has the focus. Its month is the one on screen.
  const [at, setAt] = React.useState(chosen?.from ?? today);
  // The first click of a range, until the second one completes it.
  const [start, setStart] = React.useState<string>();
  const [over, setOver] = React.useState(at);
  const shown = start
    ? { from: start < over ? start : over, to: start < over ? over : start }
    : chosen;

  const grid = React.useRef<HTMLTableElement>(null);
  const moved = React.useRef(false);
  React.useEffect(() => {
    if (!moved.current) return;
    moved.current = false;
    grid.current?.querySelector<HTMLElement>(`[data-day="${at}"]`)?.focus();
  }, [at]);

  const go = (day: string) => {
    const next = day < min ? min : day > max ? max : day;
    setAt(next);
    setOver(next);
  };
  const pick = (day: string) => {
    go(day);
    if (!range) return change(day);
    if (!start) return setStart(day);
    setStart(undefined);
    change(day < start ? { from: day, to: start } : { from: start, to: day });
  };

  const month = at.slice(0, 7);
  const first = addDays(`${month}-01`, -weekday(`${month}-01`));
  const names = new Map(daysOff?.map(d => [d.day, d.label]));
  const listed = daysOff?.filter(d => d.day.startsWith(month)) ?? [];

  return (
    <div className={cn("w-full max-w-80 min-w-0 text-[13px]", className)} {...props}>
      <div className="mb-1 flex items-center gap-1">
        <h3
          id={id}
          aria-live="polite"
          className={cn("flex-1 font-medium", !weekNumbers && "pl-2.5")}
        >
          {spell(at, { month: "long", year: "numeric" })}
        </h3>
        {([-1, 1] as const).map(by => {
          const to = addMonths(`${month}-01`, by);
          return (
            <Button
              key={by}
              variant="ghost"
              size="icon-sm"
              aria-label={by < 0 ? "Previous month" : "Next month"}
              disabled={by < 0 ? addDays(`${month}-01`, -1) < min : to > max}
              onClick={() => go(addMonths(at, by))}
            >
              <PikaIcon icon={by < 0 ? ChevronLeftIcon : ChevronRightIcon} />
            </Button>
          );
        })}
      </div>
      <table
        ref={grid}
        role="grid"
        aria-labelledby={id}
        className="w-full table-fixed border-separate border-spacing-x-0 border-spacing-y-0.5"
        onPointerLeave={() => setOver(at)}
        onKeyDown={e => {
          if (e.key === "Escape" && start) {
            e.preventDefault();
            setStart(undefined);
          }
          if (!steps[e.key]) return;
          e.preventDefault();
          moved.current = true;
          go(steps[e.key](at));
        }}
      >
        <thead>
          <tr className="text-muted-foreground text-[11px]">
            {weekNumbers && (
              <th scope="col" className="h-7 w-8 font-normal">
                <span className="sr-only">Week</span>
              </th>
            )}
            {Array.from({ length: 7 }, (_, i) => (
              <th
                key={i}
                scope="col"
                abbr={spell(addDays(first, i), { weekday: "long" })}
                className="h-7 font-medium"
              >
                {spell(addDays(first, i), { weekday: "short" })}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {Array.from({ length: 6 }, (_, week) => (
            <tr key={week}>
              {weekNumbers && (
                <th
                  scope="row"
                  className="text-muted-foreground font-figure text-left text-[11px] font-normal"
                >
                  <span className="sr-only">Week </span>
                  {weekOf(addDays(first, week * 7))}
                </th>
              )}
              {Array.from({ length: 7 }, (_, i) => {
                const day = addDays(first, week * 7 + i);
                const off = names.get(day);
                const isFrom = day === shown?.from;
                const isTo = day === shown?.to;
                const inside = !!shown && day >= shown.from && day <= shown.to;
                return (
                  <td
                    key={day}
                    role="gridcell"
                    aria-selected={inside}
                    className={cn(
                      "p-0",
                      inside && !(isFrom && isTo) && "bg-primary/10",
                      (isFrom || i === 0) && "rounded-l-md",
                      (isTo || i === 6) && "rounded-r-md",
                    )}
                  >
                    <button
                      type="button"
                      data-day={day}
                      tabIndex={day === at ? 0 : -1}
                      disabled={day < min || day > max}
                      aria-current={day === today ? "date" : undefined}
                      aria-label={[
                        spell(day, {
                          weekday: "long",
                          day: "numeric",
                          month: "long",
                          year: "numeric",
                        }),
                        off,
                      ]
                        .filter(Boolean)
                        .join(", ")}
                      title={off}
                      onClick={() => pick(day)}
                      onPointerEnter={() => setOver(day)}
                      className={cn(
                        "font-figure relative grid h-9 w-full place-items-center rounded-md border border-transparent disabled:pointer-events-none disabled:opacity-35",
                        isFrom || isTo
                          ? "key text-primary-foreground"
                          : "hover:bg-foreground/7 aria-[current]:border-input",
                        i > 4 && !isFrom && !isTo && "text-muted-foreground",
                        !day.startsWith(month) && !isFrom && !isTo && "opacity-45",
                      )}
                    >
                      {Number(day.slice(8))}
                      {off && (
                        <span
                          className="absolute bottom-1 size-1 rounded-full bg-current"
                          aria-hidden
                        />
                      )}
                    </button>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
      {daysOff && (
        <ul className="text-muted-foreground mt-1 flex h-4 gap-4 overflow-hidden text-xs whitespace-nowrap">
          {listed.map(d => (
            <li key={d.day}>
              <span className="text-foreground font-figure mr-1.5 font-medium">
                {Number(d.day.slice(8))}
              </span>
              {d.label}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
