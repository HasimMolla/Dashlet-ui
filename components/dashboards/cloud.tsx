"use client";

import * as React from "react";
import { PikaIcon } from "@pikaicons/react";
import {
  ChevronDownIcon,
  DatabaseIcon,
  File02Icon,
  GraphTrendLineIcon,
  LayerThreeIcon,
  RocketShipIcon,
  ServerIcon,
} from "@pikaicons/core-free";
import { cn } from "@/lib/utils";
import { noise } from "@/lib/demo";
import { number, percent, type Status } from "@/lib/dashlet";
import { useTick } from "@/components/dashboards/use-tick";
import { Avatar, AvatarGroup } from "@/components/dashlet/avatar";
import { Button } from "@/components/dashlet/button";
import { DashboardShell, type DashboardProps } from "@/components/dashlet/dashboard-shell";
import { Lamp } from "@/components/dashlet/lamp";
import { LiveChart } from "@/components/dashlet/live-chart";
import { LogTable, type LogEntry } from "@/components/dashlet/log-table";
import { Panel } from "@/components/dashlet/panel";
import { Segmented } from "@/components/dashlet/segmented";
import { Sparkline } from "@/components/dashlet/sparkline";
import { UptimeStrip } from "@/components/dashlet/uptime-strip";

const icons = [GraphTrendLineIcon, LayerThreeIcon, DatabaseIcon, RocketShipIcon, File02Icon];
/* Name, usual delay in ms, errors in %, requests per second, and one bad moment in minutes before now. */
type Service = [string, number, number, number, [number, number, Status, string]?];
const services: Service[] = [
  ["Website", 84, 0.02, 1840, [212, 198, "warn", "Slow for 14 minutes"]],
  ["Public API", 41, 0.01, 2610, [38, 31, "warn", "Retries from checkout"]],
  ["Checkout", 96, 0.04, 212, [42, 0, "critical", "Slow payments in Europe"]],
  ["Search", 58, 0.03, 930, [1010, 988, "critical", "Down for 22 minutes"]],
  ["Images", 22, 0.01, 4120],
  ["Email", 230, 0.11, 64, [27, 21, "warn", "Late by 6 minutes"]],
];
const releases = [
  { name: "4.16", ago: 1130 },
  { name: "4.17", ago: 298 },
  { name: "4.18", ago: 45 },
];
const updates = [
  ["16:22", "Alarm: payments over 8 s"],
  ["16:51", "Slow query found on orders"],
  ["17:02", "Release 4.18 rolled back"],
];
const lines: [LogEntry["level"], string, string][] = [
  ["info", "api", "GET /v1/orders 200 in 38 ms"],
  ["info", "worker", "Job send-receipts finished in 1.2 s"],
  ["warn", "checkout", "Payment provider slow, retry 2 of 3"],
  ["info", "api", "POST /v1/carts 201 in 51 ms"],
  ["error", "checkout", "Timed out after 8000 ms waiting for a payment"],
  ["info", "db", "Checkpoint complete, 412 buffers written"],
  ["info", "edge", "Cache hit rate 94.1% over the last minute"],
];

/* Three data centres with four racks each. A rack lists its units from the top, by height. */
const layouts = ["11112211112", "2211111122", "1111111124", "421111112"];
const odd: [Status, string][] = [
  ["critical", "fra-2-07"],
  ["warn", "fra-2-08 fra-4-03 sin-1-05 sin-4-06 iad-2-09"],
  ["idle", "sin-3-01 sin-3-02 iad-4-06"],
];
const random = noise(11);
const sites = ["Frankfurt", "Singapore", "Virginia"].map((place, s) => ({
  place,
  racks: layouts.map((_, r) =>
    [...layouts[(s + r) % 4]].map((size, u) => {
      const name = `${["fra", "sin", "iad"][s]}-${r + 1}-${String(u + 1).padStart(2, "0")}`;
      const status = odd.find(o => o[1].includes(name))?.[0] ?? "good";
      return { name, place, size, status, runs: services[(u + r * 2) % 6][0], seed: random() };
    }),
  ),
}));
type Unit = (typeof sites)[number]["racks"][number][number];
const units = sites.flatMap(s => s.racks.flat());
const words = { good: "healthy", warn: "busy", critical: "failing", idle: "off" };
const inks = { good: "var(--chart-1)", warn: "var(--warn)", critical: "var(--critical)", idle: "" };

const clock = (s: number) => new Date(Date.UTC(2026, 11, 25, 17, 4, s)).toISOString().slice(11, 19);
/** A steady signal around `base` with three rhythms. */
const live = (base: number, swing: number, t: number, k: number) => {
  const wave = Math.sin(t / 9 + k) * 6 + Math.sin(t / 3.1 + k * 2) * 2.5 + Math.sin(t * 2.7 + k);
  return Math.round((base + (wave / 9.5) * swing) * 100) / 100;
};
const lastMinute = (read: (t: number) => number) =>
  Array.from({ length: 60 }, (_, i) => read(i - 59));
const loadOf = ({ status, seed }: Unit, t: number) => {
  const [low, spread] = { good: [22, 46], warn: [80, 6], critical: [92, 3], idle: [0, 0] }[status];
  return low && Math.round(live(low + seed * spread, 4, t, seed * 9));
};
/** Sixty bars of one service over the range, oldest first. */
const history = ([, ms, , , bad]: Service, range: number, incident: boolean, k: number) =>
  Array.from({ length: 60 }, (_, i) => {
    const ago = ((59 - i) * range) / 60;
    const hit = bad && (incident || ago > 0) && bad[0] > ago && bad[1] < ago + range / 60;
    const status = hit ? bad[2] : "good";
    const usual = ms * { good: 1, idle: 1, warn: 2.2, critical: 6.4 }[status];
    const label = clock(-ago * 60).slice(0, 5);
    return { label, status, note: hit ? bad[3] : undefined, ms: live(usual, usual / 5, i * 3, k) };
  });

/* Every strip stands on the same three columns: names, the time axis, readings. */
const strip = "grid gap-x-6 px-4 @5xl:px-6";
const columns =
  "@3xl:grid-cols-[8.5rem_minmax(0,1fr)_13rem] @6xl:grid-cols-[10rem_minmax(0,1fr)_20rem]";

/** Releases as dashed lines that run through every row on the time axis. */
function Flags({ list, named }: { list: { name: string; at: number }[]; named?: boolean }) {
  return list.map(({ name, at }, i) => (
    <span
      key={name}
      style={{ left: `${at}%` }}
      className="border-primary-text/50 absolute inset-y-0 border-l border-dashed"
    >
      {named && !(list[i + 1]?.at < at + 14) && (
        <span
          className={cn(
            "bg-soft text-primary-text absolute flex items-center gap-1 px-1.5 py-0.5",
            at > 85 && "right-0",
          )}
        >
          <PikaIcon icon={RocketShipIcon} size={12} aria-label="Release" /> {name}
        </span>
      )}
    </span>
  ));
}

function Racks({ tick, calm }: { tick: number; calm: boolean }) {
  const [name, setName] = React.useState("fra-2-07");
  const group = React.useId();
  const now = (u: Unit): Unit => (calm && u.status === "critical" ? { ...u, status: "good" } : u);
  const chosen = now(units.find(u => u.name === name)!);
  const load = loadOf(chosen, tick);
  const total = units.reduce((sum, u) => sum + loadOf(now(u), tick), 0);
  return (
    <section
      aria-label="Servers"
      className={cn(strip, "gap-y-5 border-b py-5 @6xl:grid-cols-[10rem_minmax(0,1fr)_20rem]")}
    >
      <div className="text-muted-foreground flex flex-wrap items-baseline gap-x-5 gap-y-2 text-xs @6xl:flex-col">
        <h3 className="text-foreground text-[13px] font-medium">{units.length} servers</h3>
        {(Object.keys(words) as Status[]).map(status => (
          <Lamp key={status} status={status} className="text-xs">
            {units.filter(u => now(u).status === status).length} {words[status]}
          </Lamp>
        ))}
        <p className="@6xl:mt-auto">
          <span className="font-figure text-foreground @6xl:block @6xl:text-3xl">
            {percent(total / units.length, 0)}
          </span>{" "}
          average load
        </p>
      </div>
      <div
        role="radiogroup"
        aria-label="Choose a server"
        className="grid auto-cols-[minmax(14rem,1fr)] grid-flow-col gap-6 overflow-x-auto p-0.5"
      >
        {sites.map(({ place, racks }) => (
          <div key={place}>
            <h4 className="text-muted-foreground mb-2 text-xs">{place}</h4>
            <div className="bg-hatch grid grid-cols-4 gap-2 border-b pb-1.5">
              {racks.map((rack, r) => (
                <div
                  key={r}
                  className="bg-background shadow-raised grid auto-rows-[16px] gap-0.5 rounded-sm border p-1"
                >
                  {rack.map(now).map(u => (
                    <label
                      key={u.name}
                      title={u.name}
                      style={{ gridRow: `span ${u.size}` }}
                      className="bg-tray hover:bg-accent has-checked:outline-foreground has-focus-visible:outline-ring relative flex items-center gap-1 rounded-[2px] px-1 has-checked:outline-2"
                    >
                      <input
                        type="radio"
                        name={group}
                        checked={u.name === name}
                        onChange={() => setName(u.name)}
                        aria-label={`${u.name}, ${words[u.status]}`}
                        className="absolute inset-0 cursor-pointer opacity-0"
                      />
                      <Lamp status={u.status} className="[&_svg]:size-2" aria-hidden />
                      <span
                        className="h-3/5 flex-1 [mask-image:repeating-linear-gradient(90deg,#000_0_2px,#0000_2px_4px)]"
                        style={{
                          background: `linear-gradient(90deg, ${inks[u.status]} ${loadOf(u, tick)}%, var(--input) 0)`,
                        }}
                      />
                    </label>
                  ))}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
      <Panel
        title={chosen.name}
        hint={chosen.place}
        action={<Lamp status={chosen.status}>{words[chosen.status]}</Lamp>}
      >
        <LiveChart
          label="Load"
          values={lastMinute(t => loadOf(chosen, tick + t))}
          format={v => percent(v, 0)}
          limit={90}
          height={164}
        />
        <dl className="mt-3 grid grid-cols-3 gap-3 text-xs">
          {[
            ["Memory", percent(load && load * 0.7 + 22, 0)],
            ["Heat", `${Math.round(24 + load * 0.45)} °C`],
            ["Runs", load ? chosen.runs : "Nothing"],
          ].map(([label, value]) => (
            <div key={label}>
              <dt className="text-muted-foreground">{label}</dt>
              <dd className="mt-0.5 truncate">{value}</dd>
            </div>
          ))}
        </dl>
      </Panel>
    </section>
  );
}

export default function Cloud(props: DashboardProps) {
  const tick = useTick(1000);
  const [range, setRange] = React.useState<"1 h" | "6 h" | "24 h">("1 h");
  const [incident, setIncident] = React.useState(true);
  const [released, setReleased] = React.useState(false);
  const [open, setOpen] = React.useState("Checkout");
  const minutes = parseInt(range) * 60;
  const flags = [...releases, ...(released ? [{ name: "4.19", ago: 0 }] : [])]
    .map(({ name, ago }) => ({ name, at: 100 - (ago / minutes) * 100 }))
    .filter(f => f.at > 0);
  const logs = Array.from({ length: 40 }, (_, i): LogEntry => {
    const [level, source, message] = lines[((i + tick) * 5) % lines.length];
    return { id: String(i + tick), time: clock(i + tick - 39), level, source, message };
  });

  return (
    <DashboardShell
      data-color="green"
      data-font="mono"
      data-cards="bare"
      theme="dark"
      layout="rail"
      mainClassName="p-0 @5xl:p-0"
      brand={
        <>
          <PikaIcon icon={ServerIcon} className="text-primary-text size-5" />
          <span>Kelpie</span>
        </>
      }
      nav={[
        {
          items: ["Overview", "Services", "Databases", "Releases", "Logs"].map((label, i) => ({
            label,
            icon: <PikaIcon icon={icons[i]} />,
            active: !i,
            badge: i === 1 && incident ? 1 : 0,
          })),
        },
      ]}
      account={<Avatar name="Bo Chen" size="sm" status="good" />}
      {...props}
    >
      <header className="flex flex-wrap items-center gap-x-4 gap-y-2 border-b px-4 py-3 @5xl:px-6">
        <h2 className="text-base font-medium">Production</h2>
        <Lamp status={incident ? "critical" : "good"}>
          {incident ? "1 open incident" : "Everything works"}
        </Lamp>
        <span className="text-muted-foreground ml-auto text-xs">{clock(tick)} UTC</span>
        <Segmented
          label="Time range"
          options={["1 h", "6 h", "24 h"]}
          value={range}
          onChange={setRange}
        />
        <Button size="sm" disabled={incident || released} onClick={() => setReleased(true)}>
          <PikaIcon icon={RocketShipIcon} />
          {incident ? "Releases paused" : released ? "4.19 is out" : "Release 4.19"}
        </Button>
      </header>

      {incident && (
        <section
          aria-label="Open incident"
          className={cn(strip, columns, "bg-critical/10 gap-y-4 border-b py-4")}
        >
          <Lamp status="critical" live className="text-critical-text self-start">
            INC-219
          </Lamp>
          <div className="text-xs">
            <h3 className="text-[15px] leading-5 font-medium">Checkout is slow in Europe</h3>
            <p className="text-muted-foreground mt-0.5">
              One in five payments takes longer than 8 seconds.
            </p>
            <ol className="mt-3 flex flex-wrap gap-x-6 gap-y-1">
              {updates.map(([time, text]) => (
                <li key={time}>
                  <time className="text-muted-foreground">{time}</time> {text}
                </li>
              ))}
            </ol>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <span className="text-2xl">{clock(tick + 38 * 60).slice(3)}</span>
            <AvatarGroup names={["Ken Ito", "Nora Quinn", "Bo Chen"]} className="mr-auto" />
            <Button size="sm" variant="secondary" onClick={() => setIncident(false)}>
              Mark as solved
            </Button>
          </div>
        </section>
      )}

      <Racks tick={tick} calm={!incident} />

      <section aria-label="Services" className="divide-y">
        <div className={cn(strip, columns, "text-muted-foreground pt-3 text-xs")}>
          <h3 className="text-foreground pb-3 text-[13px] font-medium">Services</h3>
          <div>
            <div className="relative h-6">
              {[0, 25, 50, 75, 100].map(at => (
                <span
                  key={at}
                  style={{ left: `${at}%` }}
                  className="absolute -translate-x-1/2 first:translate-x-0 last:-translate-x-full"
                >
                  {at < 100 ? clock((at / 100 - 1) * minutes * 60).slice(0, 5) : "now"}
                </span>
              ))}
            </div>
            <div className="relative h-6">
              <Flags list={flags} named />
            </div>
          </div>
          <div className="hidden grid-cols-3 gap-3 text-right @3xl:grid">
            <span>Delay</span>
            <span>Errors</span>
            <span>Requests</span>
          </div>
        </div>
        {services.map((service, k) => {
          const [name, , errors, hits] = service;
          const bars = history(service, minutes, incident, k);
          const { status, ms } = bars[59];
          const bad = status === "critical";
          const delay = (t: number) => live(ms, ms / 9, tick + t, k);
          const failed = (t: number) => live(bad ? 4.1 : errors, bad ? 1 : 0.01, tick + t, k);
          return (
            <div key={name}>
              <div
                onClick={() => setOpen(open === name ? "" : name)}
                className={cn(strip, columns, "hover:bg-muted/60 cursor-pointer items-center")}
              >
                <button
                  type="button"
                  aria-expanded={open === name}
                  className="flex items-center justify-between py-2"
                >
                  <Lamp status={status} live={bad}>
                    {name}
                  </Lamp>
                  <PikaIcon
                    icon={ChevronDownIcon}
                    size={14}
                    className={cn("text-muted-foreground", open === name && "rotate-180")}
                  />
                </button>
                <div className="relative order-last py-2.5 @3xl:order-none">
                  <Flags list={flags} />
                  <UptimeStrip label={name} days={bars} className="h-3.5 [&_.bg-good]:opacity-45" />
                  <Sparkline
                    values={bars.map(b => b.ms)}
                    color={bad ? "var(--critical)" : undefined}
                    className="mt-1.5 h-7 w-full"
                  />
                </div>
                <dl className="grid grid-cols-3 gap-3 text-[13px] @3xl:text-right">
                  {[
                    ["Delay", `${number(delay(0))} ms`],
                    ["Errors", percent(failed(0), 2)],
                    ["Requests", `${number(live(hits, hits / 12, tick, k))}/s`],
                  ].map(([label, value], i) => (
                    <div key={label}>
                      <dt className="text-muted-foreground text-xs @3xl:sr-only">{label}</dt>
                      <dd className={cn(bad && i < 2 && "text-critical-text")}>{value}</dd>
                    </div>
                  ))}
                </dl>
              </div>
              {open === name && (
                <div className={cn(strip, columns, "gap-y-2 pb-4")}>
                  <span className="text-muted-foreground text-xs">Last 60 seconds</span>
                  <LiveChart
                    label="Delay of the slowest 5%"
                    values={lastMinute(delay)}
                    domain={[0, ms * 1.4]}
                    limit={400}
                    format={v => `${number(v)} ms`}
                    height={120}
                  />
                  <LiveChart
                    label="Errors"
                    values={lastMinute(failed)}
                    domain={[0, bad ? 7 : 0.3]}
                    limit={1}
                    format={v => percent(v, 2)}
                    height={120}
                  />
                </div>
              )}
            </div>
          );
        })}
      </section>

      <section aria-label="Log" className="bg-card border-t">
        <h3 className="px-4 pt-3 text-xs @5xl:px-6">
          <span className="text-primary-text">$</span> tail -f production.log
        </h3>
        <LogTable entries={logs} height={260} className="px-0.5 @5xl:px-2.5" />
      </section>
    </DashboardShell>
  );
}
