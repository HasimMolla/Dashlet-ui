"use client";

import * as React from "react";
import { PikaIcon } from "@pikaicons/react";
import {
  BatteryThreeCellIcon,
  BuildingApartmentTwoIcon,
  CloudSunIcon,
  GraphBarLineIcon,
  LightningThunderElectricOnIcon,
  Settings01Icon,
  SunDuoSolidIcon,
  SunIcon,
} from "@pikaicons/core-free";
import { HOURS, noise } from "@/lib/demo";
import { arcPath, money, number, polar, sum } from "@/lib/dashlet";
import { cn } from "@/lib/utils";
import { Avatar } from "@/components/dashlet/avatar";
import { BarChart } from "@/components/dashlet/bar-chart";
import { Button } from "@/components/dashlet/button";
import { DashboardShell, type DashboardProps } from "@/components/dashlet/dashboard-shell";
import { DayDial } from "@/components/dashlet/day-dial";
import { Heatmap } from "@/components/dashlet/heatmap";
import { Panel } from "@/components/dashlet/panel";
import { SankeyChart } from "@/components/dashlet/sankey-chart";
import { Segmented } from "@/components/dashlet/segmented";
import { Slider } from "@/components/dashlet/slider";
import { Tank } from "@/components/dashlet/tank";

const NOW = 14;
const night = [17.17, 8.97] as const;

/* Cents per kWh for the last seven days, hour by hour. */
const days = ["Sat 19", "Sun 20", "Mon 21", "Tue 22", "Wed 23", "Thu 24", "Fri 25"];
const lift = [-1.2, -1.6, 0.6, 1.1, 0.4, -0.6, 0];
const random = noise(27);
const bump = (h: number, at: number, width: number) => Math.exp(-((h - at) ** 2) / width);
const prices = days.map((_, d) =>
  HOURS.map((_, h) => {
    const [morning, evening] = d < 2 ? [3, 7] : [6, 10];
    const base =
      8.2 +
      bump(h, 8, 5) * morning +
      bump(h, 19, 6) * evening -
      bump(h, 13, 8) * 3 -
      bump(h, 3, 7) * 2.4;
    return Math.round((base + lift[d] + (random() - 0.5) * 1.2) * 10) / 10;
  }),
);
const today = prices[6];
const cents = (v: number) => `${number(v, 1)}¢`;

const batteries = [
  { name: "North", size: 300, held: 291 },
  { name: "South", size: 300, held: 267 },
  { name: "Yard", size: 120, held: 28 },
];
const room = sum(batteries.map(b => b.size));
const held = sum(batteries.map(b => b.held));
const CHARGE = 110;
const RELEASE = 140;
const DEAR = 11;

/** Runs the batteries through the week: fill under the limit, empty in dear hours, lose a tenth. */
function plan(limit: number) {
  let level = 0;
  let saved = 0;
  const moves = prices.map(day =>
    day.map(price => {
      if (price < limit) {
        const kwh = Math.min(CHARGE, room - level);
        level += kwh;
        saved -= kwh * price;
        return kwh;
      }
      if (price < DEAR) return 0;
      const kwh = Math.min(RELEASE, level);
      level -= kwh;
      saved += kwh * 0.9 * price;
      return -kwh * 0.9;
    }),
  );
  return { moves, saved: Math.round(saved / 100) };
}
const limits = Array.from({ length: 21 }, (_, i) => 4 + i / 2);
const outcomes = limits.map(limit => ({ limit: String(limit), saved: plan(limit).saved }));
const best = outcomes.reduce((a, b) => (b.saved > a.saved ? b : a));

/* The last 24 hours in kW. Hours after 14:00 are yesterday's. */
const used = [
  92, 88, 86, 90, 104, 148, 236, 318, 352, 364, 371, 358, 292, 344, 386, 372, 361, 338, 306, 284,
  262, 214, 132, 104,
];
const solar = HOURS.map((_, h) => [62, 148, 226, 281, 296, 246, 158, 52][h - 9] ?? 0);
const wind = [
  142, 138, 131, 126, 118, 112, 104, 98, 92, 86, 84, 81, 79, 82, 88, 94, 103, 112, 121, 128, 134,
  139, 143, 145,
];
const store = plan(8).moves[6].map((kwh, h) => (h > NOW ? plan(8).moves[5][h] : kwh));
const balance = used.map((kw, h) => Math.round(kw + store[h] - solar[h] - wind[h]));
const bought = balance.map(kw => Math.max(0, kw));
const total = {
  solar: sum(solar),
  wind: sum(wind),
  bought: sum(bought),
  sold: -sum(balance.filter(kw => kw < 0)),
  used: sum(used),
  into: sum(store.filter(kwh => kwh > 0)),
  from: Math.round(-sum(store.filter(kwh => kwh < 0))),
};
const ovens = 1180;
const cooling = 412;
const vehicles = 770;

const views = {
  Used: { values: used, color: "var(--chart-1)", caption: "being used now" },
  Solar: { values: solar, color: "var(--chart-3)", caption: "from the roof now" },
  Wind: { values: wind, color: "var(--chart-4)", caption: "from the wind now" },
  Bought: { values: bought, color: "var(--chart-2)", caption: "being bought now" },
};
type View = keyof typeof views;

const month = [
  ["Made here", "101.6 MWh"],
  ["Bought", "49.8 MWh"],
  ["Used", "146.3 MWh"],
  ["Sold", "5.1 MWh"],
  ["Paid", "$4,480"],
  ["Earned", "$306"],
];

const pictures = {
  Solar: (
    <>
      <circle cx={84} cy={22} r={9} className="fill-chart-3/25 stroke-chart-3" />
      {Array.from({ length: 8 }, (_, i) => {
        const [a, b] = [polar(84, 22, 13, i * 45), polar(84, 22, 17, i * 45)];
        return <path key={i} d={`M${a}L${b}`} className="stroke-chart-3" />;
      })}
      <path d="M22 36H70L58 64H10Z" className="fill-chart-3/15" />
      <path d="M34 36 22 64M46 36 34 64M58 36 46 64M18 45.3H66M14 54.7H62M40 64V76M30 76H50" />
    </>
  ),
  Wind: (
    <>
      {[
        { x: 38, y: 32, r: 24, spin: "motion-safe:animate-[spin_9s_linear_infinite]" },
        { x: 80, y: 46, r: 15, spin: "motion-safe:animate-[spin_6s_linear_infinite]" },
      ].map(t => (
        <g key={t.x}>
          <path d={`M${t.x - 1} ${t.y}L${t.x - 2.5} 76H${t.x + 2.5}L${t.x + 1} ${t.y}`} />
          <g className={t.spin} style={{ transformOrigin: `${t.x}px ${t.y}px` }}>
            {[10, 130, 250].map(deg => (
              <path
                key={deg}
                d={`M${t.x} ${t.y}Q${t.x + 4.5} ${t.y - t.r * 0.35} ${t.x} ${t.y - t.r}Q${t.x - 1} ${t.y - t.r * 0.4} ${t.x} ${t.y}`}
                transform={`rotate(${deg} ${t.x} ${t.y})`}
                className="fill-chart-4/25 stroke-chart-4"
              />
            ))}
          </g>
          <circle cx={t.x} cy={t.y} r={2} className="fill-background" />
        </g>
      ))}
    </>
  ),
  Bought: (
    <>
      <path
        d="M0 27Q26 38 38 26Q56 44 66 26Q84 38 104 25M0 41Q22 52 34 40Q54 58 70 40Q86 52 104 39"
        className="stroke-chart-2"
      />
      <path d="M52 8 45 26 38 76M52 8 59 26 66 76M38 26H66M34 40H70M43.5 40 62 54 40 66M60.5 40 42 54 64 66" />
      <path d="M38 26 45 20H59L66 26M34 40 44 33H60L70 40" />
    </>
  ),
};

const sources: { name: Exclude<View, "Used">; label: string; note: string }[] = [
  { name: "Solar", label: "Roof solar", note: "Peak was 296 at 13:00" },
  { name: "Wind", label: "Two turbines", note: "Picks up again after 17:00" },
  { name: "Bought", label: "Bought", note: "110 of it fills the batteries" },
];

function Figure({
  label,
  value,
  unit,
  note,
  className,
}: {
  label: string;
  value: string;
  unit?: string;
  note: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("min-w-0", className)}>
      <div className="text-muted-foreground text-[13px]">{label}</div>
      <div className="font-display mt-0.5 text-[32px] leading-none font-medium tracking-tight">
        {value}
        {unit && (
          <span className="text-muted-foreground ml-1 text-sm font-normal tracking-normal">
            {unit}
          </span>
        )}
      </div>
      <div className="text-muted-foreground mt-2 text-xs">{note}</div>
    </div>
  );
}

function Dot({ on }: { on?: boolean }) {
  return (
    <span
      className={cn(
        "border-foreground size-1.5 rounded-full border",
        on ? "bg-foreground" : "bg-card",
      )}
      aria-hidden
    />
  );
}

function Dial({ view }: { view: View }) {
  return (
    <div className="group relative mx-auto max-w-[500px]">
      <svg
        viewBox="0 0 200 200"
        className="absolute inset-0 hidden w-full group-has-[figure>svg]:block"
        aria-hidden
      >
        <path
          d={arcPath(100, 100, 65, night[0] * 15, (night[1] + 24) * 15)}
          className="stroke-muted fill-none stroke-[42]"
        />
        {Array.from({ length: 96 }, (_, i) => {
          const [a, b] = [
            polar(100, 100, 86, i * 3.75),
            polar(100, 100, i % 4 || i % 24 === 0 ? 87.5 : 89.5, i * 3.75),
          ];
          return <path key={i} d={`M${a}L${b}`} className="stroke-input stroke-[0.6]" />;
        })}
      </svg>
      <DayDial
        label={`${view} power per hour`}
        values={views[view].values}
        color={views[view].color}
        caption={views[view].caption}
        format={v => `${v} kW`}
        now={NOW + 0.6}
        night={night}
        className="[&>svg]:max-w-none @2xl:[&>svg>text:not(.font-display)]:text-[6.5px]"
      />
    </div>
  );
}

export default function Energy(props: DashboardProps) {
  const [view, setView] = React.useState<View>("Used");
  const [limit, setLimit] = React.useState(8);
  const { moves, saved } = plan(limit);
  const charging = moves.flat().filter(kwh => kwh > 0).length;
  const dearest = Math.max(...today);

  return (
    <DashboardShell
      data-color="green"
      data-font="onest"
      data-cards="corner"
      layout="rail"
      brand={
        <>
          <PikaIcon icon={SunDuoSolidIcon} className="text-primary-text size-5" />
          <span>Suncount</span>
        </>
      }
      nav={[
        {
          items: [
            {
              label: "Now",
              icon: <PikaIcon icon={LightningThunderElectricOnIcon} />,
              active: true,
            },
            { label: "Batteries", icon: <PikaIcon icon={BatteryThreeCellIcon} /> },
            { label: "Forecast", icon: <PikaIcon icon={CloudSunIcon} /> },
            { label: "Reports", icon: <PikaIcon icon={GraphBarLineIcon} /> },
            { label: "Sites", icon: <PikaIcon icon={BuildingApartmentTwoIcon} /> },
            { label: "Settings", icon: <PikaIcon icon={Settings01Icon} /> },
          ],
        },
      ]}
      account={<Avatar name="Ines Duarte" size="sm" />}
      {...props}
    >
      <div className="mx-auto max-w-[1280px]">
        <header className="text-muted-foreground grid grid-cols-2 items-center gap-y-3 pb-5 text-[13px] @2xl:grid-cols-[1fr_auto_1fr]">
          <div className="text-foreground col-span-2 text-center @2xl:order-2 @2xl:col-span-1">
            <h2 className="text-[22px] leading-tight font-medium tracking-tight">Porto factory</h2>
            <p className="text-muted-foreground mt-0.5 text-[13px]">Friday, 25 December, 14:36</p>
          </div>
          <div className="flex items-center gap-2 @2xl:order-1">
            <PikaIcon icon={SunIcon} size={16} /> Sunset at 17:10
          </div>
          <div className="flex items-center justify-end gap-2 @2xl:order-3">
            Clear, 13 °C <PikaIcon icon={CloudSunIcon} size={16} />
          </div>
        </header>

        <div className="grid gap-x-8 gap-y-6 @2xl:grid-cols-2 @5xl:grid-cols-[1fr_minmax(0,1.4fr)_1fr] @7xl:grid-cols-[1fr_520px_1fr] @7xl:gap-x-10">
          <Panel
            className="@2xl:col-span-2 @5xl:col-span-1 @5xl:col-start-2 @5xl:row-start-1"
            title="Hour by hour"
            hint="Last 24 hours, kW"
          >
            <Dial view={view} />
            <div className="mt-4 flex justify-center">
              <Segmented
                label="Show on the dial"
                size="md"
                options={Object.keys(views) as View[]}
                value={view}
                onChange={setView}
              />
            </div>
            <p className="text-muted-foreground mt-3 text-center text-xs">
              The shaded side is night. Hours after the red hand are yesterday&apos;s.
            </p>
          </Panel>

          <div className="grid divide-y @5xl:col-start-1 @5xl:row-start-1 @5xl:grid-rows-3">
            {sources.map(s => (
              <div key={s.name} className="flex items-center gap-5 py-5">
                <svg
                  viewBox="0 0 104 84"
                  className="stroke-foreground/70 w-28 shrink-0 fill-none stroke-[1.2] @7xl:w-32"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden
                >
                  {pictures[s.name]}
                  <path d="M4 76.5H100" className="stroke-input" />
                </svg>
                <Figure
                  label={s.label}
                  value={String(views[s.name].values[NOW])}
                  unit="kW"
                  note={s.note}
                />
              </div>
            ))}
          </div>

          <div className="grid divide-y @5xl:col-start-3 @5xl:row-start-1 @5xl:grid-rows-3">
            <div className="flex flex-col justify-center gap-6 py-5 @5xl:row-span-2">
              <Figure
                label="In the batteries"
                value={number(held)}
                unit={`of ${room} kWh`}
                note={`Filling with ${CHARGE} kW, full by 15:50`}
              />
              <div className="flex justify-between gap-3">
                {batteries.map(b => (
                  <Tank
                    key={b.name}
                    label={b.held / b.size < 0.25 ? `${b.name}, low` : b.name}
                    value={Math.round((b.held / b.size) * 100)}
                    warnBelow={25}
                    className="w-20 [&>[role=meter]]:h-36"
                  />
                ))}
              </div>
            </div>
            <Figure
              className="self-center py-5"
              label="Price now"
              value={cents(today[NOW])}
              unit="per kWh"
              note={`Dearest today is ${cents(dearest)} at ${HOURS[today.indexOf(dearest)]}:00`}
            />
          </div>
        </div>

        <Panel look="bare" className="mt-8" title="Where the power goes" hint="Last 24 hours, kWh">
          <div className="py-2">
            <SankeyChart
              label="Power flow in the last 24 hours"
              height={300}
              format={v => number(v)}
              nodes={[
                { id: "solar", label: "Roof solar", color: "var(--chart-3)" },
                { id: "wind", label: "Wind", color: "var(--chart-4)" },
                { id: "bought", label: "Bought", color: "var(--chart-2)" },
                { id: "from", label: "Out of batteries", color: "var(--chart-1)" },
                { id: "site", label: "Porto", color: "var(--primary)" },
                { id: "machines", label: "Machines", color: "var(--chart-1)" },
                { id: "ovens", label: "Paint ovens", color: "var(--chart-1)" },
                { id: "vehicles", label: "Vehicles", color: "var(--chart-1)" },
                { id: "cooling", label: "Cooling", color: "var(--chart-1)" },
                { id: "into", label: "Into batteries", color: "var(--chart-1)" },
                { id: "sold", label: "Sold", color: "var(--chart-2)" },
              ]}
              links={[
                { from: "solar", to: "site", value: total.solar },
                { from: "wind", to: "site", value: total.wind },
                { from: "bought", to: "site", value: total.bought },
                { from: "from", to: "site", value: total.from },
                { from: "site", to: "machines", value: total.used - ovens - cooling - vehicles },
                { from: "site", to: "ovens", value: ovens },
                { from: "site", to: "vehicles", value: vehicles },
                { from: "site", to: "cooling", value: cooling },
                { from: "site", to: "into", value: total.into },
                { from: "site", to: "sold", value: total.sold },
              ]}
            />
          </div>
        </Panel>

        <Panel className="mt-8" title="When to charge" hint="Tried on the last seven days">
          <div className="grid items-center gap-x-10 gap-y-6 pt-2 pb-8 @2xl:grid-cols-2 @5xl:grid-cols-3">
            <div>
              <Slider
                label="Charge when the price is under"
                valueText={cents(limit)}
                min={4}
                max={14}
                step={0.5}
                value={limit}
                onChange={e => setLimit(e.currentTarget.valueAsNumber)}
              />
              <p className="text-muted-foreground mt-3 text-xs">
                The batteries give it back when power costs {DEAR}¢ or more.
              </p>
            </div>
            <div className="text-center" aria-live="polite">
              <div className="font-display text-[56px] leading-none font-medium tracking-tight tabular-nums">
                {money(saved)}
              </div>
              <p className="text-muted-foreground mt-2 text-[13px]">
                saved in a week, charging {charging} hours
              </p>
              <Button
                size="sm"
                className="mt-3"
                disabled={saved === best.saved}
                onClick={() => setLimit(Number(best.limit))}
              >
                {saved === best.saved
                  ? "This is the best limit"
                  : `Use ${best.limit}¢ and save ${money(best.saved)}`}
              </Button>
            </div>
            <BarChart
              className="@2xl:col-span-2 @5xl:col-span-1"
              label="Saved per week for each limit"
              data={outcomes}
              x="limit"
              series={[{ key: "saved", label: "Saved" }]}
              highlight={d => Number(d.limit) === limit}
              format={v => money(v)}
              height={130}
            />
          </div>
          <div className="text-muted-foreground mb-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs">
            <h4 className="text-foreground mr-auto font-medium">Price per hour</h4>
            <span className="flex items-center gap-1.5">
              <Dot on /> Charging
            </span>
            <span className="flex items-center gap-1.5">
              <Dot /> Giving back
            </span>
          </div>
          <div className="group relative">
            <Heatmap
              label="Price per hour, last seven days"
              rows={days}
              columns={HOURS}
              values={prices}
              format={cents}
              color="var(--chart-2)"
              rowHeight={24}
            />
            <div
              className="pointer-events-none absolute inset-x-0 top-0 hidden gap-0.5 group-has-[[data-tip]]:grid"
              style={{ gridTemplateColumns: "auto repeat(24, minmax(0, 1fr))" }}
              aria-hidden
            >
              {moves.map((day, d) => (
                <React.Fragment key={days[d]}>
                  <span className="font-figure invisible self-center pr-2 text-[10px]">
                    {days[d]}
                  </span>
                  {day.map((kwh, h) => (
                    <span key={h} className="grid h-6 place-items-center">
                      {kwh !== 0 && <Dot on={kwh > 0} />}
                    </span>
                  ))}
                </React.Fragment>
              ))}
            </div>
          </div>
        </Panel>

        <h3 className="mt-8 text-center text-[13px] font-medium">December so far</h3>
        <dl className="mt-4 grid grid-cols-2 gap-y-5 text-center @2xl:grid-cols-3 @5xl:grid-cols-6 @5xl:divide-x">
          {month.map(([label, value]) => (
            <div key={label}>
              <dt className="text-muted-foreground text-xs">{label}</dt>
              <dd className="mt-1 text-lg font-medium tracking-tight tabular-nums">{value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </DashboardShell>
  );
}
