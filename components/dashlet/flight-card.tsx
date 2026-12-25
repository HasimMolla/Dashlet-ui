"use client";

import * as React from "react";
import { PikaIcon } from "@pikaicons/react";
import { AirplaneIcon, ClockIcon } from "@pikaicons/core-free";
import { cn } from "@/lib/utils";
import { clamp } from "@/lib/dashlet";
import { Lamp } from "@/components/dashlet/lamp";
import { Segmented } from "@/components/dashlet/segmented";

export interface FlightStop {
  /** Three letters, such as "LIS". */
  code: string;
  city: string;
  /** Planned local time with its distance from UTC: "2026-12-25T11:20+00:00". */
  time: string;
  terminal?: string;
  gate?: string;
}

export interface FlightLeg {
  number: string;
  airline: string;
  from: FlightStop;
  to: FlightStop;
  seat?: string;
  /** Minutes late. Both times move with it, and the planned ones are crossed out. */
  delay?: number;
  /** How much of the way is done, from 0 to 1. */
  progress?: number;
  /** What happens next: "Lands in 1 h 50 min". */
  next: string;
}

export interface FlightCardProps extends React.ComponentProps<"section"> {
  /** Day of departure, as text. */
  date: string;
  /** One flight, or more when there is a connection. */
  legs: FlightLeg[];
  /** Where the reader is. Offers all times on that clock as well. */
  home: { city: string; offset: string };
}

/** Minutes between a zone and UTC, from the end of a time: "+05:30" is 330. */
const zoneOf = (text: string) => {
  const [, sign, h, m] = text.match(/([+-])(\d\d):(\d\d)$/)!;
  return (sign === "-" ? -1 : 1) * (Number(h) * 60 + Number(m));
};
const minutes = (iso: string) => Date.parse(iso) / 60000;
const span = (min: number) =>
  [Math.floor(min / 60) && `${Math.floor(min / 60)} h`, min % 60 && `${min % 60} min`]
    .filter(Boolean)
    .join(" ");

/** A trip by air: times where the plane is or on your own clock, gate, seat, delay and the change in between. */
export function FlightCard({ date, legs, home, className, ...props }: FlightCardProps) {
  const [clock, setClock] = React.useState<"local" | "home">("local");
  const last = legs[legs.length - 1];
  const show = (stop: FlightStop, late = 0) => {
    const zone = clock === "home" ? zoneOf(home.offset) : zoneOf(stop.time);
    // Shifted by the zone, the UTC fields read as the wall clock there.
    return new Date((minutes(stop.time) + late + zone) * 60000).toISOString();
  };
  const first = show(legs[0].from).slice(0, 10);

  const end = (stop: FlightStop, late: number, right?: boolean) => {
    const days = (Date.parse(show(stop, late).slice(0, 10)) - Date.parse(first)) / 86400000;
    return (
      <div className={cn("min-w-0", right && "text-right")}>
        <p className="text-muted-foreground text-xs font-medium">{stop.code}</p>
        <p className="font-display mt-0.5 text-xl leading-tight font-medium tracking-tight tabular-nums">
          {show(stop, late).slice(11, 16)}
          {days !== 0 && (
            <sup className="text-muted-foreground ml-0.5 text-[11px] tracking-normal">
              {days > 0 ? `+${days}` : `−${-days}`}
              <span className="sr-only"> day</span>
            </sup>
          )}
        </p>
        <p className="text-muted-foreground truncate text-xs">
          {late > 0 && (
            <s className="mr-1.5">
              <span className="sr-only">planned </span>
              {show(stop).slice(11, 16)}
            </s>
          )}
          {stop.city}
        </p>
      </div>
    );
  };

  return (
    <section
      className={cn(
        "bg-tray ring-foreground/6 @container rounded-xl p-1.5 text-[13px] ring-1 ring-inset",
        className,
      )}
      {...props}
    >
      <header className="flex flex-wrap items-center gap-x-2 pr-1 pb-1.5 pl-3.5">
        <h3 className="min-w-0 py-1.25 leading-5 font-medium">
          {legs[0].from.city} to {last.to.city}
        </h3>
        <p className="text-muted-foreground mr-auto text-xs leading-5">{date}</p>
        <Segmented
          label="Clock"
          options={[
            { value: "local", label: "Local time" },
            { value: "home", label: `${home.city} time` },
          ]}
          value={clock}
          onChange={setClock}
        />
      </header>

      <ol>
        {legs.map((leg, i) => {
          const late = Math.max(leg.delay ?? 0, 0);
          const done = clamp((leg.progress ?? 0) * 100, 0, 100);
          const before = legs[i - 1];
          // Zero or less when the first flight lands after the second one has left.
          const wait =
            before && minutes(leg.from.time) + late - minutes(before.to.time) - (before.delay ?? 0);
          const facts = [
            { label: "Terminal", value: leg.from.terminal },
            { label: "Gate", value: leg.from.gate },
            { label: "Seat", value: leg.seat },
            {
              label: "Arrives at",
              value: [leg.to.terminal && `Terminal ${leg.to.terminal}`, leg.to.gate]
                .filter(Boolean)
                .join(", "),
            },
          ].filter(f => f.value);
          return (
            <li key={leg.number}>
              {before && (
                <p className="flex items-center gap-2 px-3.5 py-2.5 text-xs">
                  <PikaIcon icon={ClockIcon} size={14} className="text-muted-foreground" />
                  {wait > 0 ? (
                    <span>
                      <span className="font-medium">{span(wait)}</span> to change in {leg.from.city}
                    </span>
                  ) : (
                    `Leaves ${leg.from.city} before you land`
                  )}
                  {wait < 60 && (
                    <Lamp status={wait > 0 ? "warn" : "critical"} className="ml-auto text-xs">
                      {wait > 0 ? "Short" : "Missed"}
                    </Lamp>
                  )}
                </p>
              )}
              <div className="bg-card shadow-raised rounded-lg p-3.5">
                <div className="flex items-center gap-2 text-xs">
                  <span className="font-medium">{leg.number}</span>
                  <span className="text-muted-foreground truncate">{leg.airline}</span>
                  <Lamp status={late ? "warn" : "good"} className="ml-auto text-xs font-medium">
                    {late ? `${span(late)} late` : "On time"}
                  </Lamp>
                </div>
                <div className="mt-3 grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-4">
                  {end(leg.from, late)}
                  <div className="text-center text-xs">
                    <p className="text-muted-foreground">
                      {span(minutes(leg.to.time) - minutes(leg.from.time))}
                    </p>
                    <div
                      role="meter"
                      aria-label={`${leg.number}, way done`}
                      aria-valuenow={Math.round(done)}
                      aria-valuemin={0}
                      aria-valuemax={100}
                      className="bg-foreground/12 relative my-2.5 h-0.5 rounded-full"
                    >
                      <span
                        className="bg-chart-1 absolute inset-y-0 left-0 rounded-full"
                        style={{ width: `${done}%` }}
                      />
                      <span
                        className="bg-card absolute top-1/2 px-1"
                        style={{ left: `${done}%`, transform: `translate(-${done}%, -50%)` }}
                      >
                        <PikaIcon
                          icon={AirplaneIcon}
                          size={16}
                          className={cn(
                            "rotate-90",
                            done ? "text-primary-text" : "text-muted-foreground",
                          )}
                        />
                      </span>
                    </div>
                    <p className="text-pretty">{leg.next}</p>
                  </div>
                  {end(leg.to, late, true)}
                </div>
                {facts.length > 0 && (
                  <dl className="mt-3.5 flex gap-6 border-t pt-3 text-xs">
                    {facts.map(f => (
                      <div
                        key={f.label}
                        className={cn("min-w-0", f.label === "Arrives at" && "ml-auto text-right")}
                      >
                        <dt className="text-muted-foreground">{f.label}</dt>
                        <dd className="mt-0.5 truncate text-[13px] font-medium">{f.value}</dd>
                      </div>
                    ))}
                  </dl>
                )}
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
