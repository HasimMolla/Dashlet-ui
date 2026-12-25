"use client";

import * as React from "react";
import { PikaIcon } from "@pikaicons/react";
import {
  CloudIcon,
  CloudRainIcon,
  CloudSunIcon,
  LightningThunderElectricOnIcon,
  MoonIcon,
  SnowflakeIcon,
  SunIcon,
} from "@pikaicons/core-free";
import { cn } from "@/lib/utils";
import { clamp, linePath, scale, type Point } from "@/lib/dashlet";
import { ChartView, useWidth } from "@/components/dashlet/chart";
import { Segmented } from "@/components/dashlet/segmented";

const skies = {
  sun: { icon: SunIcon, word: "Sunny" },
  night: { icon: MoonIcon, word: "Clear night" },
  "some-cloud": { icon: CloudSunIcon, word: "Some cloud" },
  cloud: { icon: CloudIcon, word: "Cloudy" },
  rain: { icon: CloudRainIcon, word: "Rain" },
  storm: { icon: LightningThunderElectricOnIcon, word: "Thunderstorm" },
  snow: { icon: SnowflakeIcon, word: "Snow" },
};
export type Sky = keyof typeof skies;

export interface WeatherCardProps extends React.ComponentProps<"section"> {
  place: string;
  /** Day and time there, such as "Friday 14:00". */
  time: string;
  /** Every temperature is in °C. The card works out °F. */
  now: { temp: number; feels: number; sky: Sky; text: string };
  /** Up to three short facts beside the temperature, such as wind or sunset. */
  facts?: { label: string; value: string }[];
  /** The next hours, the current one first. Rain is in millimetres. */
  hours: { time: string; temp: number; rain: number }[];
  /** The next days, today first. Rain is the chance in percent. */
  days: { day: string; sky: Sky; low: number; high: number; rain: number }[];
}

/** The weather in one place: now, hour by hour with rain, and the days ahead on one scale. */
export function WeatherCard({
  place,
  time,
  now,
  facts = [],
  hours,
  days,
  className,
  ...props
}: WeatherCardProps) {
  const [unit, setUnit] = React.useState<"°C" | "°F">("°C");
  const [at, setAt] = React.useState<number | null>(null);
  const [ref, width] = useWidth(420);
  const deg = (c: number) => `${Math.round(unit === "°C" ? c : c * 1.8 + 32)}°`;

  const last = hours.length - 1;
  const band = width / hours.length;
  const every = Math.ceil(44 / band);
  const sx = (i: number) => (i + 0.5) * band;
  const temps = hours.map(h => h.temp);
  const sy = scale(Math.min(...temps), Math.max(...temps), 62, 24);
  const wet = scale(0, Math.max(2.5, ...hours.map(h => h.rain)), 0, 26);
  const seen = at === null ? null : hours[at];
  const read = (h: (typeof hours)[number]) =>
    `${deg(h.temp)}, ${h.rain ? `${h.rain.toFixed(1)} mm of rain` : "dry"}`;
  const key = (e: React.KeyboardEvent) => {
    const to = { ArrowRight: (at ?? -1) + 1, ArrowLeft: (at ?? last + 1) - 1, Home: 0, End: last }[
      e.key
    ];
    if (to === undefined) return;
    e.preventDefault();
    setAt(clamp(to, 0, last));
  };

  const low = Math.min(...days.map(d => d.low));
  const high = Math.max(...days.map(d => d.high));
  const along = scale(low, high, 0, 100);

  return (
    <section
      className={cn(
        "bg-tray ring-foreground/6 @container rounded-xl p-1.5 text-[13px] ring-1 ring-inset",
        className,
      )}
      {...props}
    >
      <header className="flex flex-wrap items-center gap-x-2 pr-1 pb-1.5 pl-3.5">
        <h3 className="min-w-0 py-1.25 leading-5 font-medium">{place}</h3>
        <p className="text-muted-foreground mr-auto text-xs leading-5">{time}</p>
        <Segmented label="Unit" options={["°C", "°F"]} value={unit} onChange={setUnit} />
      </header>

      <div className="bg-card shadow-raised rounded-lg p-3.5">
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
          <div className="mr-auto flex items-center gap-3">
            <PikaIcon icon={skies[now.sky].icon} size={36} strokeWidth={1.5} aria-hidden />
            <div>
              <p className="font-display text-[28px] leading-none font-medium tracking-tight tabular-nums">
                {deg(now.temp)}
              </p>
              <p className="text-muted-foreground mt-1 text-xs">Feels like {deg(now.feels)}</p>
            </div>
          </div>
          <dl className="flex gap-6">
            {facts.map(f => (
              <div key={f.label}>
                <dt className="text-muted-foreground text-xs">{f.label}</dt>
                <dd className="font-figure mt-0.5 font-medium">{f.value}</dd>
              </div>
            ))}
          </dl>
        </div>
        <p className="mt-4 flex items-baseline justify-between gap-3 text-xs">
          <span className="font-medium">{seen ? seen.time : now.text}</span>
          <span className="text-muted-foreground font-figure whitespace-nowrap">
            {seen ? read(seen) : `Next ${hours.length} hours`}
          </span>
        </p>
        <ChartView
          label={`Next hours in ${place}`}
          columns={["Time", "Temperature", "Rain"]}
          rows={hours.map(h => [h.time, deg(h.temp), `${h.rain.toFixed(1)} mm`])}
        >
          <div
            ref={ref}
            role="slider"
            tabIndex={0}
            aria-label="Hour. Use the arrow keys."
            aria-valuemin={0}
            aria-valuemax={last}
            aria-valuenow={at ?? 0}
            aria-valuetext={seen ? `${seen.time}: ${read(seen)}` : now.text}
            onPointerMove={e =>
              setAt(
                clamp(
                  Math.floor((e.clientX - e.currentTarget.getBoundingClientRect().left) / band),
                  0,
                  last,
                ),
              )
            }
            onPointerLeave={() => setAt(null)}
            onBlur={() => setAt(null)}
            onKeyDown={key}
            className="mt-1 touch-pan-y rounded-sm"
          >
            <svg viewBox={`0 0 ${width} 122`} height={122} className="block w-full" aria-hidden>
              {at !== null && (
                <rect
                  x={at * band}
                  width={band}
                  height={122}
                  rx={6}
                  className="fill-foreground/5"
                />
              )}
              <path
                d={linePath(hours.map((h, i): Point => [sx(i), sy(h.temp)]))}
                className="stroke-chart-6 fill-none"
                strokeWidth={2}
                strokeLinecap="round"
              />
              <path d={`M0,102.5H${width}`} className="stroke-border" />
              {hours.map((h, i) => (
                <g key={h.time}>
                  {(at === null ? i % every === 0 : i === at) && (
                    <>
                      <circle
                        cx={sx(i)}
                        cy={sy(h.temp)}
                        r={3.5}
                        className="fill-chart-6 stroke-card"
                        strokeWidth={2}
                      />
                      <text
                        x={sx(i)}
                        y={sy(h.temp) - 10}
                        textAnchor="middle"
                        className="fill-foreground font-figure text-[11px] font-medium"
                      >
                        {deg(h.temp)}
                      </text>
                    </>
                  )}
                  {h.rain > 0 && (
                    <rect
                      x={sx(i) - Math.min(band * 0.3, 8)}
                      width={Math.min(band * 0.6, 16)}
                      y={102 - wet(h.rain)}
                      height={wet(h.rain)}
                      rx={2}
                      className="fill-chart-1"
                      opacity={at === null || at === i ? 1 : 0.45}
                    />
                  )}
                  {i % every === 0 && (
                    <text
                      x={sx(i)}
                      y={118}
                      textAnchor="middle"
                      className="fill-muted-foreground font-figure text-[11px]"
                    >
                      {h.time.slice(0, 2)}
                    </text>
                  )}
                </g>
              ))}
            </svg>
          </div>
        </ChartView>
      </div>

      <ul className="bg-card shadow-raised mt-1.5 rounded-lg px-3.5 py-1.5">
        {days.map((d, i) => (
          <li
            key={d.day}
            className="grid h-8.5 grid-cols-[2.75rem_1.25rem_2.25rem_minmax(0,1fr)] items-center gap-x-2.5"
          >
            <span className={cn("truncate", !i && "font-medium")}>{d.day}</span>
            <PikaIcon
              icon={skies[d.sky].icon}
              size={18}
              role="img"
              aria-label={skies[d.sky].word}
              className="text-muted-foreground"
            />
            <span className="text-primary-text font-figure text-xs">
              {d.rain > 0 && `${d.rain}%`}
              {d.rain > 0 && <span className="sr-only"> chance of rain</span>}
            </span>
            <span className="font-figure flex items-center gap-2.5 text-xs">
              <span className="text-muted-foreground w-6 text-right">
                <span className="sr-only">Low </span>
                {deg(d.low)}
              </span>
              <span className="bg-foreground/6 relative h-1 flex-1 rounded-full" aria-hidden>
                <span
                  className="bg-chart-6 absolute inset-y-0 min-w-1 rounded-full"
                  style={{ left: `${along(d.low)}%`, right: `${100 - along(d.high)}%` }}
                />
                {!i && (
                  <span
                    className="bg-card ring-foreground absolute top-1/2 size-2.5 -translate-1/2 rounded-full ring-2"
                    style={{ left: `${along(now.temp)}%` }}
                  />
                )}
              </span>
              <span className="w-6 text-right font-medium">
                <span className="sr-only">High </span>
                {deg(d.high)}
              </span>
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
