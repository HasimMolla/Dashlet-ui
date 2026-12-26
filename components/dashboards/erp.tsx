"use client";

import * as React from "react";
import { PikaIcon } from "@pikaicons/react";
import {
  CalendarCheckIcon,
  ChevronRightIcon,
  Package01Icon,
  Settings01Icon,
  ShoppingCartIcon,
  TagIcon,
  LayerThreeIcon,
  WalletIcon,
} from "@pikaicons/core-free";
import { money, moneyShort, number, sum } from "@/lib/dashlet";
import { Badge } from "@/components/dashlet/badge";
import { BarChart } from "@/components/dashlet/bar-chart";
import { BulletChart } from "@/components/dashlet/bullet-chart";
import { Button } from "@/components/dashlet/button";
import { DashboardShell, type DashboardProps } from "@/components/dashlet/dashboard-shell";
import { DataTable } from "@/components/dashlet/data-table";
import { Lamp } from "@/components/dashlet/lamp";
import { Panel } from "@/components/dashlet/panel";
import { TimelineChart, type TimelineChartProps } from "@/components/dashlet/timeline-chart";
import { useWorkspacePages } from "@/components/dashlet/workspace-pages";

/* What waits for a yes or no. `pays` is the week of the cash chart in which the bill falls due. */
interface Decision {
  id: string;
  module: "Buying" | "Sales";
  kind: string;
  who: string;
  what: string;
  amount: number;
  pays?: number;
  why: string;
  facts: [string, string][];
  /* Button and what it leads to. The first one is recommended. */
  answers: [string, string][];
}
const waiting: Decision[] = [
  {
    id: "PO-4402",
    module: "Buying",
    kind: "Late delivery",
    who: "Veld Rubber",
    what: "900 barrow wheels, 5 days late",
    amount: 6_300,
    why: "Line 2 needs the wheels on Tuesday. 240 are in stock, enough for one day.",
    facts: [
      ["Promised", "23 December"],
      ["New date", "28 December, in the evening"],
      ["Holds up", "Job 771, 900 wheelbarrows"],
      ["Second supplier", "Orsa Wheels, 2 days, $1,080 more"],
    ],
    answers: [
      ["Accept 28 December", "New date confirmed, job 771 starts on Tuesday"],
      ["Order at Orsa Wheels", "Order cancelled, 900 wheels ordered at Orsa Wheels"],
    ],
  },
  {
    id: "SO-7718",
    module: "Sales",
    kind: "Late delivery",
    who: "Garden Depot",
    what: "Asks for a new date for 320 spades",
    amount: 11_520,
    why: "200 spades are packed. The other 120 come off line 1 on Monday.",
    facts: [
      ["Promised", "22 December"],
      ["Ready now", "200 of 320"],
      ["Penalty", "2% a week, $230"],
      ["Orders this year", "14, two of them late"],
    ],
    answers: [
      ["Send 200 now", "200 spades leave today, 120 on 29 December"],
      ["Send all on 29 December", "Garden Depot told: everything on 29 December"],
    ],
  },
  {
    id: "PO-4471",
    module: "Buying",
    kind: "Purchase order",
    who: "Hartung Steel",
    what: "1,200 spade heads",
    amount: 18_600,
    pays: 4,
    why: "Above the limit of $10,000 that Raj Patel may approve alone.",
    facts: [
      ["Price", "$15.50 each, $15.05 last time"],
      ["Arrives", "8 January"],
      ["Stock lasts until", "14 January"],
      ["Asked by", "Raj Patel, today 08:20"],
    ],
    answers: [
      ["Approve order", "Order sent to Hartung Steel"],
      ["Decline", "Sent back to Raj Patel"],
    ],
  },
  {
    id: "PO-4473",
    module: "Buying",
    kind: "Purchase order",
    who: "Nilsson Wood",
    what: "4,000 ash handles",
    amount: 12_800,
    pays: 5,
    why: "Above the limit of $10,000 that Raj Patel may approve alone.",
    facts: [
      ["Price", "$3.20 each, as last time"],
      ["Arrives", "15 January"],
      ["Stock lasts until", "29 January"],
      ["Asked by", "Raj Patel, yesterday"],
    ],
    answers: [
      ["Approve order", "Order sent to Nilsson Wood"],
      ["Decline", "Sent back to Raj Patel"],
    ],
  },
  {
    id: "PO-4475",
    module: "Buying",
    kind: "Purchase order",
    who: "Papelaria Sul",
    what: "5,000 printed boxes",
    amount: 2_150,
    pays: 2,
    why: "First order with this supplier. The bank details were checked by phone.",
    facts: [
      ["Price", "$0.43 each, $0.51 at Marlow"],
      ["Arrives", "6 January"],
      ["Paid", "14 days after delivery"],
      ["Asked by", "Sana Malik, yesterday"],
    ],
    answers: [
      ["Approve order", "Order sent to Papelaria Sul"],
      ["Decline", "Sent back to Sana Malik"],
    ],
  },
];

/* Open orders by stage. How many of them are late comes from the list below. */
const flow = [
  { label: "Confirmed", count: 34, value: 128_400 },
  { label: "Goods reserved", count: 21, value: 86_900 },
  { label: "Picking", count: 12, value: 41_300 },
  { label: "Packed", count: 9, value: 38_700 },
  { label: "On the way", count: 27, value: 94_200 },
];
const late = (
  [
    ["SO-7718", "Garden Depot", 3, 3, 11_520, "120 spades missing"],
    ["SO-7731", "Quarry & Sons", 1, 4, 8_460, "Barrow wheels late"],
    ["SO-7735", "Oakline Homes", 1, 2, 3_180, "Barrow wheels late"],
    ["SO-7742", "Lumen Schools", 2, 1, 1_940, "Aisle 4 closed on Thursday"],
    ["SO-7709", "Pinecrest Hotels", 4, 2, 5_260, "Truck stands in Basel"],
    ["SO-7744", "Volt Garage", 4, 1, 2_310, "Nobody at the door"],
    ["SO-7750", "North Dairy", 0, 1, 1_720, "Credit check open"],
  ] as [string, string, number, number, number, string][]
).map(([id, customer, stage, days, value, reason]) => ({
  id,
  customer,
  stage,
  days,
  value,
  reason,
}));

/* Below the minimum. `again` is the usual order. */
const low = [
  { label: "Barrow wheels", value: 240, target: 900, again: 900 },
  { label: "Rake heads", value: 310, target: 800, again: 1_000 },
  { label: "Hose clips", value: 1_450, target: 2_500, again: 5_000 },
  { label: "Work gloves, L", value: 420, target: 600, again: 800 },
  { label: "Paint, green", value: 88, target: 100, again: 120 },
];

/* Days from today: 0 is this morning, 1 is Saturday. The weekend is free. */
const plan: TimelineChartProps["rows"] = [
  {
    label: "Line 1",
    items: [
      { label: "Spades", start: 0, end: 1, done: 0.4 },
      { label: "120 spades", start: 3, end: 4 },
      { label: "Rakes", start: 4, end: 7 },
    ],
  },
  {
    label: "Line 2",
    items: [
      { label: "Hose reels", start: 0, end: 1, done: 0.55 },
      { label: "Barrows, wheels late", start: 4, end: 7, color: "var(--warn)" },
    ],
  },
  {
    label: "Paint shop",
    items: [
      { label: "Barrow trays", start: 0, end: 1, done: 0.3 },
      { label: "Barrow trays", start: 3, end: 5 },
    ],
  },
  {
    label: "Welding",
    items: [
      { label: "Frames", start: 0, end: 1, done: 0.35 },
      { label: "Barrow frames", start: 3, end: 5 },
    ],
  },
  { label: "Packing", items: [{ label: "Gift sets", start: 3, end: 6 }] },
  { label: "Dispatch", items: [{ label: "Two trucks to Basel", start: 4, end: 6 }] },
];
const days = ["Fri 25", "Sat", "Sun", "Mon 28", "Tue 29", "Wed 30", "Thu 31"];

/* Planned money in and out per week. Approved orders are added on top. */
const balance = 214_000;
const cash = [
  [46, 38],
  [31, 52],
  [58, 44],
  [62, 71],
  [55, 40],
  [49, 47],
  [66, 58],
  [71, 45],
].map(([come, go], i) => ({ week: `W${i ? i : 53}`, come: come * 1000, go: go * 1000 }));

export default function Erp(props: DashboardProps) {
  const pages = useWorkspacePages({
    name: "Nora Quinn",
    email: "nora@kestrel.example",
    company: "Kestrel Tools",
    detail: "Operations",
  });
  const [answers, setAnswers] = React.useState<Record<string, number>>({});
  const [picked, setPicked] = React.useState(waiting[0].id);
  const [stage, setStage] = React.useState<number>();
  const [ordered, setOrdered] = React.useState<string[]>([]);

  const left = waiting.filter(d => !(d.id in answers));
  const open = waiting.find(d => d.id === picked)!;
  const answer = open.id in answers ? open.answers[answers[open.id]] : undefined;
  const approved = waiting.filter(d => d.pays !== undefined && answers[d.id] === 0);
  const weeks = cash.map((w, i) => ({
    ...w,
    go: w.go + sum(approved.filter(d => d.pays === i).map(d => d.amount)),
  }));
  const end = balance + sum(weeks.map(w => w.come - w.go));
  /* Line 2 can go ahead as soon as someone has answered for the wheels. */
  const wheels = "PO-4402" in answers;
  const waits = (module: string) => left.filter(d => d.module === module).length;

  const decide = (choice: number) => {
    setAnswers({ ...answers, [open.id]: choice });
    const next = left.find(d => d.id !== open.id);
    if (next) setPicked(next.id);
  };
  const undo = () =>
    setAnswers(Object.fromEntries(Object.entries(answers).filter(([id]) => id !== open.id)));

  return (
    <DashboardShell
      data-color="teal"
      data-font="instrument"
      data-cards="cell"
      layout="top"
      brand={
        <>
          <span className="bg-primary text-primary-foreground grid size-6 place-items-center rounded-sm">
            <PikaIcon icon={Package01Icon} size={14} aria-hidden />
          </span>
          Kestrel Tools
        </>
      }
      nav={pages.nav({}, [
        {
          items: [
            { label: "Today", icon: <PikaIcon icon={CalendarCheckIcon} />, active: true },
            { label: "Sales", icon: <PikaIcon icon={TagIcon} />, badge: waits("Sales") },
            {
              label: "Buying",
              icon: <PikaIcon icon={ShoppingCartIcon} />,
              badge: waits("Buying"),
            },
            {
              label: "Stock",
              icon: <PikaIcon icon={LayerThreeIcon} />,
              badge: low.length - ordered.length,
            },
            { label: "Production", icon: <PikaIcon icon={Settings01Icon} /> },
            { label: "Finance", icon: <PikaIcon icon={WalletIcon} /> },
          ],
        },
      ])}
      {...pages.frame}
      title="Friday 25 December"
      description={
        left.length
          ? `${left.length} decisions wait for you, ${money(sum(left.map(d => d.amount)))} in all`
          : "Every decision is made"
      }
      status={
        <>
          <Lamp status="good">Books and stock agree</Lamp>
          <span>Loaded today at 09:40</span>
          <span className="@xl:ml-auto">Warehouse Leeds, amounts in US dollars</span>
        </>
      }
      {...props}
    >
      <div className="grid gap-px @3xl:grid-cols-6 @5xl:grid-cols-12">
        <Panel
          flush
          title="Decisions"
          hint={`${left.length} open, ${waiting.length - left.length} made`}
          className="@3xl:col-span-6 @5xl:col-span-8"
          bodyClassName="grid text-[13px] @2xl:grid-cols-[19rem_minmax(0,1fr)]"
        >
          <ul className="border-b @2xl:border-r @2xl:border-b-0">
            {waiting.map(d => (
              <li key={d.id} className="border-b last:border-0">
                <button
                  type="button"
                  aria-current={d.id === picked || undefined}
                  onClick={() => setPicked(d.id)}
                  className="hover:bg-muted aria-[current]:bg-soft grid w-full grid-cols-[1fr_auto] gap-x-3 px-3 py-2.5 text-left -outline-offset-2"
                >
                  <span className="truncate font-medium">{d.who}</span>
                  <span className="font-figure text-right">{money(d.amount)}</span>
                  <span className="text-muted-foreground truncate text-xs leading-5">{d.what}</span>
                  <Lamp
                    status={d.id in answers ? "good" : d.pays === undefined ? "warn" : "idle"}
                    className="justify-end text-xs"
                  >
                    {d.id in answers ? "Done" : d.pays === undefined ? "Late" : "Approve"}
                  </Lamp>
                </button>
              </li>
            ))}
          </ul>
          <div className="flex flex-col p-4" aria-live="polite">
            <p className="text-muted-foreground text-xs">
              {open.kind} {open.id}
            </p>
            <h4 className="mt-1 text-lg leading-snug font-medium tracking-tight">
              {open.who}: {open.what}
            </h4>
            <p className="mt-1 text-pretty">{open.why}</p>
            <dl className="mt-3 mb-4 divide-y border-y">
              {open.facts.map(([label, value]) => (
                <div key={label} className="flex justify-between gap-4 py-2">
                  <dt className="text-muted-foreground">{label}</dt>
                  <dd className="text-right">{value}</dd>
                </div>
              ))}
            </dl>
            <div className="mt-auto flex min-h-9 flex-wrap items-center gap-2">
              {answer ? (
                <>
                  <Lamp status="good">{answer[1]}</Lamp>
                  <Button size="sm" variant="ghost" className="ml-auto" onClick={undo}>
                    Undo
                  </Button>
                </>
              ) : (
                open.answers.map(([label], i) => (
                  <Button
                    key={label}
                    variant={i ? "secondary" : "primary"}
                    onClick={() => decide(i)}
                  >
                    {label}
                  </Button>
                ))
              )}
            </div>
          </div>
        </Panel>

        <Panel title="Cash" hint="Next 8 weeks" className="@3xl:col-span-6 @5xl:col-span-4">
          <p className="font-display text-2xl font-medium tracking-tight tabular-nums">
            {money(end)}
          </p>
          <p className="text-muted-foreground mb-4 text-xs text-pretty">
            in the bank after week 7, from {money(balance)} today
            {approved.length > 0 &&
              `, with ${money(sum(approved.map(d => d.amount)))} approved just now`}
          </p>
          <BarChart
            label="Money in and out per week"
            data={weeks}
            x="week"
            series={[
              { key: "come", label: "In" },
              {
                key: "go",
                label: "Out",
                color: "color-mix(in oklab, var(--muted-foreground) 45%, var(--card))",
              },
            ]}
            format={v => money(v)}
            axisFormat={moneyShort}
            height={210}
          />
        </Panel>

        <Panel
          flush
          title="Open orders"
          hint={`${sum(flow.map(f => f.count))} orders, ${money(sum(flow.map(f => f.value)))}`}
          className="@3xl:col-span-6 @5xl:col-span-12"
          action={
            stage !== undefined && (
              <Button size="sm" variant="ghost" onClick={() => setStage(undefined)}>
                Show every stage
              </Button>
            )
          }
        >
          <div className="grid border-b text-[13px] @2xl:grid-cols-5">
            {flow.map((f, i) => {
              const n = late.filter(o => o.stage === i).length;
              return (
                <button
                  key={f.label}
                  type="button"
                  aria-pressed={stage === i}
                  onClick={() => setStage(stage === i ? undefined : i)}
                  className="hover:bg-muted aria-pressed:bg-soft relative grid grid-cols-[1fr_auto] items-center gap-x-3 border-b px-3 py-2.5 text-left -outline-offset-2 last:border-0 @2xl:block @2xl:border-r @2xl:border-b-0 @2xl:py-3"
                >
                  <span className="flex items-center justify-between font-medium">
                    {f.label}
                    {i < 4 && (
                      <PikaIcon
                        icon={ChevronRightIcon}
                        size={14}
                        className="text-muted-foreground @max-2xl:hidden"
                        aria-hidden
                      />
                    )}
                  </span>
                  <span className="font-display text-xl leading-tight font-medium tracking-tight tabular-nums @max-2xl:text-right @2xl:mt-1 @2xl:block @2xl:text-2xl">
                    {f.count}
                  </span>
                  <span className="text-muted-foreground font-figure text-xs">
                    {money(f.value)}
                  </span>
                  <Lamp
                    status={n ? "warn" : "good"}
                    className="justify-end text-xs @2xl:mt-1.5 @2xl:flex @2xl:justify-start"
                  >
                    {n ? `${n} late` : "On time"}
                  </Lamp>
                </button>
              );
            })}
          </div>
          <DataTable
            label="Late orders"
            rows={late.filter(o => stage === undefined || o.stage === stage)}
            sort={{ key: "days", down: true }}
            columns={[
              { key: "id", label: "Late order" },
              { key: "customer", label: "Customer" },
              {
                key: "stage",
                label: "Stage",
                hideBelow: "md",
                format: (v: number) => flow[v].label,
              },
              { key: "reason", label: "Reason", hideBelow: "sm" },
              {
                key: "value",
                label: "Value",
                align: "right",
                hideBelow: "sm",
                format: (v: number) => money(v),
              },
              {
                key: "days",
                label: "Late",
                align: "right",
                format: (v: number) => `${v} ${v === 1 ? "day" : "days"}`,
              },
            ]}
          />
        </Panel>

        <Panel
          title="Under the minimum"
          hint="In stock / minimum"
          className="@3xl:col-span-6 @5xl:col-span-5"
        >
          <ul className="space-y-3">
            {low.map(item => (
              <li key={item.label} className="flex items-end gap-3">
                <BulletChart className="min-w-0 flex-1" items={[item]} format={v => number(v)} />
                <Button
                  size="sm"
                  variant="secondary"
                  className="w-28 -translate-y-px"
                  disabled={ordered.includes(item.label)}
                  onClick={() => setOrdered([...ordered, item.label])}
                >
                  {ordered.includes(item.label) ? "Ordered" : `Order ${number(item.again)}`}
                </Button>
              </li>
            ))}
          </ul>
        </Panel>
        <Panel
          title="Production"
          hint="7 days"
          className="@3xl:col-span-6 @5xl:col-span-7"
          action={
            <Badge tone={wheels ? "good" : "warn"}>
              {wheels ? "Line 2 can start" : "Line 2 waits"}
            </Badge>
          }
          bodyClassName="overflow-x-auto"
        >
          <TimelineChart
            className="min-w-[34rem]"
            label="Production plan from 25 to 31 December"
            domain={[0, 7]}
            now={0.4}
            marks={days.map((label, at) => ({ label, at }))}
            rows={plan.map(row => ({
              ...row,
              items: row.items.map(i =>
                i.color && wheels ? { ...i, label: "Barrows", color: undefined } : i,
              ),
            }))}
            format={v => days[Math.min(6, Math.floor(v))]}
          />
        </Panel>
      </div>
    </DashboardShell>
  );
}
