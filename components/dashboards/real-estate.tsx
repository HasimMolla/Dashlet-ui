"use client";

import * as React from "react";
import { PikaIcon } from "@pikaicons/react";
import {
  BuildingApartmentTwoIcon,
  CreditCardIcon,
  EnvelopeIcon,
  File02Icon,
  GraphBarLineIcon,
  HomeSimpleIcon,
  TroubleshootIcon,
  UserIcon,
} from "@pikaicons/core-free";
import { MONTHS } from "@/lib/demo";
import { money, percent, sum, type Status } from "@/lib/dashlet";
import { Badge } from "@/components/dashlet/badge";
import { Button } from "@/components/dashlet/button";
import { DashboardShell, type DashboardProps } from "@/components/dashlet/dashboard-shell";
import { DataTable } from "@/components/dashlet/data-table";
import { Lamp } from "@/components/dashlet/lamp";
import { Panel } from "@/components/dashlet/panel";
import { Progress } from "@/components/dashlet/progress";
import { Select } from "@/components/dashlet/select";
import { TimelineChart } from "@/components/dashlet/timeline-chart";
import { useWorkspacePages } from "@/components/dashlet/workspace-pages";

/* What each building is worth, and what it costs in a year: insurance, upkeep, staff. */
const buildings = [
  { name: "Quay Street 12", worth: 2_150_000, costs: 31_400 },
  { name: "Mill Lane 4", worth: 1_480_000, costs: 24_800 },
  { name: "Orchard Court", worth: 1_240_000, costs: 15_900 },
  { name: "Station Road 87", worth: 1_020_000, costs: 22_600 },
];
/* One row per flat: building, door, bedrooms, rent a month, tenant, months until the lease ends
   (counted from 1 January 2027), days the December rent is late. Null means empty. */
// prettier-ignore
const flats = ([
  [0, "1A", 2, 1_640, "Amira Haddad", 3, 0], [0, "1B", 2, 1_620, "Jonas Beck", 15, 0], [0, "2A", 3, 2_080, "Priya Nair", 7, 0],
  [0, "2B", 3, 2_060, "Greta Voss", 18, 21], [0, "3A", 3, 2_240, "Paul Mensah", 10, 0], [0, "3B", 1, 1_310, null, null, null],
  [1, "01", 2, 1_380, "Lena Fox", 2, 0], [1, "02", 2, 1_360, "Yusuf Demir", 13, 9], [1, "03", 1, 1_050, "Rosa Klein", 20, 0],
  [1, "04", 3, 1_720, "Daniel Park", 6, 0], [1, "05", 1, 1_080, "Clara Nunes", 16, 0],
  [2, "A", 2, 1_290, "Emil Holm", 17, 0], [2, "B", 2, 1_290, "Linh Tran", 4, 0], [2, "C", 3, 1_560, "Oscar Blom", 14, 0], [2, "D", 2, 1_320, "Noor Rahman", 22, 0],
  [3, "11", 1, 940, "Karim Farah", 1, 24], [3, "12", 1, 960, "Marta Silva", 19, 0], [3, "13", 2, 1_180, "Hugo Martin", 9, 0], [3, "14", 2, 1_160, null, null, null],
] as [number, string, number, number, string | null, number | null, number | null][]).map(([b, door, beds, rent, tenant, ends, late]) => ({
  id: `${buildings[b].name}, ${door}`, building: buildings[b].name, door, beds, rent, tenant, ends, late,
}));
type Flat = (typeof flats)[number];
/* What is broken, since when, and who does it. */
// prettier-ignore
const repairs = [
  { id: "R-318", what: "No hot water", flat: "Mill Lane 4, 02", since: "Today, 08:40", urgent: true, who: "" },
  { id: "R-315", what: "Front door does not lock", flat: "Station Road 87", since: "Wed 23 Dec", urgent: true, who: "Ken Ito" },
  { id: "R-311", what: "Leak under the kitchen sink", flat: "Quay Street 12, 2A", since: "Mon 21 Dec", urgent: false, who: "Omar Haddad" },
  { id: "R-306", what: "Window handle loose", flat: "Orchard Court, C", since: "Thu 17 Dec", urgent: false, who: "" },
];
const crew = ["Nobody yet", "Ken Ito", "Omar Haddad", "Bo Chen"];

const states: Record<string, Status> = { Paid: "good", "Less than 14 days late": "warn", "Over 14 days late": "critical", Empty: "idle" }; // prettier-ignore
const endOf = (ends: number) => {
  const last = new Date(Date.UTC(2027, ends, 0));
  return `${last.getUTCDate()} ${MONTHS[last.getUTCMonth()]} ${last.getUTCFullYear()}`;
};

export default function RealEstate(props: DashboardProps) {
  const pages = useWorkspacePages({
    name: "Theo Lind",
    email: "theo@corben.example",
    company: "Corben Lettings",
    detail: "Portfolio manager",
  });
  const [paid, setPaid] = React.useState<string[]>([]);
  const [reminded, setReminded] = React.useState<string[]>([]);
  const [offered, setOffered] = React.useState<string[]>([]);
  const [id, setId] = React.useState(flats[3].id);
  const [jobs, setJobs] = React.useState(repairs);

  const stateOf = (f: Flat) => {
    if (!f.tenant) return "Empty";
    if (!f.late || paid.includes(f.id)) return "Paid";
    return f.late > 14 ? "Over 14 days late" : "Less than 14 days late";
  };
  const rows = flats.map(f => ({ ...f, state: stateOf(f) }));
  const open = rows.find(f => f.id === id)!;
  const late = rows.filter(f => f.tenant && f.state !== "Paid");
  const due = sum(rows.filter(f => f.tenant).map(f => f.rent));
  const owed = sum(late.map(f => f.rent));
  const ending = flats
    .filter(f => f.ends !== null && f.ends <= 12)
    .sort((a, b) => a.ends! - b.ends!);
  const perBuilding = buildings.map(b => {
    const own = rows.filter(f => f.building === b.name);
    const let_ = own.filter(f => f.tenant);
    const rent = sum(let_.map(f => f.rent));
    return {
      ...b,
      rent,
      in: rent - sum(own.filter(f => late.includes(f)).map(f => f.rent)),
      let: `${let_.length} of ${own.length} let`,
      yield: ((rent * 12 - b.costs) / b.worth) * 100,
    };
  });
  const best = Math.max(...perBuilding.map(b => b.yield));

  return (
    <DashboardShell
      data-color="blue"
      data-font="instrument"
      data-cards="line"
      navLook="tint"
      mark="key"
      brand={
        <>
          <span className="bg-primary text-primary-foreground grid size-6 shrink-0 place-items-center rounded-sm">
            <PikaIcon icon={HomeSimpleIcon} size={14} aria-hidden />
          </span>
          Corben Lettings
        </>
      }
      nav={pages.nav({}, [
        {
          items: (
            [
              ["Overview", GraphBarLineIcon, 0],
              ["Buildings", BuildingApartmentTwoIcon, 0],
              ["Tenants", UserIcon, 0],
              ["Rent", CreditCardIcon, late.length],
              ["Leases", File02Icon, 0],
              ["Repairs", TroubleshootIcon, jobs.filter(j => !j.who).length],
            ] as const
          ).map(([label, icon, badge]) => ({
            label,
            badge,
            icon: <PikaIcon icon={icon} />,
            active: label === "Overview",
          })),
        },
      ])}
      {...pages.frame}
      title="December rent"
      description={`${flats.length} flats in ${buildings.length} buildings, Friday 25 December 2026`}
      {...props}
    >
      <div className="grid gap-(--gap) @4xl:grid-cols-6">
        <Panel title="Rent due and paid" className="@4xl:col-span-6">
          <div className="grid gap-x-8 gap-y-5 @3xl:grid-cols-[15rem_minmax(0,1fr)]">
            <div>
              <div className="font-display text-[28px] leading-none font-medium tracking-tight tabular-nums">
                {money(due - owed)}
              </div>
              <p className="text-muted-foreground mt-2 text-[13px]">
                paid of {money(due)} due, {percent(((due - owed) / due) * 100, 1)}
              </p>
              <Lamp status={owed ? "critical" : "good"} className="mt-3">
                {owed ? `${money(owed)} still open from ${late.length}` : "Everyone has paid"}
              </Lamp>
            </div>
            <div className="grid gap-x-8 gap-y-5 @xl:grid-cols-2">
              {perBuilding.map(b => (
                <Progress
                  key={b.name}
                  label={b.name}
                  value={b.in}
                  max={b.rent}
                  format={(v, max) => `${money(v)} of ${money(max)}`}
                  hint={b.let}
                />
              ))}
            </div>
          </div>
        </Panel>

        <Panel title="Flats" hint="Late rent first" className="@4xl:col-span-4" flush>
          <DataTable
            label="Flats with tenant, rent and state"
            rows={rows}
            pageSize={8}
            sort={{ key: "late", down: true }}
            onRowClick={f => setId(f.id)}
            exportName="flats"
            columns={[
              { key: "id", label: "Flat" },
              { key: "building", label: "Building", filter: true, hideBelow: "lg" },
              {
                key: "tenant",
                label: "Tenant",
                hideBelow: "sm",
                format: (t: string | null) => t ?? "–",
              },
              { key: "rent", label: "Rent", align: "right", format: (v: number) => money(v) },
              {
                key: "late",
                label: "Late",
                align: "right",
                hideBelow: "md",
                format: (v: number | null, f) => (v && f.state !== "Paid" ? `${v} days` : "–"),
              },
              {
                key: "state",
                label: "State",
                filter: true,
                cell: f => (
                  <Lamp status={states[f.state]} className="text-xs">
                    {f.state.split(" ").pop()!.replace("late", "Late")}
                  </Lamp>
                ),
              },
            ]}
          />
        </Panel>
        <Panel
          title={open.id}
          className="@4xl:col-span-2"
          bodyClassName="flex flex-col text-[13px]"
        >
          <p className="text-lg leading-6 font-medium">{open.tenant ?? "Empty since 1 December"}</p>
          <Lamp status={states[open.state]} className="mt-1">
            {open.state === "Paid" ? "December is paid" : open.state}
          </Lamp>
          <dl className="my-4 divide-y border-y [&>div]:flex [&>div]:justify-between [&>div]:gap-3 [&>div]:py-2.5">
            {[
              ["Rent", `${money(open.rent)} a month`],
              ["Bedrooms", open.beds],
              ["Lease ends", open.ends === null ? "No lease" : endOf(open.ends)],
              ["Open repairs", jobs.filter(j => j.flat === open.id).length || "None"],
            ].map(([label, value]) => (
              <div key={label}>
                <dt className="text-muted-foreground">{label}</dt>
                <dd className="font-figure text-right">{value}</dd>
              </div>
            ))}
          </dl>
          {late.includes(open) && (
            <div className="mt-auto grid gap-2">
              <Button onClick={() => setPaid([...paid, open.id])}>
                Record {money(open.rent)} as paid
              </Button>
              <Button
                variant="secondary"
                disabled={reminded.includes(open.id)}
                onClick={() => setReminded([...reminded, open.id])}
              >
                <PikaIcon icon={EnvelopeIcon} />
                {reminded.includes(open.id) ? "Reminder sent today" : "Send a reminder"}
              </Button>
            </div>
          )}
          {open.state === "Paid" && (
            <Button
              variant="secondary"
              className="mt-auto"
              disabled={offered.includes(open.id)}
              onClick={() => setOffered([...offered, open.id])}
            >
              {offered.includes(open.id) ? "New lease offered" : "Offer a new lease"}
            </Button>
          )}
          {!open.tenant && (
            <p className="bg-soft mt-auto rounded-md p-3 text-pretty">
              Two viewings on Tuesday 29 December, at 10:00 and 10:30.
            </p>
          )}
        </Panel>

        <Panel
          title="Leases that end in 2027"
          hint={`${ending.length} flats`}
          className="@4xl:col-span-6 @6xl:col-span-4"
          footer="Colour: the last three months of a lease"
        >
          <div className="overflow-x-auto pb-1">
            <TimelineChart
              className="min-w-[36rem]"
              label="Leases that end in 2027"
              domain={[0, 12]}
              marks={[0, 3, 6, 9, 12].map(at => ({
                at,
                label: `${MONTHS[at % 12]}${at % 12 ? "" : at ? " 2028" : " 2027"}`,
              }))}
              format={v => endOf(Math.max(0, v))}
              rows={ending.map(f => ({
                label: f.tenant!,
                items: [
                  ...(f.ends! > 3
                    ? [
                        {
                          label: f.id,
                          start: 0,
                          end: f.ends! - 3,
                          color: "var(--muted-foreground)",
                        },
                      ]
                    : []),
                  {
                    label: offered.includes(f.id) ? "Offer sent" : endOf(f.ends!).slice(0, -5),
                    start: Math.max(0, f.ends! - 3),
                    end: f.ends!,
                    color: offered.includes(f.id) ? "var(--good)" : undefined,
                  },
                ],
              }))}
            />
          </div>
        </Panel>
        <Panel title="Open repairs" hint={jobs.length} className="@4xl:col-span-6 @6xl:col-span-2">
          <ul className="-my-1 divide-y text-[13px]">
            {jobs.map(j => (
              <li key={j.id} className="flex flex-wrap items-center gap-x-3 gap-y-2 py-2.5">
                <div className="min-w-0 flex-1">
                  <p className="flex flex-wrap items-center gap-2 font-medium">
                    {j.what} {j.urgent && <Badge tone="critical">Urgent</Badge>}
                  </p>
                  <p className="text-muted-foreground text-xs">
                    {j.flat}. {j.since}
                  </p>
                </div>
                {j.who ? (
                  <Button
                    size="sm"
                    variant="secondary"
                    title={`Done by ${j.who}`}
                    onClick={() => setJobs(jobs.filter(o => o !== j))}
                  >
                    Mark as done
                  </Button>
                ) : (
                  <Select
                    inline
                    size="sm"
                    label={`Who repairs: ${j.what}`}
                    options={crew}
                    value={crew[0]}
                    onChange={e =>
                      setJobs(jobs.map(o => (o === j ? { ...j, who: e.target.value } : o)))
                    }
                  />
                )}
              </li>
            ))}
            {!jobs.length && (
              <li className="text-muted-foreground py-6 text-center">Nothing is broken.</li>
            )}
          </ul>
        </Panel>
        <Panel title="Yield per building" hint="After costs, a year" className="@4xl:col-span-6">
          <ul className="grid gap-x-8 gap-y-4 text-[13px] @xl:grid-cols-2 @4xl:grid-cols-4">
            {[...perBuilding]
              .sort((a, b) => b.yield - a.yield)
              .map(b => (
                <li key={b.name}>
                  <div className="mb-1 flex justify-between gap-3">
                    <span className="truncate">{b.name}</span>
                    <span className="font-figure font-medium">{percent(b.yield, 1)}</span>
                  </div>
                  <div className="bg-muted h-1.5 rounded-r-sm">
                    <div
                      className="bg-chart-1 h-full rounded-r-sm"
                      style={{ width: `${(b.yield / best) * 100}%` }}
                    />
                  </div>
                </li>
              ))}
          </ul>
        </Panel>
      </div>
    </DashboardShell>
  );
}
