"use client";

import * as React from "react";
import { PikaIcon } from "@pikaicons/react";
import {
  BuildingApartmentTwoIcon,
  CalendarIcon,
  GraphTrendLineUpwardIcon,
  LayoutGridStackLeftIcon,
  PhoneIcon,
  PlusIcon,
  TrophyIcon,
} from "@pikaicons/core-free";
import { cn } from "@/lib/utils";
import { WEEKDAYS } from "@/lib/demo";
import { clamp, money, moneyShort, percent, sum } from "@/lib/dashlet";
import { ActivityFeed } from "@/components/dashlet/activity-feed";
import { Badge } from "@/components/dashlet/badge";
import { Board } from "@/components/dashlet/board";
import { Button } from "@/components/dashlet/button";
import { DashboardShell, type DashboardProps } from "@/components/dashlet/dashboard-shell";
import { DataTable } from "@/components/dashlet/data-table";
import { Lamp } from "@/components/dashlet/lamp";
import { Leaderboard } from "@/components/dashlet/leaderboard";
import { Modal } from "@/components/dashlet/modal";
import { Input } from "@/components/dashlet/input";
import { Popover } from "@/components/dashlet/popover";
import { Panel } from "@/components/dashlet/panel";
import { Segmented } from "@/components/dashlet/segmented";
import { Steps } from "@/components/dashlet/steps";
import { useWorkspacePages } from "@/components/dashlet/workspace-pages";

/* `chance` is how often a deal in this stage closes before the month ends. */
const stages = [
  { label: "Talking", chance: 0.05, event: "First call" },
  { label: "Trial", chance: 0.2, event: "Trial started" },
  { label: "Offer sent", chance: 0.6, event: "Offer sent" },
  { label: "Signing", chance: 0.9, event: "Contract sent" },
  { label: "Won", chance: 1, event: "Contract signed" },
];
const won = stages.length - 1;
const tone = (stage: number) =>
  `color-mix(in oklab, var(--chart-1) ${[24, 40, 58, 78, 100][stage]}%, var(--card))`;

/* In last month's order. */
const sellers = [
  { name: "Asha Rao", target: 150_000 },
  { name: "Theo Lind", target: 170_000 },
  { name: "Maya Osei", target: 140_000 },
  { name: "Lucia Vega", target: 100_000 },
  { name: "Ken Ito", target: 120_000 },
];
const [asha, theo, maya, lucia, ken] = sellers.map(s => s.name);

/* Days count from 1 December, so 0 is 30 November and 32 is 1 January. */
const today = 25;
const date = (day: number) =>
  day < 1 ? `${day + 30} Nov` : day > 31 ? `${day - 31} Jan` : `${day} Dec`;

const plural = (n: number) => `${n} deal${n === 1 ? "" : "s"}`;

interface Deal {
  id: string;
  stage: number;
  value: number;
  owner: string;
  note: string;
  contact: string;
  role: string;
  first: number;
  closes: number;
  quiet?: number;
}
const start = (
  [
    ["Harbor Foods", 0, 48, theo, "120 seats", "Rosa Ferreira", "Operations", 19, 53],
    ["Koyo Robotics", 0, 72, maya, "Pilot in two labs", "Haruto Mori", "Research", 13, 60],
    ["North Dairy", 0, 18, ken, "Needs a demo", "Freja Holm", "Owner", 22, 46],
    ["Oakline Homes", 1, 64, theo, "40 of 60 seats in use", "Dana Petrov", "Sales", -6, 31],
    ["Volt Garage", 1, 36, asha, "Trial ends Monday", "Samir Aziz", "Owner", 1, 30, 9],
    ["Brass & Birch", 1, 52, lucia, "Comparing two tools", "Elif Kaya", "Finance", 4, 39],
    ["Pinecrest Hotels", 2, 95, maya, "Waiting for budget", "Tomas Vidal", "Finance", -21, 30, 6],
    ["Orbit Travel", 2, 41, ken, "Asked for two years", "Linh Tran", "Buying", -2, 29],
    ["Lumen Schools", 2, 38, asha, "Wants to start in March", "Paul Mensah", "IT", -9, 31],
    ["Tidewater Bank", 3, 130, theo, "With their lawyers", "Greta Voss", "Legal", -27, 29],
    ["Fable Studio", 3, 64, lucia, "Signs this afternoon", "Noor Rahman", "Founder", 6, 25],
    ["Mint Clinic", 4, 118, theo, "Signed 18 December", "Ana Lopes", "Director", -30, 18],
    ["Quarry & Sons", 4, 96, asha, "Signed 11 December", "Will Quarry", "Owner", -24, 11],
    ["Kite Logistics", 4, 74, maya, "Signed 9 December", "Ravi Menon", "Buying", -18, 9],
    ["Sable Press", 4, 42, ken, "Signed 2 December", "Jo Winter", "Editor", -29, 2],
  ] as [string, number, number, string, string, string, string, number, number, number?][]
).map(([id, stage, value, owner, note, contact, role, first, closes, quiet]): Deal => ({
  id,
  stage,
  value: value * 1000,
  owner,
  note,
  contact,
  role,
  first,
  closes,
  quiet,
}));

const moved = (d: Deal, stage: number): Deal => ({
  ...d,
  stage,
  quiet: undefined,
  note: stage === won ? "Signed today" : d.stage === won ? "Open again" : d.note,
  closes: stage === won ? today : clamp(d.closes, today, stage > 1 ? 31 : 99),
});

export default function Sales(props: DashboardProps) {
  const pages = useWorkspacePages({
    name: theo,
    email: "theo@closer.example",
    company: "Closer",
    detail: "Head of sales",
  });
  const [deals, setDeals] = React.useState(start);
  const [view, setView] = React.useState("Everyone");
  const [picked, setPicked] = React.useState("Tidewater Bank");
  const [open, setOpen] = React.useState(false);

  const mine = view === "Mine";
  const shown = deals.filter(d => !mine || d.owner === theo);
  const columns = stages.map((s, i) => {
    const list = shown.filter(d => d.stage === i);
    const total = sum(list.map(d => d.value));
    return { ...s, count: list.length, total, adds: total * s.chance };
  });
  const tallest = Math.max(...columns.map(c => c.total));
  const quota = sum(sellers.filter(s => !mine || s.name === theo).map(s => s.target));
  const forecast = sum(columns.map(c => c.adds));
  const short = quota - forecast;
  const gap = `${moneyShort(Math.abs(short))} ${short > 0 ? "short of" : "above"} quota`;
  const width = (v: number) => `${(v / (Math.max(quota, forecast) * 1.02)) * 100}%`;
  const deal = deals.find(d => d.id === picked)!;

  const move = (id: string, stage: number) =>
    setDeals(list => list.map(d => (d.id === id && d.stage !== stage ? moved(d, stage) : d)));
  const add = (form: FormData) => {
    const id = String(form.get("company")).trim();
    if (deals.some(d => d.id === id)) return show(id);
    const about = { note: "Added today", contact: "Nobody yet", role: "Find a contact" };
    const value = Number(form.get("value"));
    setDeals([{ id, stage: 0, value, owner: theo, ...about, first: today, closes: 60 }, ...deals]);
  };
  const called = (id: string) =>
    setDeals(list =>
      list.map(d => (d.id === id ? { ...d, note: "Called today", quiet: undefined } : d)),
    );
  const show = (id: string) => {
    setPicked(id);
    setOpen(true);
  };

  return (
    <DashboardShell
      data-color="green"
      data-font="instrument"
      data-cards="line"
      layout="sidebar"
      brand={
        <>
          <span className="bg-primary text-primary-foreground grid size-6 place-items-center rounded-sm">
            <PikaIcon icon={GraphTrendLineUpwardIcon} size={14} aria-hidden />
          </span>
          Closer
        </>
      }
      nav={pages.nav({}, [
        {
          items: [
            { label: "Pipeline", icon: <PikaIcon icon={LayoutGridStackLeftIcon} />, active: true },
            { label: "Companies", icon: <PikaIcon icon={BuildingApartmentTwoIcon} /> },
            { label: "Calls", icon: <PikaIcon icon={PhoneIcon} />, badge: 5 },
            { label: "Calendar", icon: <PikaIcon icon={CalendarIcon} /> },
            { label: "Results", icon: <PikaIcon icon={TrophyIcon} /> },
          ],
        },
      ])}
      {...pages.frame}
      title="December pipeline"
      description={`Six days left, ${gap}`}
      actions={
        <>
          <Segmented
            label="Whose deals"
            options={["Everyone", "Mine"]}
            value={view}
            onChange={setView}
          />
          <Popover
            align="end"
            variant="primary"
            panelClassName="w-64 p-3"
            button={
              <>
                <PikaIcon icon={PlusIcon} /> Add deal
              </>
            }
          >
            {close => (
              <form
                className="space-y-3"
                onSubmit={e => {
                  e.preventDefault();
                  add(new FormData(e.currentTarget));
                  e.currentTarget.reset();
                  close();
                }}
              >
                <Input name="company" label="Company" required pattern=".*\S.*" />
                <Input name="value" label="Value" type="number" min={1} before="$" required />
                <Button type="submit" className="w-full">
                  Add to Talking
                </Button>
              </form>
            )}
          </Popover>
        </>
      }
      {...props}
    >
      <dl className="mb-7 grid grid-cols-[repeat(5,minmax(9.5rem,1fr))] gap-3 overflow-x-auto">
        {[
          [
            "Open",
            moneyShort(sum(columns.slice(0, won).map(c => c.total))),
            plural(shown.length - columns[won].count),
          ],
          ["Likely this month", moneyShort(forecast - columns[won].total), "Weighted by stage"],
          [
            "To quota",
            moneyShort(Math.max(0, quota - columns[won].total)),
            `${percent((columns[won].total / quota) * 100)} of ${moneyShort(quota)} done`,
          ],
          ["Win rate", mine ? "44%" : "38%", "3 points up on November"],
          ["Time to close", mine ? "29 days" : "34 days", "4 faster than November"],
        ].map(([label, value, note]) => (
          <div key={label} className="border-l pl-4 first:border-0 first:pl-0">
            <dt className="text-muted-foreground text-[13px]">{label}</dt>
            <dd className="font-display mt-1 text-2xl leading-tight font-medium tracking-tight tabular-nums">
              {value}
            </dd>
            <dd className="text-muted-foreground mt-0.5 truncate text-xs">{note}</dd>
          </div>
        ))}
      </dl>

      <section
        aria-label="Deals by stage"
        className="relative -mx-1 mb-6 overflow-x-auto px-1 pb-2"
        onClick={e => {
          const el = e.target as Element;
          const id = el.closest("li")?.querySelector<HTMLElement>("[data-deal]")?.dataset.deal;
          if (id && !el.closest("button:not([data-deal]), [popover]")) show(id);
        }}
      >
        <div className="min-w-264">
          <div className="mb-3 grid grid-cols-5 gap-3">
            {columns.map((c, i) => (
              <div key={c.label}>
                <h3 className="text-[13px] font-medium">{c.label}</h3>
                <div className="font-display mt-0.5 text-2xl leading-tight font-medium tracking-tight tabular-nums">
                  {moneyShort(c.total)}
                </div>
                <div className="mt-2 flex h-14 items-end">
                  <div
                    className="w-full rounded-t-sm transition-[height] duration-200 motion-reduce:transition-none"
                    style={{
                      height: `${(c.total / tallest) * 100}%`,
                      background: tone(i),
                    }}
                  />
                </div>
                <div className="text-muted-foreground flex justify-between border-t pt-1.5 text-xs">
                  <span>{plural(c.count)}</span>
                  {i < won && <span>{percent(c.chance * 100)} chance</span>}
                </div>
              </div>
            ))}
          </div>
          <Board
            className="[&_li:hover]:bg-soft gap-3 overflow-visible [&_header]:hidden [&_li]:p-3 [&_li]:transition-colors [&>section]:bg-transparent [&>section]:p-0"
            columns={stages.map((s, i) => ({ id: String(i), label: s.label }))}
            cards={shown.map(d => ({
              id: d.id,
              column: String(d.stage),
              title: d.id,
              note: d.note,
              value: d.value,
              owner: d.owner,
              extra: (
                <>
                  {d.quiet && d.stage < won && <Badge tone="warn">Quiet {d.quiet} days</Badge>}
                  <button
                    type="button"
                    data-deal={d.id}
                    aria-label={`Open ${d.id}`}
                    className="sr-only rounded-sm text-xs font-medium focus:not-sr-only"
                  >
                    Open
                  </button>
                </>
              ),
            }))}
            format={moneyShort}
            onMove={(id, column) => move(id, Number(column))}
          />
        </div>
      </section>

      <div className="grid gap-3 @5xl:grid-cols-12">
        <Panel title="Forecast against quota" className="@5xl:col-span-7">
          <div className="flex flex-wrap items-baseline gap-x-3">
            <span className="font-display text-[28px] leading-none font-medium tracking-tight tabular-nums">
              {moneyShort(forecast)}
            </span>
            <Lamp status={short > 0 ? "warn" : "good"}>{gap}</Lamp>
          </div>
          <div
            role="img"
            aria-label={`Forecast ${moneyShort(forecast)}, quota ${moneyShort(quota)}`}
            className="relative mt-10 flex h-10"
          >
            {columns.map((c, i) => (
              <div
                key={c.label}
                className={cn(
                  "transition-[width] duration-200 motion-reduce:transition-none",
                  c.adds && "border-card border-r-2",
                )}
                style={{ width: width(c.adds), background: tone(i), order: -i }}
              />
            ))}
            {short > 0 && <div className="bg-hatch order-1" style={{ width: width(short) }} />}
            <div
              className="border-foreground absolute -top-6 -bottom-1.5 border-l-[1.5px] border-dashed transition-[left] duration-200 motion-reduce:transition-none"
              style={{ left: width(quota) }}
            >
              <span className="absolute -top-0.5 right-1.5 text-xs whitespace-nowrap">
                Quota {moneyShort(quota)}
              </span>
            </div>
          </div>
          <ul className="mt-6 grid grid-cols-2 gap-x-4 gap-y-3 text-xs @2xl:grid-cols-5">
            {columns.map((c, i) => (
              <li key={c.label} style={{ order: -i }}>
                <span className="flex items-center gap-1.5">
                  <span className="size-2.5 rounded-xs" style={{ background: tone(i) }} />
                  {c.label}
                </span>
                <span className="font-display mt-1 block text-lg leading-tight tabular-nums">
                  {moneyShort(c.adds)}
                </span>
                <span className="text-muted-foreground">
                  {i < won ? `${percent(c.chance * 100)} of ${moneyShort(c.total)}` : "Signed"}
                </span>
              </li>
            ))}
          </ul>
        </Panel>
        <Panel title="Who is closing" hint="Won against own target" className="@5xl:col-span-5">
          <Leaderboard
            className="[&_li>:last-child]:w-12"
            format={moneyShort}
            items={sellers
              .map((s, was) => ({
                ...s,
                was,
                value: sum(
                  deals.filter(d => d.owner === s.name && d.stage === won).map(d => d.value),
                ),
              }))
              .sort((a, b) => b.value - a.value)
              .map((s, i) => ({
                ...s,
                moved: s.was - i,
                note: `${percent((s.value / s.target) * 100)} of ${moneyShort(s.target)}`,
              }))}
          />
        </Panel>
        <Panel
          title="Likely to close this month"
          hint="60% or better"
          flush
          className="@5xl:col-span-12"
        >
          <DataTable
            label="Deals likely to close this month"
            rows={shown.filter(d => d.stage === 2 || d.stage === 3)}
            sort={{ key: "closes" }}
            onRowClick={d => show(d.id)}
            columns={[
              { key: "id", label: "Company" },
              {
                key: "note",
                label: "Where it stands",
                hideBelow: "md",
                cell: d => (
                  <span className="flex items-center gap-2">
                    {d.note} {d.quiet && <Badge tone="warn">Quiet {d.quiet} days</Badge>}
                  </span>
                ),
              },
              { key: "contact", label: "Contact", hideBelow: "lg" },
              {
                key: "stage",
                label: "Stage",
                hideBelow: "sm",
                format: (v: number) => stages[v].label,
              },
              { key: "owner", label: "Owner", hideBelow: "md" },
              {
                key: "closes",
                label: "Expected",
                format: (v: number) => (v === today ? "Today" : `${WEEKDAYS[v % 7]} ${date(v)}`),
              },
              { key: "value", label: "Value", align: "right", format: (v: number) => money(v) },
            ]}
          />
        </Panel>
      </div>

      <Modal
        side="right"
        open={open}
        onClose={() => setOpen(false)}
        title={deal.id}
        description={`${deal.contact}, ${deal.role}`}
        footer={
          <>
            <Button
              variant="secondary"
              disabled={deal.note === "Called today"}
              onClick={() => called(deal.id)}
            >
              <PikaIcon icon={PhoneIcon} /> Log a call
            </Button>
            {deal.stage < won && (
              <Button onClick={() => move(deal.id, deal.stage + 1)}>
                Move to {stages[deal.stage + 1].label}
              </Button>
            )}
          </>
        }
      >
        <div className="font-display text-[28px] leading-none font-medium tracking-tight tabular-nums">
          {money(deal.value)}
        </div>
        <p className="text-muted-foreground mt-2">{deal.note}</p>
        <Steps
          steps={stages}
          current={deal.stage === won ? stages.length : deal.stage}
          className="my-6"
        />
        <dl className="divide-y border-y">
          {[
            ["Expected", `${WEEKDAYS[deal.closes % 7]} ${date(deal.closes)}`],
            ["Chance this month", percent(stages[deal.stage].chance * 100)],
            ["Adds to the forecast", money(deal.value * stages[deal.stage].chance)],
            ["Owner", deal.owner],
          ].map(([label, value]) => (
            <div key={label} className="flex justify-between py-2.5">
              <dt className="text-muted-foreground">{label}</dt>
              <dd className="tabular-nums">{value}</dd>
            </div>
          ))}
        </dl>
        <h3 className="mt-6 mb-3 font-medium">What happened</h3>
        <ActivityFeed
          items={stages
            .slice(0, deal.stage + 1)
            .map((s, i) => ({
              time: date(
                Math.round(
                  deal.first +
                    ((Math.min(today, deal.closes) - deal.first) * i) /
                      Math.max(1, deal.stage + (deal.stage < won ? 1 : 0)),
                ),
              ),
              title: s.event,
              status: i === won ? ("good" as const) : undefined,
            }))
            .reverse()}
        />
      </Modal>
    </DashboardShell>
  );
}
