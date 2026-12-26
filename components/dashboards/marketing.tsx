"use client";

import * as React from "react";
import { PikaIcon } from "@pikaicons/react";
import { CheckTickCircleIcon, FlagIcon } from "@pikaicons/core-free";
import { cn } from "@/lib/utils";
import { money, moneyShort, number, percent, sum } from "@/lib/dashlet";
import { Badge } from "@/components/dashlet/badge";
import { Button } from "@/components/dashlet/button";
import { DashboardShell, type DashboardProps } from "@/components/dashlet/dashboard-shell";
import { DataTable } from "@/components/dashlet/data-table";
import { FunnelChart } from "@/components/dashlet/funnel-chart";
import { Lamp } from "@/components/dashlet/lamp";
import { LineChart } from "@/components/dashlet/line-chart";
import { Panel } from "@/components/dashlet/panel";
import { Segmented } from "@/components/dashlet/segmented";
import { Sparkline } from "@/components/dashlet/sparkline";
import { TimelineChart } from "@/components/dashlet/timeline-chart";
import { useWorkspacePages } from "@/components/dashlet/workspace-pages";

/* One row per channel, 1 to 25 December: spend, sales it brought, the return we aim for,
   the return in each of the last eight weeks, then visits, product views, baskets and orders. */
// prettier-ignore
const channels = [
  { id: "Search ads", spend: 18_400, sales: 92_600, target: 4.5, weeks: [4.1, 4.3, 4.2, 4.6, 4.7, 4.6, 4.9, 5], steps: [48_200, 26_100, 4_310, 1_077] },
  { id: "Social ads", spend: 15_800, sales: 44_200, target: 3.5, weeks: [3.9, 3.7, 3.8, 3.4, 3.3, 3.1, 2.9, 2.8], steps: [71_400, 24_300, 2_480, 514] },
  { id: "Shopping ads", spend: 12_200, sales: 57_300, target: 4.5, weeks: [4.2, 4.1, 4.4, 4.3, 4.5, 4.6, 4.6, 4.7], steps: [39_800, 22_700, 2_960, 666] },
  { id: "Video", spend: 7_400, sales: 13_300, target: 2, weeks: [1.2, 1.3, 1.5, 1.4, 1.6, 1.7, 1.7, 1.8], steps: [28_600, 7_100, 690, 155] },
  { id: "Partners", spend: 6_300, sales: 24_600, target: 3.5, weeks: [3.4, 3.6, 3.5, 3.7, 3.6, 3.8, 3.9, 3.9], steps: [16_900, 8_200, 1_120, 286] },
  { id: "Email", spend: 1_900, sales: 38_400, target: 15, weeks: [16, 17.2, 16.8, 18.1, 17.9, 19, 19.6, 20.2], steps: [21_300, 13_900, 1_840, 447] },
].map(c => ({ ...c, back: c.sales / c.spend }));
const spent = sum(channels.map(c => c.spend));
const earned = sum(channels.map(c => c.sales));
const stages = ["Visits", "Saw a product", "Filled a basket", "Bought"];

/* The budget for the month, and how the spend was spread over the days so far. */
const BUDGET = 74_000;
const TODAY = 25;
const weights = [14, 15, 16, 18, 12, 11, 17, 19, 20, 22, 24, 15, 14, 22, 24, 27, 29, 31, 22, 21, 33, 36, 39, 41, 38]; // prettier-ignore
const pace = Array.from({ length: 31 }, (_, i) => ({
  day: String(i + 1),
  spent: i < TODAY ? Math.round((sum(weights.slice(0, i + 1)) / sum(weights)) * spent) : null,
  plan: Math.round((BUDGET / 31) * (i + 1)),
}));
const ends = Math.round((spent / TODAY) * 31);

/* Campaigns as days counted from Monday 14 December. */
// prettier-ignore
const campaigns = [
  { label: "Winter coats", items: [{ label: "Search and shopping", start: 0, end: 18 }] },
  { label: "Gift cards", items: [{ label: "Email, two sends", start: 5, end: 12 }] },
  { label: "Hut to hut", items: [{ label: "Film, 60 seconds", start: 2, end: 14 }, { label: "Film, 15 seconds", start: 15, end: 26 }] },
  { label: "January sale", items: [{ label: "All channels", start: 13, end: 28 }] },
  { label: "Boot repairs", items: [{ label: "Partners", start: 17, end: 25 }] },
];
const START = Date.UTC(2026, 11, 14);
const date = (d: number) =>
  new Date(START + Math.floor(d) * 864e5).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  });

/* Adverts that cannot run before someone has read them. */
// prettier-ignore
const adverts = [
  { id: "a1", text: "Up to 40% off coats that will see ten more winters.", where: "Search ads", campaign: "January sale", from: "Ken Ito", by: "today, 17:00" },
  { id: "a2", text: "Your old boots are not finished. New soles from $45.", where: "Partners", campaign: "Boot repairs", from: "Ines Duarte", by: "Mon 28 Dec" },
  { id: "a3", text: "Four huts, three nights, one rucksack.", where: "Video", campaign: "Hut to hut", from: "Omar Haddad", by: "Mon 28 Dec" },
];
/* Pages people arrive on: visits, orders, share that leaves at once. */
// prettier-ignore
const pages = [
  { id: "/coats/winter", visits: 38_400, orders: 768, leave: 31 },
  { id: "/gift-cards", visits: 21_700, orders: 521, leave: 24 },
  { id: "/stories/hut-to-hut", visits: 34_900, orders: 140, leave: 62 },
  { id: "/boots", visits: 26_300, orders: 473, leave: 35 },
  { id: "/rucksacks/30-litres", visits: 14_200, orders: 241, leave: 38 },
].map(p => ({ ...p, rate: (p.orders / p.visits) * 100 }));

const times = (v: number) => `${v.toFixed(1)}×`;
const Figure = ({ label, value, note }: { label: string; value: string; note: string }) => (
  <div>
    <dt className="text-muted-foreground text-xs">{label}</dt>
    <dd className="font-display mt-1 text-2xl leading-none font-medium tracking-tight tabular-nums">
      {value}
    </dd>
    <dd className="text-muted-foreground mt-1.5 text-xs">{note}</dd>
  </div>
);

export default function Marketing(props: DashboardProps) {
  const workspace = useWorkspacePages({
    name: "Sana Malik",
    email: "sana@alderpeak.example",
    company: "Alderpeak",
  });
  const [picked, setPicked] = React.useState("All channels");
  const [show, setShow] = React.useState<"All" | "Below target">("All");
  const [answers, setAnswers] = React.useState<Record<string, string>>({});
  const channel = channels.find(c => c.id === picked);
  const steps = stages.map((label, i) => ({
    label,
    value: channel ? channel.steps[i] : sum(channels.map(c => c.steps[i])),
  }));
  const rows = channels.filter(c => show === "All" || c.back < c.target);
  const open = adverts.filter(a => !answers[a.id]).length;

  return (
    <DashboardShell
      data-color="teal"
      data-font="geist"
      data-cards="line"
      layout="top"
      mainClassName="mx-auto w-full max-w-[1440px]"
      brand={
        <>
          <span className="bg-primary text-primary-foreground grid size-6 shrink-0 place-items-center rounded-sm">
            <PikaIcon icon={FlagIcon} size={14} aria-hidden />
          </span>
          Alderpeak
        </>
      }
      nav={workspace.nav({}, [
        {
          items: ["Overview", "Campaigns", "Adverts", "Audiences", "Reports"].map(label => ({
            label,
            icon: null,
            active: label === "Overview",
            badge: label === "Adverts" ? open : 0,
          })),
        },
      ])}
      {...workspace.frame}
      title="December so far"
      description="1 to 25 December 2026, all shops"
      {...props}
    >
      <div className="grid gap-(--gap) @3xl:grid-cols-6">
        <Panel
          title="Spend and return by channel"
          className="@3xl:col-span-6 @5xl:col-span-4"
          flush
          action={
            <Segmented
              label="Which channels"
              options={["All", "Below target"]}
              value={show}
              onChange={setShow}
            />
          }
          footer="Pick a channel to see its way from visit to customer below"
        >
          <dl className="grid grid-cols-2 gap-4 border-b px-4 pt-2 pb-4 @xl:grid-cols-4">
            <Figure
              label="Spend"
              value={money(spent)}
              note={`${percent((spent / BUDGET) * 100)} of the budget`}
            />
            <Figure label="Sales from it" value={money(earned)} note="Last click, 7 days" />
            <Figure label="Return" value={times(earned / spent)} note="Target 4.0×" />
            <Figure
              label="Cost per customer"
              value={money(spent / sum(channels.map(c => c.steps[3])), 2)}
              note={`${number(sum(channels.map(c => c.steps[3])))} customers`}
            />
          </dl>
          <DataTable
            label="Spend and return by channel"
            rows={rows}
            sort={{ key: "spend", down: true }}
            onRowClick={c => setPicked(c.id === picked ? "All channels" : c.id)}
            columns={[
              { key: "id", label: "Channel" },
              { key: "spend", label: "Spend", align: "right", format: (v: number) => money(v) },
              {
                key: "sales",
                label: "Sales",
                align: "right",
                format: (v: number) => money(v),
                hideBelow: "sm",
              },
              {
                key: "weeks",
                label: "Eight weeks",
                hideBelow: "md",
                cell: c => <Sparkline values={c.weeks} className="ml-2 h-5 w-20" />,
              },
              { key: "back", label: "Return", align: "right", format: (v: number) => times(v) },
              {
                key: "target",
                label: "Target",
                align: "right",
                format: (v: number) => times(v),
                hideBelow: "sm",
              },
              {
                key: "steps",
                label: "State",
                cell: c => (
                  <Lamp status={c.back >= c.target ? "good" : "warn"} className="text-xs">
                    {c.back >= c.target ? "On target" : "Below"}
                  </Lamp>
                ),
              },
            ]}
          />
        </Panel>

        <Panel
          title="Budget for December"
          className="@3xl:col-span-6 @5xl:col-span-2"
          bodyClassName="flex flex-col"
          footer={`${money((BUDGET - spent) / (31 - TODAY))} a day is left for the last ${31 - TODAY} days`}
        >
          <Figure
            label={`Spent of ${money(BUDGET)}`}
            value={money(spent)}
            note={`At this pace the month ends at ${money(ends)}`}
          />
          <Lamp status={ends > BUDGET ? "warn" : "good"} className="mt-3 mb-4 text-xs">
            {money(Math.abs(ends - BUDGET))} {ends > BUDGET ? "over" : "under"} budget
          </Lamp>
          <LineChart
            label="Spend against plan, day by day"
            className="mt-auto"
            data={pace}
            x="day"
            series={[
              { key: "spent", label: "Spent" },
              { key: "plan", label: "Plan", color: "var(--muted-foreground)" },
            ]}
            format={v => money(v)}
            axisFormat={moneyShort}
            height={210}
          />
        </Panel>

        <Panel
          title="From visit to customer"
          hint={picked}
          className="@3xl:col-span-6 @5xl:col-span-3"
          action={
            channel && (
              <Button size="sm" variant="ghost" onClick={() => setPicked("All channels")}>
                Show all
              </Button>
            )
          }
        >
          <div className="overflow-x-auto">
            <FunnelChart
              className="min-w-[27rem]"
              label={`From visit to customer, ${picked}`}
              data={steps}
              height={224}
            />
          </div>
        </Panel>
        <Panel
          title="Adverts to approve"
          hint={`${open} open`}
          className="@3xl:col-span-6 @5xl:col-span-3"
        >
          <ul className="-my-1 divide-y text-[13px]">
            {adverts.map(a => (
              <li
                key={a.id}
                className="flex flex-wrap items-center gap-x-4 gap-y-2 py-3 first:pt-1"
              >
                <div className="min-w-56 flex-1">
                  <p
                    className={cn(
                      "font-medium text-pretty",
                      answers[a.id] && "text-muted-foreground",
                    )}
                  >
                    {a.text}
                  </p>
                  <p className="text-muted-foreground mt-0.5 text-xs">
                    {a.where}, {a.campaign}. From {a.from}, needed {a.by}
                  </p>
                </div>
                {answers[a.id] ? (
                  <span className="flex items-center gap-1">
                    <Badge tone={answers[a.id] === "Approved" ? "good" : "warn"}>
                      {answers[a.id]}
                    </Badge>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => setAnswers({ ...answers, [a.id]: "" })}
                    >
                      Undo
                    </Button>
                  </span>
                ) : (
                  <span className="flex gap-1.5">
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => setAnswers({ ...answers, [a.id]: "Sent back" })}
                    >
                      Send back
                    </Button>
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => setAnswers({ ...answers, [a.id]: "Approved" })}
                    >
                      <PikaIcon icon={CheckTickCircleIcon} /> Approve
                    </Button>
                  </span>
                )}
              </li>
            ))}
          </ul>
        </Panel>

        <Panel
          title="Campaigns"
          hint="14 December to 11 January"
          className="@3xl:col-span-6 @5xl:col-span-4"
        >
          <div className="overflow-x-auto pb-1">
            <TimelineChart
              className="min-w-[34rem]"
              label="Campaigns from 14 December to 11 January"
              rows={campaigns.map(c => ({
                ...c,
                items: c.items.map(i =>
                  i.start > 11 ? { ...i, color: "var(--muted-foreground)" } : i,
                ),
              }))}
              domain={[0, 28]}
              now={11.6}
              marks={[0, 7, 14, 21, 28].map(at => ({ at, label: date(at) }))}
              format={date}
            />
          </div>
        </Panel>
        <Panel title="Pages people arrive on" className="@3xl:col-span-6 @5xl:col-span-2" flush>
          <DataTable
            label="Pages people arrive on"
            rows={pages}
            sort={{ key: "visits", down: true }}
            columns={[
              {
                key: "id",
                label: "Page",
                cell: p => <span className="block max-w-40 truncate">{p.id}</span>,
              },
              { key: "visits", label: "Visits", align: "right", format: (v: number) => number(v) },
              { key: "rate", label: "Buy", align: "right", format: (v: number) => percent(v, 1) },
            ]}
          />
        </Panel>
      </div>
    </DashboardShell>
  );
}
