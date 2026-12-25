"use client";

import * as React from "react";
import { PikaIcon } from "@pikaicons/react";
import {
  AirplaneIcon,
  AirplaneSolidIcon,
  GitBranchIcon,
  MapIcon,
  MoonIcon,
  Package01Icon,
  TroubleshootIcon,
  WaterDropletIcon,
} from "@pikaicons/core-free";
import { cn } from "@/lib/utils";
import { sum, type Status } from "@/lib/dashlet";
import { Avatar } from "@/components/dashlet/avatar";
import { Badge } from "@/components/dashlet/badge";
import { Button } from "@/components/dashlet/button";
import { DashboardShell, type DashboardProps } from "@/components/dashlet/dashboard-shell";
import { DataTable } from "@/components/dashlet/data-table";
import { DepartureBoard } from "@/components/dashlet/departure-board";
import { DotMap } from "@/components/dashlet/dot-map";
import { Lamp } from "@/components/dashlet/lamp";
import { Panel } from "@/components/dashlet/panel";
import { Readout } from "@/components/dashlet/readout";
import { RouteCard } from "@/components/dashlet/route-card";
import { Tank } from "@/components/dashlet/tank";
import { TimelineChart } from "@/components/dashlet/timeline-chart";
import { useTick } from "@/components/dashboards/use-tick";

type Place = [lng: number, lat: number];
const ABOVE = "-translate-x-1/2 -translate-y-[160%]";
const BELOW = "-translate-x-1/2 translate-y-[55%]";
const BESIDE = "translate-x-2.5 -translate-y-1/2";
const hubs: Record<string, { code: string; at: Place; label: string }> = {
  Rotterdam: { code: "RTM", at: [4.4, 51.9], label: ABOVE },
  Mumbai: { code: "BOM", at: [72.9, 19.1], label: BELOW },
  Shanghai: { code: "PVG", at: [121.5, 31.2], label: ABOVE },
  Singapore: { code: "SIN", at: [103.8, 1.3], label: BELOW },
  Sydney: { code: "SYD", at: [151.2, -33.9], label: BELOW },
  Lagos: { code: "LOS", at: [3.4, 6.5], label: BELOW },
  "New York": { code: "JFK", at: [-73.8, 40.6], label: BESIDE },
  "Los Angeles": { code: "LAX", at: [-118.4, 33.9], label: BELOW },
  Santos: { code: "SSZ", at: [-46.3, -23.9], label: BESIDE },
};

/* Hours after midnight on Friday 25 December, in UTC. In the order they land. */
const flights = [
  { code: "L-118", plane: "Oakline I", from: "Santos", to: "Rotterdam", out: 6.25, due: 18.08 },
  { code: "L-267", plane: "Lumen I", from: "Shanghai", to: "Sydney", out: 8.67, due: 19.25 },
  { code: "L-204", plane: "Fable I", from: "Mumbai", to: "Rotterdam", out: 11.08, due: 20.67 },
  { code: "L-420", plane: "Quarry I", from: "New York", to: "Santos", out: 13.33, due: 23 },
  { code: "L-509", plane: "Harbor I", from: "Los Angeles", to: "Rotterdam", out: 12, due: 22.25 },
  { code: "L-311", plane: "Tidewater I", from: "Singapore", to: "Lagos", out: 10.33, due: 25 },
];
type Flight = (typeof flights)[number];

const cargo: Record<string, { name: string; tonnes: number; note: string }> = {
  "L-118": { name: "Papayas", tonnes: 61, note: "Stand C3, two trucks are waiting" },
  "L-267": { name: "Laptops", tonnes: 44, note: "Customs papers are ready" },
  "L-204": { name: "Vaccines", tonnes: 38, note: "Kept at 4 °C the whole way" },
  "L-420": { name: "Live lobster", tonnes: 22, note: "Cooling failed. Back in New York at 20:50" },
  "L-509": { name: "Machine parts", tonnes: 52, note: "One crate is 9 m long, side door only" },
  "L-311": { name: "Car parts", tonnes: 57, note: "Strong headwind over the ocean" },
};
const trouble: Record<string, { status: Status; text: string; lands?: number }> = {
  "L-420": { status: "critical", text: "Turning back", lands: 20.83 },
  "L-311": { status: "warn", text: "50 min late" },
};
const state = (f: Flight) => trouble[f.code] ?? { status: "good", text: "On time" };

/* Days of December, with the hour as a fraction. */
const repairs = [
  {
    label: "Quarry II",
    items: [
      { label: "Engine wash", start: 24.3, end: 25.9, done: 0.88 },
      { label: "Landing gear", start: 25.9, end: 27.9 },
      { label: "Test", start: 28, end: 28.6, color: "var(--chart-3)" },
    ],
  },
  {
    label: "Lumen III",
    items: [
      { label: "Cargo door", start: 24.6, end: 26.2, done: 0.7 },
      { label: "Waiting for a seal", start: 26.2, end: 28, color: "var(--critical)" },
      { label: "Close up", start: 28, end: 29 },
    ],
  },
  { label: "Harbor II", items: [{ label: "New paint", start: 26, end: 29.6 }] },
  { label: "Quarry I", items: [{ label: "Cooling, hold 2", start: 26, end: 27.4 }] },
  { label: "Fable II", items: [{ label: "Service", start: 27, end: 28.4 }] },
  { label: "Oakline III", items: [{ label: "New tyres", start: 28.2, end: 29.3 }] },
];

const tones = { "In the air": "good", "In repair": "warn", "On the ground": "neutral" } as const;
const fleet = ["I", "II", "III"].flatMap((no, j) =>
  ["Fable", "Tidewater", "Oakline", "Quarry", "Lumen", "Harbor"].map((ship, i) => {
    const name = `${ship} ${no}`;
    const trip = flights.find(f => f.plane === name);
    const stopped = ["Quarry II", "Lumen III", "Harbor II"].includes(name);
    return {
      id: name,
      name,
      state: (trip ? "In the air" : stopped ? "In repair" : "On the ground") as keyof typeof tones,
      place: trip ? `${trip.from} to ${trip.to}` : Object.keys(hubs)[(i * 4 + j) % 9],
      fuel: 22 + ((i * 37 + j * 23) % 71),
      service: 4 + ((i * 29 + j * 41) % 88),
    };
  }),
);

const days = (n: number) => `${n} days`;
const pad = (n: number) => String(n).padStart(2, "0");
const clock = (h: number) => {
  const min = Math.round((h + 24) * 60) % 1440;
  return `${pad(Math.floor(min / 60))}:${pad(min % 60)}`;
};
const wait = (f: Flight, now: number) => {
  const min = Math.round(((state(f).lands ?? f.due) - now) * 60);
  return `${Math.floor(min / 60)} h ${pad(min % 60)}`;
};
const done = (f: Flight, now: number) => Math.min(1, (now - f.out) / (f.due - f.out));

/* The same projection as DotMap, so names and tags land on its dots. */
const bounds: [number, number, number, number] = [-169, -55.06, 181.5, 75.54];
const round = (n: number) => +n.toFixed(2);
const miller = (lat: number) => 1.25 * Math.log(Math.tan(Math.PI * (0.25 + lat / 450)));
const place = ([lng, lat]: Place) => [
  round(((lng - bounds[0]) / 360) * 140),
  round(((miller(bounds[3]) - miller(lat)) / (2 * Math.PI)) * 140),
];
const [W, H] = place([bounds[2], bounds[1]]);
const spot = ([x, y]: number[]) => ({
  left: `${((x / W) * 100).toFixed(2)}%`,
  top: `${((y / H) * 100).toFixed(2)}%`,
});
/** North of this line it is night. The sun stands 23.4° south on this day. */
const dusk = (now: number) =>
  Array.from({ length: 74 }, (_, i) => {
    const angle = ((i * 5 - 170 + (now - 12) * 15) * Math.PI) / 180;
    const lat = (Math.atan(Math.cos(angle) / 0.4327) * 180) / Math.PI;
    return place([i * 5 - 170, Math.min(78, lat)]);
  }).join("L");

function RouteMap({ chosen, now }: { chosen: Flight; now: number }) {
  const [a, b] = [place(hubs[chosen.from].at), place(hubs[chosen.to].at)];
  const [dx, dy] = [b[0] - a[0], b[1] - a[1]];
  const c = [round(a[0] + dx / 2), round(a[1] + dy / 2 - Math.hypot(dx, dy) * 0.22)];
  const t = done(chosen, now);
  const plane = a.map((_, i) => (1 - t) ** 2 * a[i] + 2 * (1 - t) * t * c[i] + t ** 2 * b[i]);
  const edge = dusk(now);
  const layer = { viewBox: `0 0 ${W} ${H}`, fill: "none" };

  return (
    <div className="relative [--muted-foreground:color-mix(in_oklab,var(--foreground)_45%,var(--background))]">
      <DotMap
        label="Flights in the air"
        bounds={bounds}
        points={Object.entries(hubs).map(([label, { at }]) => ({ label, at, status: "idle" }))}
        routes={[...flights.filter(f => f !== chosen), chosen].map(f => ({
          label: `${f.code}, ${f.from} to ${f.to}`,
          from: hubs[f.from].at,
          to: hubs[f.to].at,
          progress: done(f, now),
          status: f === chosen || trouble[f.code] ? state(f).status : "idle",
        }))}
      />
      <div className="pointer-events-none absolute inset-0" aria-hidden>
        <svg
          {...layer}
          className="absolute inset-0 size-full mask-y-from-80% mask-x-from-85% mask-intersect"
        >
          <path d={`M${edge}L${W},-9L0,-9Z`} className="fill-foreground/6 dark:hidden" />
          <path d={`M${edge}L${W},99L0,99Z`} className="fill-foreground/6 hidden dark:block" />
        </svg>
        <svg {...layer} className="absolute inset-0 size-full">
          <path
            d={`M${a}Q${c},${b}`}
            strokeWidth={9}
            strokeLinecap="round"
            vectorEffect="non-scaling-stroke"
            className="stroke-primary/20"
          />
        </svg>
        <span
          className="text-muted-foreground absolute hidden items-center gap-1 text-[11px] @4xl:flex"
          style={spot(place([76, -36]))}
        >
          <PikaIcon icon={MoonIcon} size={12} /> Night
        </span>
        {Object.values(hubs).map(h => (
          <span
            key={h.code}
            className={cn(
              "absolute px-1 font-mono text-[10px] leading-4 font-medium [text-shadow:0_0_2px_var(--background),0_0_3px_var(--background),0_0_4px_var(--background),0_0_5px_var(--background)]",
              h.label,
            )}
            style={spot(place(h.at))}
          >
            {h.code}
          </span>
        ))}
        <span
          className={cn(
            "bg-foreground text-background absolute rounded-md px-2 py-1 font-mono text-[11px] leading-4 whitespace-nowrap",
            Math.abs(dy) > Math.abs(dx)
              ? "-translate-x-[calc(100%+12px)] -translate-y-1/2"
              : "after:bg-foreground -translate-x-1/4 -translate-y-[calc(100%+22px)] after:absolute after:top-full after:left-1/4 after:h-4 after:w-px",
          )}
          style={spot(plane)}
        >
          {chosen.code}
          <span className="ml-1.5 hidden opacity-70 @4xl:inline">{wait(chosen, now)}</span>
        </span>
      </div>
    </div>
  );
}

export default function Logistics(props: DashboardProps) {
  const now = 17 + (4 + useTick(60_000)) / 60;
  const [chosen, choose] = React.useState(flights[2]);

  return (
    <DashboardShell
      data-color="orange"
      data-font="geist"
      data-cards="ticket"
      navClassName="dark bg-background text-foreground"
      brand={
        <>
          <PikaIcon icon={AirplaneSolidIcon} className="text-primary-text size-5" /> Longhaul
        </>
      }
      nav={[
        {
          label: "Flying",
          items: [
            { label: "Live map", icon: <PikaIcon icon={MapIcon} />, active: true },
            { label: "Flights", icon: <PikaIcon icon={GitBranchIcon} /> },
            { label: "Cargo", icon: <PikaIcon icon={Package01Icon} /> },
          ],
        },
        {
          label: "On the ground",
          items: [
            { label: "Aircraft", icon: <PikaIcon icon={AirplaneIcon} /> },
            { label: "Fuel", icon: <PikaIcon icon={WaterDropletIcon} /> },
            { label: "Repairs", icon: <PikaIcon icon={TroubleshootIcon} />, badge: 3 },
          ],
        },
      ]}
      account={
        <div className="@3xl:space-y-4">
          <dl className="hidden space-y-1.5 px-2.5 text-xs @3xl:block">
            {Object.entries({ Rotterdam: 1, Mumbai: 5.5, Shanghai: 8, "New York": -5 }).map(
              ([city, shift]) => (
                <div key={city} className="flex justify-between">
                  <dt className="text-muted-foreground">{city}</dt>
                  <dd className="font-mono">{clock(now + shift)}</dd>
                </div>
              ),
            )}
          </dl>
          <div className="flex items-center gap-2 px-1.5 text-[13px]">
            <Avatar name="Omar Haddad" size="sm" />
            <span className="hidden @3xl:inline">Omar Haddad</span>
          </div>
        </div>
      }
      title="6 flights in the air"
      description="Friday, 25 December, UTC. 91% on time this month"
      actions={
        <>
          <Readout value={clock(now)} label="Time in UTC" dotClassName="h-4" className="py-1.5" />
          <Button size="sm">Plan a flight</Button>
        </>
      }
      {...props}
    >
      <div className="relative @[84rem]:-mt-3 @[84rem]:pl-14">
        <RouteMap chosen={chosen} now={now} />
        <section
          aria-label="Flights in the air"
          className="mt-4 @[84rem]:absolute @[84rem]:bottom-0 @[84rem]:left-0 @[84rem]:mt-0 @[84rem]:w-68"
        >
          <div className="text-muted-foreground flex justify-between border-b px-2 pb-1.5 text-xs">
            <span>Next to land</span>
            <span>Time left</span>
          </div>
          <ul className="grid @2xl:grid-cols-2 @2xl:gap-x-4 @[84rem]:grid-cols-1">
            {flights.map(f => (
              <li key={f.code} className="border-b">
                <button
                  type="button"
                  aria-pressed={f === chosen}
                  onClick={() => choose(f)}
                  className={cn(
                    "hover:bg-accent flex h-8 w-full items-center gap-2 px-2 text-[13px] transition-colors",
                    f === chosen && "bg-soft shadow-[inset_2px_0_0_var(--primary)]",
                  )}
                >
                  <Lamp status={state(f).status}>
                    <span className="sr-only">{state(f).text}</span>
                  </Lamp>
                  <span className="font-medium">{f.code}</span>
                  <span className="text-muted-foreground font-mono text-xs">
                    {hubs[f.from].code} → {hubs[f.to].code}
                  </span>
                  <span className="font-figure ml-auto text-xs">{wait(f, now)}</span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <div className="mt-8 grid gap-x-6 gap-y-8 @5xl:grid-cols-12">
        <section className="min-w-0 @5xl:col-span-7">
          <h3 className="mb-3 text-[15px] font-medium">
            On board
            <span className="text-muted-foreground ml-2 text-xs font-normal">
              {sum(Object.values(cargo).map(c => c.tonnes))} t of cargo
            </span>
          </h3>
          <ul className="-mx-4 grid snap-x auto-cols-[84%] grid-flow-col gap-3 overflow-x-auto px-4 pb-1 *:snap-center @2xl:mx-0 @2xl:auto-cols-auto @2xl:grid-flow-row @2xl:grid-cols-2 @2xl:overflow-visible @2xl:p-0">
            {flights.map(f => (
              <li key={f.code}>
                <Panel
                  title={cargo[f.code].name}
                  hint={`${cargo[f.code].tonnes} t`}
                  className="h-full"
                  style={{ "--border": f === chosen && "var(--primary)" } as React.CSSProperties}
                  footer={cargo[f.code].note}
                >
                  <RouteCard
                    code={f.code}
                    note={f.plane}
                    className="[&_.font-medium]:text-xl [&_.font-medium]:tracking-tight"
                    from={{ place: hubs[f.from].code, time: `${f.from}, ${clock(f.out)}` }}
                    to={{ place: hubs[f.to].code, time: `${f.to}, ${clock(f.due)}` }}
                    progress={done(f, now)}
                    status={state(f).status}
                    statusText={state(f).text}
                  />
                </Panel>
              </li>
            ))}
          </ul>
        </section>

        <div className="flex min-w-0 flex-col gap-8 @5xl:col-span-5">
          <section>
            <h3 className="mb-3 text-[15px] font-medium">Leaving Rotterdam</h3>
            <DepartureBoard
              className="dark **:[[role=rowgroup]]:min-w-0"
              label="Next departures from Rotterdam"
              columns={[
                { label: "Time", chars: 5 },
                { label: "To", chars: 9 },
                { label: "Bay", chars: 2 },
                { label: "Status", chars: 7 },
              ]}
              rows={[
                ["18:20", "Mumbai", "B4", "Loading"],
                ["20:45", "New York", "A2", "On time"],
                ["23:10", "Lagos", "C1", "Delayed"],
                ["04:30", "Singapore", "B1", "On time"],
                ["07:15", "Santos", "A5", "On time"],
                ["09:50", "Shanghai", "B4", "On time"],
                ["12:05", "Mumbai", "C3", "On time"],
              ]}
            />
          </section>
          <Panel
            className="grow"
            bodyClassName="grid grid-cols-3 content-center justify-items-center gap-3 @md:grid-cols-6 @md:gap-2"
            title="Fuel at the hubs"
            footer="Santos is low. A tanker comes on Saturday at 06:00"
          >
            <Tank label="Rotterdam" value={71} />
            <Tank label="Mumbai" value={82} />
            <Tank label="Shanghai" value={64} />
            <Tank label="New York" value={48} />
            <Tank label="Lagos" value={27} warnBelow={30} />
            <Tank label="Santos" value={9} criticalBelow={12} />
          </Panel>
        </div>

        <Panel
          look="bare"
          className="@5xl:col-span-12"
          bodyClassName="overflow-x-auto"
          title="In the workshop"
          hint="24 to 30 December"
        >
          <TimelineChart
            className="min-w-xl"
            label="Repairs"
            rows={repairs}
            domain={[24, 31]}
            now={25.71}
            marks={["Thu", "Fri", "Sat", "Sun", "Mon", "Tue", "Wed"].map((label, i) => ({
              at: 24 + i,
              label,
            }))}
            format={v => `${Math.floor(v)} Dec, ${clock((v % 1) * 24)}`}
          />
        </Panel>
        <Panel className="@5xl:col-span-12" title="Aircraft" hint="18 in the fleet" flush>
          <DataTable
            label="Aircraft"
            search="Search aircraft"
            exportName="aircraft"
            pageSize={6}
            sort={{ key: "service" }}
            rows={fleet}
            columns={[
              { key: "name", label: "Aircraft" },
              {
                key: "state",
                label: "State",
                filter: true,
                cell: r => <Badge tone={tones[r.state]}>{r.state}</Badge>,
              },
              { key: "place", label: "Where", hideBelow: "sm" },
              { key: "fuel", label: "Fuel", align: "right", format: (v: number) => `${v}%` },
              {
                key: "service",
                label: "Service in",
                align: "right",
                format: days,
                hideBelow: "md",
              },
            ]}
          />
        </Panel>
      </div>
    </DashboardShell>
  );
}
