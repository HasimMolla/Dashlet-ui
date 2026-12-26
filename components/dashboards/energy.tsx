"use client";

import * as React from "react";
import { PikaIcon } from "@pikaicons/react";
import {
  BatteryThreeCellIcon,
  FileIcon,
  GraphBarLineIcon,
  LayoutGridStackUpIcon,
  LightningThunderElectricOnIcon,
  NotificationBellOnIcon,
  Settings01Icon,
  SunIcon,
} from "@pikaicons/core-free";
import { clamp, money, number, percent, sum, type Status } from "@/lib/dashlet";
import { AreaChart } from "@/components/dashlet/area-chart";
import { BarChart } from "@/components/dashlet/bar-chart";
import { Button } from "@/components/dashlet/button";
import { DashboardShell, type DashboardProps } from "@/components/dashlet/dashboard-shell";
import { DataTable, type Column } from "@/components/dashlet/data-table";
import { GoalCard } from "@/components/dashlet/goal-card";
import { Lamp } from "@/components/dashlet/lamp";
import { LineChart } from "@/components/dashlet/line-chart";
import { Panel } from "@/components/dashlet/panel";
import { Progress } from "@/components/dashlet/progress";
import { QuotaCard } from "@/components/dashlet/quota-card";
import { Segmented } from "@/components/dashlet/segmented";
import { Slider } from "@/components/dashlet/slider";
import { useWorkspacePages } from "@/components/dashlet/workspace-pages";

/* Kilowatts at full sun, at full wind and at full load, then the most each site may draw from the grid. */
const plants = [
  { id: "Paarl bottling", solar: 620, wind: 0, load: 540, peak: 318, limit: 450 },
  { id: "Epping cold store", solar: 380, wind: 0, load: 470, peak: 402, limit: 420 },
  { id: "Saldanha cannery", solar: 240, wind: 420, load: 510, peak: 236, limit: 400 },
  { id: "George dairy", solar: 180, wind: 160, load: 360, peak: 241, limit: 300 },
  { id: "Worcester packing", solar: 300, wind: 0, load: 210, peak: 118, limit: 200 },
];
/* One value for every hour from midnight to now, 14:00: sun, wind and load from 0 to 1, and cents per kWh. */
const SUN = [0, 0, 0, 0, 0, 0.04, 0.16, 0.34, 0.53, 0.7, 0.84, 0.94, 0.99, 1];
const WIND = [0.8, 0.84, 0.86, 0.8, 0.74, 0.66, 0.58, 0.5, 0.44, 0.4, 0.38, 0.4, 0.44, 0.5];
const LOAD = [0.46, 0.44, 0.43, 0.44, 0.48, 0.56, 0.68, 0.82, 0.92, 0.98, 1, 0.99, 0.95, 0.96];
const PAID = [6, 6, 6, 6, 7, 10, 16, 22, 20, 13, 10, 9, 8, 8];
/* Prices of the next 24 hours, from 14:00. The grid sets them each day at noon. */
const NEXT = [9, 9, 11, 17, 24, 26, 22, 15, 10, 8, 7, 6, 6, 6, 8, 14, 21, 19, 11, 10, 9, 9, 8, 8];
const clock = (h: number) => `${String(h % 24).padStart(2, "0")}:00`;
const kwh = (v: number) => `${number(v)} kWh`;

/** Own power is used first, then the battery in the dear hours, and the grid gives the rest. */
const hourOf = (p: (typeof plants)[number], h: number) => {
  const load = Math.round(p.load * LOAD[h]);
  const wind = Math.min(load, Math.round(p.wind * WIND[h]));
  const solar = Math.min(load - wind, Math.round(p.solar * SUN[h]));
  const battery = PAID[h] > 15 ? Math.min(load - wind - solar, 60) : 0;
  return { load, solar, wind, battery, grid: load - wind - solar - battery };
};
const dayOf = (name: string | null) =>
  LOAD.map((_, h) => {
    const all = plants.filter(p => !name || p.id === name).map(p => hourOf(p, h));
    const total = (key: keyof (typeof all)[number]) => sum(all.map(a => a[key]));
    return {
      hour: clock(h),
      ...{ load: total("load"), solar: total("solar"), wind: total("wind") },
      ...{ battery: total("battery"), grid: total("grid") },
    };
  });
const totals = (name: string | null) => {
  const day = dayOf(name);
  const [used, bought] = [sum(day.map(d => d.load)), sum(day.map(d => d.grid))];
  const cost = sum(day.map((d, h) => (d.grid * PAID[h]) / 100));
  return { day, used, bought, cost, own: (1 - bought / used) * 100, now: day[13] };
};
const sites = plants.map(p => {
  const { cost, own, now } = totals(p.id);
  return { id: p.id, load: now.load, made: now.load - now.grid, own, cost };
});
type Site = (typeof sites)[number];

const alarms: { site: string; status: Status; title: string; since: string; fix: string }[] = [
  {
    site: "Worcester packing",
    status: "critical",
    title: "Inverter 3 has stopped",
    since: "Since 12:40, 60 kW missing",
    fix: "Send technician",
  },
  {
    site: "Epping cold store",
    status: "warn",
    title: "Grid load came near the limit",
    since: "Tuesday 07:50, 402 of 420 kW",
    fix: "Shift defrosting",
  },
  {
    site: "George dairy",
    status: "warn",
    title: "Panel row 6 gives 22% less",
    since: "Since yesterday, likely dust",
    fix: "Order cleaning",
  },
];

/* The battery: size, level now, what it takes or gives in an hour, all in kWh. */
const battery = { size: 1200, now: 744, charge: 150, give: 200 };
const DEAR = 15;

/** Charges in every hour at or below the limit and gives power back in the dear ones. */
function plan(limit: number, reserve: number) {
  let level = battery.now;
  let saved = 0;
  return NEXT.map((price, i) => {
    const floor = Math.min(level, (battery.size * reserve) / 100);
    const next =
      price <= limit
        ? level + battery.charge
        : price >= DEAR
          ? Math.max(floor, level - battery.give)
          : level;
    const to = clamp(next, 0, battery.size);
    saved += ((level - to) * price) / 100;
    level = to;
    return {
      hour: clock(14 + i),
      charge: price <= limit ? price : undefined,
      give: price >= DEAR ? price : undefined,
      rest: price > limit && price < DEAR ? price : undefined,
      level: (level / battery.size) * 100,
      saved,
    };
  });
}

const shade = (color: string, part: number) =>
  `color-mix(in oklab, ${color} ${part}%, var(--card))`;
const sources = [
  { key: "solar", label: "Solar", color: "var(--chart-1)" },
  { key: "wind", label: "Wind", color: shade("var(--chart-1)", 60) },
  { key: "battery", label: "Battery", color: shade("var(--chart-1)", 30) },
  { key: "grid", label: "Grid", color: shade("var(--muted-foreground)", 40) },
];

export default function Energy(props: DashboardProps) {
  const pages = useWorkspacePages({
    name: "Sana Malik",
    email: "sana@karoo.example",
    company: "Karoo Foods Energy",
    detail: "Energy manager",
  });
  const [site, setSite] = React.useState<string | null>(null);
  const [handled, setHandled] = React.useState<string[]>([]);
  const [limit, setLimit] = React.useState(8);
  const [reserve, setReserve] = React.useState<"20" | "50">("20");

  const { day, used, bought, cost, own } = totals(site);
  const next = plan(limit, Number(reserve));
  const end = next[next.length - 1];
  const low = next.reduce((a, b) => (b.level < a.level ? b : a));
  const open = alarms.filter(a => !handled.includes(a.site));
  const all = totals(null);
  const month = 9840 + all.cost;

  const columns: Column<Site>[] = [
    {
      key: "id",
      label: "Site",
      cell: s => <span data-open={s.id === site || undefined}>{s.id}</span>,
    },
    {
      key: "made",
      label: "State",
      cell: s => {
        const alarm = open.find(a => a.site === s.id);
        return (
          <Lamp status={alarm?.status ?? "good"}>
            {alarm ? (alarm.status === "critical" ? "Fault" : "Check") : "Normal"}
          </Lamp>
        );
      },
    },
    { key: "load", label: "Load now", align: "right", hideBelow: "sm", format: v => `${v} kW` },
    {
      key: "own",
      label: "Own power today",
      hideBelow: "md",
      cell: s => (
        <span className="flex items-center gap-3">
          <Progress aria-label={`Own power of ${s.id}`} value={s.own} className="w-24" />
          <span className="font-figure text-xs">{percent(s.own)}</span>
        </span>
      ),
    },
    { key: "cost", label: "Grid cost", align: "right", format: (v: number) => money(v) },
  ];

  return (
    <DashboardShell
      data-color="green"
      data-font="onest"
      data-cards="tray"
      navLook="tint"
      mark="bar"
      brand={
        <>
          <span className="bg-primary text-primary-foreground grid size-6 shrink-0 place-items-center rounded-full">
            <PikaIcon icon={LightningThunderElectricOnIcon} size={14} aria-hidden />
          </span>
          Karoo Foods Energy
        </>
      }
      nav={pages.nav({ Settings: "settings" }, [
        {
          items: [
            { label: "Today", icon: <PikaIcon icon={SunIcon} />, active: true },
            { label: "Sites", icon: <PikaIcon icon={LayoutGridStackUpIcon} /> },
            { label: "Battery", icon: <PikaIcon icon={BatteryThreeCellIcon} /> },
            {
              label: "Alarms",
              icon: <PikaIcon icon={NotificationBellOnIcon} />,
              badge: open.length,
            },
          ],
        },
        {
          label: "Accounts",
          items: [
            { label: "Bills", icon: <PikaIcon icon={FileIcon} />, badge: 1 },
            { label: "Reports", icon: <PikaIcon icon={GraphBarLineIcon} /> },
            { label: "Settings", icon: <PikaIcon icon={Settings01Icon} /> },
          ],
        },
      ])}
      {...pages.frame}
      title="Energy today"
      description="Five sites in the Western Cape. Friday 25 December, 14:00."
      {...props}
    >
      <div className="grid grid-cols-[minmax(0,1fr)] gap-(--gap) @5xl:grid-cols-[minmax(0,1fr)_20rem]">
        <Panel
          title={site ?? "All sites"}
          hint="Where the power came from, in kW"
          action={
            site && (
              <Button size="sm" variant="ghost" onClick={() => setSite(null)}>
                All sites
              </Button>
            )
          }
        >
          <dl className="mb-6 grid grid-cols-2 gap-x-4 gap-y-4 whitespace-nowrap @xl:grid-cols-4">
            {[
              ["Own power", percent(own, 1)],
              ["Used", kwh(used)],
              ["From the grid", kwh(bought)],
              ["Paid for it", money(cost)],
            ].map(([name, value]) => (
              <div key={name}>
                <dt className="text-muted-foreground text-xs">{name}</dt>
                <dd className="font-display mt-1 text-lg leading-6 font-medium tracking-tight tabular-nums @5xl:text-xl">
                  {value}
                </dd>
              </div>
            ))}
          </dl>
          <AreaChart
            label={`Power by source, ${site ?? "all sites"}`}
            data={day}
            x="hour"
            series={sources}
            stacked
            height={264}
            format={v => `${number(v)} kW`}
            axisFormat={v => number(v)}
          />
        </Panel>

        <Panel title="Alarms" hint={open.length ? `${open.length} open` : "All handled"}>
          <ul className="-my-1 divide-y text-[13px]">
            {alarms.map(a => {
              const done = handled.includes(a.site);
              return (
                <li key={a.site} className="py-3.5">
                  <Lamp status={done ? "good" : a.status} className="font-medium">
                    {a.title}
                  </Lamp>
                  <p className="text-muted-foreground mt-0.5 pl-4.5 text-xs">
                    {a.site}
                    <br />
                    {a.since}
                  </p>
                  <div className="mt-2.5 flex items-center gap-2 pl-4.5">
                    {done && <span className="text-xs">Asked for at 14:00</span>}
                    <Button
                      size="sm"
                      variant={done ? "ghost" : "secondary"}
                      onClick={() =>
                        setHandled(done ? handled.filter(h => h !== a.site) : [...handled, a.site])
                      }
                    >
                      {done ? "Undo" : a.fix}
                    </Button>
                  </div>
                </li>
              );
            })}
          </ul>
        </Panel>

        <Panel
          title="Battery plan"
          hint="Next 24 hours, cents per kWh"
          footer={
            <span className="py-1.5">{`This plan ${end.saved < 0 ? "costs" : "saves"} ${money(Math.abs(end.saved))} by 14:00 tomorrow. The battery is lowest at ${low.hour}, with ${percent(low.level)}.`}</span>
          }
        >
          <BarChart
            label="Grid price by hour, in cents per kWh"
            data={next}
            x="hour"
            stacked
            series={[
              { key: "charge", label: "Charge", color: "var(--chart-1)" },
              { key: "give", label: "Use the battery", color: shade("var(--foreground)", 60) },
              { key: "rest", label: "Neither", color: "var(--input)" },
            ]}
            height={190}
            format={v => `${v} ct`}
            axisFormat={String}
          />
          <h4 className="mt-5 mb-2 text-[13px] font-medium">Level of the battery</h4>
          <LineChart
            label="Level of the battery"
            data={next}
            x="hour"
            series={[{ key: "level", label: "Level" }]}
            domain={[0, 100]}
            reference={{ value: Number(reserve), label: "Reserve" }}
            height={130}
            format={v => percent(v)}
          />
          <div className="mt-5 grid items-end gap-x-8 gap-y-4 border-t pt-4 @xl:grid-cols-2">
            <Slider
              label="Charge when a kWh costs up to"
              valueText={`${limit} ct`}
              min={5}
              max={12}
              value={limit}
              onChange={e => setLimit(e.target.valueAsNumber)}
            />
            <div className="flex items-center justify-between gap-3 text-[13px]">
              <span className="font-medium">Keep for power cuts</span>
              <Segmented
                label="Keep for power cuts"
                value={reserve}
                onChange={setReserve}
                options={[
                  { value: "20", label: "20%" },
                  { value: "50", label: "50%" },
                ]}
              />
            </div>
          </div>
        </Panel>
        <div className="flex min-w-0 flex-col gap-(--gap)">
          <GoalCard
            label="Grid cost in December"
            value={Math.round(month)}
            target={13500}
            elapsed={24.6 / 31}
            good="down"
            format={v => money(v)}
          />
          <QuotaCard
            title="Highest grid load"
            hint="December, kW"
            className="flex-1"
            items={plants.map(p => ({ label: p.id, used: p.peak, limit: p.limit }))}
          />
        </div>

        <Panel title="Sites" hint="Choose one to see its day" flush className="@5xl:col-span-2">
          <DataTable
            label="Sites"
            rows={sites}
            columns={columns}
            onRowClick={s => setSite(s.id === site ? null : s.id)}
            className="[&_tr:has([data-open])]:bg-soft"
          />
        </Panel>
      </div>
    </DashboardShell>
  );
}
