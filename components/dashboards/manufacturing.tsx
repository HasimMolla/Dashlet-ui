"use client";

import * as React from "react";
import { PikaIcon } from "@pikaicons/react";
import {
  CalendarCheckIcon,
  CheckTickCircleIcon,
  ClipboardCheckIcon,
  GraphBarLineIcon,
  GridDashboard02Icon,
  Settings01Icon,
} from "@pikaicons/core-free";
import { cn } from "@/lib/utils";
import { number, percent, sum, type Status } from "@/lib/dashlet";
import { BarChart } from "@/components/dashlet/bar-chart";
import { BarList } from "@/components/dashlet/bar-list";
import { Button } from "@/components/dashlet/button";
import { DashboardShell, type DashboardProps } from "@/components/dashlet/dashboard-shell";
import { DataTable, type Column } from "@/components/dashlet/data-table";
import { Lamp } from "@/components/dashlet/lamp";
import { Panel } from "@/components/dashlet/panel";
import { Progress } from "@/components/dashlet/progress";
import { Select } from "@/components/dashlet/select";
import { useWorkspacePages } from "@/components/dashlet/workspace-pages";

/* Minutes from the start of the early shift at 06:00. It is 11:20, and the shift ends at 14:00. */
const NOW = 320;
const SHIFT = 480;
const BREAK = { from: 180, to: 195 };
const clock = (min: number) =>
  `${String(6 + Math.floor(min / 60)).padStart(2, "0")}:${String(min % 60).padStart(2, "0")}`;

/* Name, product, pieces a minute at full speed, pieces made, pieces scrapped. */
const lines = [
  { id: "Casting", product: "Pump housing 80", rate: 1.2, made: 304, scrap: 9 },
  { id: "Machining A", product: "Impeller 80", rate: 1, made: 221, scrap: 4 },
  { id: "Machining B", product: "Shaft 25", rate: 1, made: 279, scrap: 3 },
  { id: "Assembly", product: "Pump P80", rate: 0.8, made: 209, scrap: 2 },
  { id: "Test and pack", product: "Pump P80", rate: 0.9, made: 236, scrap: 5 },
];
const REASONS = [
  "Waiting for material",
  "Tool broken",
  "Leak test failed",
  "Set-up",
  "Nobody at the line",
  "Sensor fault",
];
/** A stop that runs up to now is still going on. Without a reason it waits for one. */
const stopsToday: { id: number; line: string; from: number; to: number; reason?: string }[] = [
  { id: 1, line: "Machining B", from: 12, to: 30, reason: "Set-up" },
  { id: 2, line: "Casting", from: 40, to: 58, reason: "Waiting for material" },
  { id: 3, line: "Assembly", from: 70, to: 78 },
  { id: 4, line: "Machining A", from: 95, to: 131, reason: "Tool broken" },
  { id: 5, line: "Assembly", from: 140, to: 152, reason: "Waiting for material" },
  { id: 6, line: "Test and pack", from: 200, to: 224, reason: "Leak test failed" },
  { id: 7, line: "Assembly", from: 222, to: 231, reason: "Nobody at the line" },
  { id: 8, line: "Casting", from: 250, to: 262 },
  { id: 9, line: "Machining A", from: 290, to: 320 },
];

const orders = [
  { id: "WO-2231", product: "Pump P80", customer: "Harbor Foods", made: 640, plan: 640, due: 25 },
  { id: "WO-2234", product: "Pump P80", customer: "North Dairy", made: 412, plan: 520, due: 28 },
  { id: "WO-2236", product: "Impeller 80", customer: "Stock", made: 510, plan: 900, due: 28 },
  { id: "WO-2238", product: "Shaft 25", customer: "Volt Garage", made: 730, plan: 800, due: 29 },
  { id: "WO-2240", product: "Pump P50", customer: "Mint Clinic", made: 0, plan: 260, due: 30 },
  { id: "WO-2243", product: "Housing 80", customer: "Stock", made: 304, plan: 1200, due: 31 },
  { id: "WO-2244", product: "Pump P50", customer: "Pinecrest Hotels", made: 0, plan: 180, due: 31 },
  { id: "WO-2247", product: "Shaft 32", customer: "Quarry & Sons", made: 95, plan: 350, due: 31 },
  { id: "WO-2249", product: "Pump P80", customer: "Oakline Homes", made: 0, plan: 420, due: 31 },
].map((o, i) => ({
  ...o,
  share: o.made / o.plan,
  /* Days behind the plan, from the planning run of this morning. */
  behind: [0, 0, 2, 0, 0, 1, 0, 0, 0][i],
}));
type Order = (typeof orders)[number];

const services = [
  { id: "Spindle bearing", machine: "Machining A, mill 2", hours: -6 },
  { id: "Hydraulic oil", machine: "Casting, press 1", hours: 11 },
  { id: "Seal of the test tank", machine: "Test and pack", hours: 34 },
  { id: "Belt of the feeder", machine: "Assembly, station 4", hours: 62 },
];

/* Good pumps leaving the last line in each hour so far. It should be 46. The last hour has 20 minutes. */
const byHour = [50, 47, 49, 35, 38, 12].map((made, i) => ({ hour: clock(i * 60), made }));

const orderColumns: Column<Order>[] = [
  { key: "id", label: "Order" },
  { key: "product", label: "Product" },
  { key: "customer", label: "For", hideBelow: "md" },
  {
    key: "share",
    label: "Made",
    hideBelow: "sm",
    cell: o => (
      <span className="flex items-center gap-3">
        <Progress
          aria-label={`${o.id} made`}
          value={o.made}
          max={o.plan}
          className="w-24 shrink-0"
        />
        <span className="font-figure text-xs">
          {number(o.made)} <span className="text-muted-foreground">of {number(o.plan)}</span>
        </span>
      </span>
    ),
  },
  { key: "due", label: "Due", align: "right", format: (d: number) => `${d} Dec` },
  {
    key: "behind",
    label: "State",
    cell: o => (
      <Lamp status={o.behind ? "warn" : o.made ? "good" : "idle"}>
        {o.behind
          ? `${o.behind} ${o.behind > 1 ? "days" : "day"} behind`
          : o.share === 1
            ? "Done"
            : o.made
              ? "On plan"
              : "Not started"}
      </Lamp>
    ),
  },
];

/** The three factors of equipment effectiveness for one line, or for all of them together. */
function factors(name: string | null, stops: typeof stopsToday) {
  const chosen = lines.filter(l => !name || l.id === name);
  const planned = NOW - (BREAK.to - BREAK.from);
  const ran = (line: string) =>
    planned - sum(stops.filter(s => s.line === line).map(s => s.to - s.from));
  const made = sum(chosen.map(l => l.made));
  const possible = sum(chosen.map(l => l.rate * ran(l.id)));
  const available = sum(chosen.map(l => ran(l.id))) / (planned * chosen.length);
  const speed = made / possible;
  const good = 1 - sum(chosen.map(l => l.scrap)) / made;
  return { available, speed, good, total: available * speed * good };
}

const hatch =
  "bg-[repeating-linear-gradient(135deg,var(--input)_0_2px,transparent_2px_6px)] bg-card";

export default function Manufacturing(props: DashboardProps) {
  const pages = useWorkspacePages({
    name: "Bo Chen",
    email: "bo@tessel.example",
    company: "Tessel Pumps",
  });
  const [line, setLine] = React.useState<string | null>(null);
  const [stops, setStops] = React.useState(stopsToday);
  const [booked, setBooked] = React.useState<string[]>([]);

  const now = factors(line, stops);
  const open = stops.filter(s => !s.reason);
  const minutes = REASONS.map(label => ({
    label,
    value: sum(stops.filter(s => s.reason === label).map(s => s.to - s.from)),
  }));
  const unknown = sum(open.map(s => s.to - s.from));
  const sorted = [...minutes, { label: "No reason yet", value: unknown }]
    .filter(r => r.value)
    .sort((a, b) => b.value - a.value);

  return (
    <DashboardShell
      data-color="orange"
      data-font="instrument"
      data-cards="cell"
      layout="top"
      spacing="tight"
      brand={
        <>
          <span className="bg-foreground text-background grid size-6 shrink-0 place-items-center rounded-sm text-[13px] font-semibold">
            T
          </span>
          Tessel Pumps
        </>
      }
      nav={pages.nav({}, [
        {
          items: [
            { label: "Shift", icon: <PikaIcon icon={GridDashboard02Icon} />, active: true },
            { label: "Orders", icon: <PikaIcon icon={ClipboardCheckIcon} /> },
            { label: "Quality", icon: <PikaIcon icon={CheckTickCircleIcon} />, badge: 1 },
            { label: "Maintenance", icon: <PikaIcon icon={Settings01Icon} />, badge: 4 },
            { label: "Planning", icon: <PikaIcon icon={CalendarCheckIcon} /> },
            { label: "Reports", icon: <PikaIcon icon={GraphBarLineIcon} /> },
          ],
        },
      ])}
      {...pages.frame}
      title="Early shift, hall 2"
      description="Friday 25 December, 11:20. Machining A has stood still since 10:50."
      status={
        <>
          <span>Machine data of 11:20</span>
          <span>Shift ends at 14:00</span>
          <span className="@xl:ml-auto">Shift lead: Bo Chen</span>
        </>
      }
      {...props}
    >
      <div className="grid grid-cols-[minmax(0,1fr)] gap-px @3xl:grid-cols-2 @5xl:grid-cols-3">
        <Panel
          title="Lines"
          hint="Running and stopped since 06:00"
          flush
          className="@3xl:col-span-2 @5xl:col-span-3 @max-3xl:[&>footer]:hidden"
          footer={
            <span className="flex flex-wrap gap-x-5 gap-y-1">
              {[
                ["bg-foreground/18", "Running"],
                ["bg-critical", "Stopped"],
                ["bg-warn", "Stopped, no reason yet"],
                [`${hatch} ring-1 ring-input ring-inset`, "Break"],
              ].map(([look, word]) => (
                <span key={word} className="flex items-center gap-1.5">
                  <span className={cn("size-2.5 rounded-[2px]", look)} aria-hidden /> {word}
                </span>
              ))}
            </span>
          }
        >
          <table className="w-full text-[13px]">
            <caption className="sr-only">Lines of hall 2 in this shift</caption>
            <thead className="text-muted-foreground text-xs">
              <tr className="*:h-8 *:px-3 *:font-medium">
                <th scope="col" className="text-left">
                  Line
                </th>
                <th scope="col" className="hidden w-3/5 @3xl:table-cell">
                  <span className="font-figure flex justify-between font-normal" aria-hidden>
                    {[0, 120, 240, 360, 480].map(m => (
                      <span key={m}>{clock(m)}</span>
                    ))}
                  </span>
                  <span className="sr-only">Stops</span>
                </th>
                <th scope="col" className="text-left">
                  Now
                </th>
                <th scope="col" className="text-right">
                  Made
                </th>
                <th scope="col" className="hidden text-right @xl:table-cell">
                  OEE
                </th>
              </tr>
            </thead>
            <tbody className="divide-y border-t">
              {lines.map(l => {
                const mine = stops.filter(s => s.line === l.id);
                const still = mine.find(s => s.to === NOW);
                const target = Math.round(l.rate * (NOW - 15) * 0.85);
                return (
                  <tr
                    key={l.id}
                    onClick={() => setLine(line === l.id ? null : l.id)}
                    className={cn(
                      "hover:bg-muted/60 cursor-pointer transition-colors *:h-14 *:px-3",
                      line === l.id && "bg-soft hover:bg-soft",
                    )}
                  >
                    <th scope="row" className="text-left font-normal whitespace-nowrap">
                      <button
                        type="button"
                        aria-pressed={line === l.id}
                        className="block font-medium hover:underline"
                      >
                        {l.id}
                      </button>
                      <span className="text-muted-foreground text-xs">{l.product}</span>
                    </th>
                    <td className="hidden @3xl:table-cell">
                      <span className="bg-foreground/5 relative block h-6 overflow-hidden rounded-xs">
                        <span
                          className="bg-foreground/18 absolute inset-y-0 left-0"
                          style={{ width: `${(NOW / SHIFT) * 100}%` }}
                        />
                        {[{ ...BREAK, id: 0, reason: "Break" }, ...mine].map(s => (
                          <span
                            key={s.id}
                            title={`${s.reason ?? "No reason yet"}, ${clock(s.from)} to ${clock(s.to)}`}
                            className={cn(
                              "absolute inset-y-0",
                              !s.id ? hatch : s.reason ? "bg-critical" : "bg-warn",
                            )}
                            style={{
                              left: `${(s.from / SHIFT) * 100}%`,
                              width: `${((s.to - s.from) / SHIFT) * 100}%`,
                            }}
                          />
                        ))}
                      </span>
                      <span className="sr-only">
                        {mine
                          .map(s => `${clock(s.from)} to ${clock(s.to)}, ${s.reason ?? "unknown"}`)
                          .join("; ")}
                      </span>
                    </td>
                    <td>
                      <Lamp status={still ? "critical" : "good"}>
                        {still ? `Stopped ${still.to - still.from} min` : "Running"}
                      </Lamp>
                    </td>
                    <td className="font-figure text-right text-xs whitespace-nowrap">
                      {l.made}
                      <span className="text-muted-foreground"> / {target}</span>
                    </td>
                    <td className="font-figure hidden text-right text-xs @xl:table-cell">
                      {percent(factors(l.id, stops).total * 100)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </Panel>

        <Panel
          title="Equipment effectiveness"
          hint={line ?? "All lines"}
          action={
            line && (
              <Button size="sm" variant="ghost" onClick={() => setLine(null)}>
                All lines
              </Button>
            )
          }
        >
          <p className="flex items-baseline gap-2">
            <span className="font-display text-[28px] leading-none font-medium tracking-tight tabular-nums">
              {percent(now.total * 100, 1)}
            </span>
            <span className="text-muted-foreground text-xs">target 75%</span>
          </p>
          <dl className="mt-5 space-y-4 text-[13px]">
            {(
              [
                ["Availability", now.available, 90, "time it ran"],
                ["Performance", now.speed, 95, "speed while it ran"],
                ["Quality", now.good, 98, "pieces without a fault"],
              ] as const
            ).map(([name, value, target, note]) => (
              <div key={name}>
                <dt className="mb-1.5 flex items-baseline gap-2">
                  {name}
                  <span className="text-muted-foreground text-xs">{note}</span>
                  <span className="font-figure ml-auto text-xs">{percent(value * 100, 1)}</span>
                </dt>
                <dd className="bg-foreground/8 relative h-2 rounded-full">
                  <span
                    className="bg-chart-1 absolute inset-y-0 left-0 rounded-full transition-[width] duration-200 motion-reduce:transition-none"
                    style={{ width: `${value * 100}%` }}
                  />
                  <span
                    className="bg-foreground absolute -inset-y-0.5 w-0.5"
                    style={{ left: `${target}%` }}
                    title={`Target ${target}%`}
                  />
                </dd>
              </div>
            ))}
          </dl>
        </Panel>

        <Panel
          title="Stops without a reason"
          hint={open.length ? `${open.length} open, ${unknown} min` : "None"}
        >
          {open.length ? (
            <ul className="-my-2 divide-y text-[13px]">
              {open.map(s => (
                <li key={s.id} className="flex items-center gap-3 py-3">
                  <div className="min-w-0 flex-1">
                    <div className="truncate font-medium">{s.line}</div>
                    <div className="text-muted-foreground font-figure text-xs">
                      {clock(s.from)} to {s.to === NOW ? "now" : clock(s.to)}, {s.to - s.from} min
                    </div>
                  </div>
                  <Select
                    label={`Reason for the stop of ${s.line} at ${clock(s.from)}`}
                    size="sm"
                    inline
                    className="w-40 shrink-0"
                    value=""
                    onChange={e =>
                      setStops(
                        stops.map(x => (x.id === s.id ? { ...x, reason: e.target.value } : x)),
                      )
                    }
                    options={[{ value: "", label: "Choose a reason" }, ...REASONS]}
                  />
                </li>
              ))}
            </ul>
          ) : (
            <div className="flex flex-col items-start gap-3 text-[13px]">
              <Lamp status="good">Every stop of this shift has a reason.</Lamp>
              <Button size="sm" variant="secondary" onClick={() => setStops(stopsToday)}>
                Start again
              </Button>
            </div>
          )}
        </Panel>
        <Panel title="Why the lines stopped" hint="Minutes in this shift">
          <BarList items={sorted} format={v => `${v} min`} />
        </Panel>

        <Panel
          title="Orders against plan"
          flush
          className="@3xl:order-last @3xl:col-span-2 @5xl:order-none"
        >
          <DataTable
            label="Orders against plan"
            rows={orders}
            columns={orderColumns}
            sort={{ key: "due" }}
          />
        </Panel>
        <div className="grid min-w-0 gap-px">
          <Panel title="Pumps an hour" hint="Test and pack">
            <BarChart
              label="Good pumps in each hour"
              data={byHour}
              x="hour"
              series={[{ key: "made", label: "Pumps" }]}
              highlight={(_, i) => i < 5}
              reference={{ value: 46, label: "Plan" }}
              height={150}
            />
          </Panel>
          <Panel title="Maintenance due" hint="In running hours" flush>
            <ul className="divide-y text-[13px]">
              {services.map(s => {
                const status: Status = s.hours < 0 ? "critical" : s.hours < 24 ? "warn" : "idle";
                const on = booked.includes(s.id);
                return (
                  <li key={s.id} className="flex items-center gap-3 px-3 py-2.5">
                    <div className="min-w-0 flex-1">
                      <div className="truncate font-medium">{s.id}</div>
                      <div className="text-muted-foreground truncate text-xs">{s.machine}</div>
                    </div>
                    <Lamp status={on ? "good" : status} className="text-xs">
                      {on ? "Sat, 07:00" : s.hours < 0 ? `${-s.hours} h over` : `${s.hours} h left`}
                    </Lamp>
                    <Button
                      size="sm"
                      variant={on ? "ghost" : "secondary"}
                      className="w-16"
                      onClick={() =>
                        setBooked(on ? booked.filter(b => b !== s.id) : [...booked, s.id])
                      }
                    >
                      {on ? "Undo" : "Book"}
                    </Button>
                  </li>
                );
              })}
            </ul>
          </Panel>
        </div>
      </div>
    </DashboardShell>
  );
}
