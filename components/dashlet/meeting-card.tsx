"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { Avatar } from "@/components/dashlet/avatar";
import { Button } from "@/components/dashlet/button";
import { Lamp } from "@/components/dashlet/lamp";

export interface MeetingPerson {
  name: string;
  place: string;
  /** Hours their clock is ahead of the reader's. Negative when it is behind. */
  ahead: number;
  /** Their working day, on their own clock: 9 to 17.5 is 09:00 to 17:30. */
  from: number;
  to: number;
}

export interface MeetingSlot {
  id: string;
  /** Day on the reader's calendar, such as "Tue 29 Dec". */
  day: string;
  /** Start on the reader's clock, in hours: 13.5 is 13:30. */
  start: number;
}

export interface MeetingCardProps extends React.ComponentProps<"section"> {
  title: string;
  /** Length in minutes. */
  length: number;
  /** Everyone who has to be there, the reader first. */
  people: MeetingPerson[];
  /** Three times when nobody has anything else, the best one first. */
  slots: MeetingSlot[];
  /** Id of the time that is booked. */
  booked?: string;
  onBook: (id: string) => void;
  /** Takes the booking back. */
  onCancel: () => void;
}

/** Hour of the day, for a time that may lie before or after midnight. */
const wrap = (hours: number) => (hours + 48) % 24;
const clock = (hours: number) => {
  const min = Math.round(wrap(hours) * 60);
  return [Math.floor(min / 60), min % 60].map(n => String(n).padStart(2, "0")).join(":");
};
const given = (name: string) => name.split(" ")[0];

/** Three times that suit everyone, with whose working day each one falls into, ready to book. */
export function MeetingCard({
  title,
  length,
  people,
  slots,
  booked,
  onBook,
  onCancel,
  className,
  ...props
}: MeetingCardProps) {
  const name = React.useId();
  const [pick, setPick] = React.useState(slots[0].id);
  const slot = slots.find(s => s.id === (booked ?? pick))!;
  const works = (p: MeetingPerson, s: MeetingSlot) => {
    const there = wrap(s.start + p.ahead);
    return there >= p.from && there + length / 60 <= p.to;
  };
  /** Share of the reader's day, from midnight to midnight. */
  const part = (hours: number) => `${(hours / 24) * 100}%`;
  const columns = "grid items-center gap-x-4 @md:grid-cols-[9.5rem_minmax(0,1fr)_3.25rem]";

  return (
    <section
      className={cn(
        "bg-tray ring-foreground/6 @container rounded-xl p-1.5 text-[13px] ring-1 ring-inset",
        className,
      )}
      {...props}
    >
      <header className="flex flex-wrap items-center gap-x-2 px-3.5 pb-1.5">
        <h3 className="min-w-0 py-1.25 leading-5 font-medium">{title}</h3>
        <p className="text-muted-foreground text-xs leading-5">
          {length} min, {people.length} people
        </p>
      </header>

      <fieldset disabled={!!booked} className="grid min-w-0 gap-1.5 @sm:grid-cols-3">
        <legend className="sr-only">Time</legend>
        {slots.map(s => {
          const out = people.filter(p => !works(p, s));
          return (
            <label
              key={s.id}
              className="bg-card has-checked:ring-primary has-focus-visible:outline-ring shadow-raised grid cursor-pointer grid-cols-[4.25rem_1fr] items-center rounded-lg px-3.5 py-3 transition-shadow has-checked:ring-2 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-disabled:cursor-default has-disabled:not-has-checked:opacity-50 @sm:block"
            >
              <span className="text-muted-foreground flex items-center justify-between text-xs">
                {s.day}
                <input
                  type="radio"
                  name={name}
                  checked={s.id === slot.id}
                  onChange={() => setPick(s.id)}
                  className="border-input bg-card checked:border-primary size-4 cursor-[inherit] appearance-none rounded-full border outline-none checked:border-5"
                />
              </span>
              <span className="font-display col-start-1 row-span-2 row-start-1 block text-xl leading-tight font-medium tracking-tight tabular-nums @sm:mt-1">
                {clock(s.start)}
              </span>
              <Lamp status={out.length ? "warn" : "good"} className="mt-0.5 text-xs @sm:mt-1.5">
                {!out.length
                  ? "All at work"
                  : out.length > 1
                    ? `${out.length} outside hours`
                    : `${given(out[0].name)} at ${clock(s.start + out[0].ahead)}`}
              </Lamp>
            </label>
          );
        })}
      </fieldset>

      <div className="bg-card shadow-raised mt-1.5 rounded-lg p-3.5">
        <ul className="space-y-2.5">
          {people.map(p => {
            const ok = works(p, slot);
            const days = Math.floor((slot.start + p.ahead) / 24);
            return (
              <li key={p.name} className={cn(columns, "grid-cols-[1fr_auto] gap-y-1.5")}>
                <span className="flex min-w-0 items-center gap-2">
                  <Avatar aria-hidden name={p.name} size="sm" shape="circle" />
                  <span className="truncate">
                    {given(p.name)}
                    <span className="text-muted-foreground ml-1.5 text-xs">{p.place}</span>
                  </span>
                </span>
                <span
                  aria-hidden
                  className="bg-foreground/4 relative h-5 overflow-hidden rounded-sm @max-md:order-last @max-md:col-span-2"
                >
                  {/* Far away, a working day starts before the reader's midnight or ends after it. */}
                  {[-24, 0, 24].map(shift => (
                    <span
                      key={shift}
                      className="bg-foreground/10 absolute inset-y-0"
                      style={{ left: part(p.from - p.ahead + shift), width: part(p.to - p.from) }}
                    />
                  ))}
                  <span
                    className={cn(
                      "absolute inset-y-0 rounded-xs transition-[left] duration-200 motion-reduce:transition-none",
                      ok ? "bg-primary" : "bg-warn",
                    )}
                    style={{ left: part(slot.start), width: part(length / 60) }}
                  />
                </span>
                <span className="font-figure flex items-center justify-end gap-1.5 text-xs">
                  {!ok && (
                    <Lamp status="warn" className="[&_svg]:size-2.5">
                      <span className="sr-only">Outside working hours</span>
                    </Lamp>
                  )}
                  <span className="font-medium">{clock(slot.start + p.ahead)}</span>
                  {days !== 0 && (
                    <span className="text-muted-foreground -ml-1 text-[11px]">
                      {days > 0 ? "+1" : "−1"}
                      <span className="sr-only"> day</span>
                    </span>
                  )}
                </span>
              </li>
            );
          })}
        </ul>
        <div aria-hidden className={cn(columns, "text-muted-foreground mt-2 text-[11px]")}>
          <span className="@max-md:hidden">Your clock</span>
          <span className="font-figure relative h-4">
            {[0, 3, 6, 9, 12, 15, 18, 21, 24].map(h => (
              <span
                key={h}
                className="absolute -translate-x-1/2 first:translate-x-0 last:-translate-x-full"
                style={{ left: part(h) }}
              >
                {String(h).padStart(2, "0")}
              </span>
            ))}
          </span>
          <span className="text-right @max-md:hidden">Local</span>
        </div>
      </div>

      <div className="flex min-h-11 items-center gap-3 pt-1.5 pr-1 pl-3.5">
        <p role="status" className="min-w-0 flex-1 text-xs text-pretty">
          {booked ? (
            <Lamp status="good" className="text-xs whitespace-normal">
              Booked. Invitations went to {people.length} people.
            </Lamp>
          ) : (
            <span className="text-muted-foreground">Everyone is free at these times.</span>
          )}
        </p>
        {booked ? (
          <Button size="sm" variant="ghost" onClick={onCancel}>
            Take it back
          </Button>
        ) : (
          <Button size="sm" onClick={() => onBook(slot.id)}>
            Book {slot.day}, {clock(slot.start)}
          </Button>
        )}
      </div>
    </section>
  );
}
