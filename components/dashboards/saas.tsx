"use client";

import * as React from "react";
import { PikaIcon } from "@pikaicons/react";
import {
  CreditCardIcon,
  FileIcon,
  GridDashboardCircleIcon,
  LayerThreeIcon,
  QuestionMarkCircleIcon,
  Settings01Icon,
  SunIcon,
  UserIcon,
} from "@pikaicons/core-free";
import { MONTHS, change } from "@/lib/demo";
import { money, moneyShort, number, percent, sum } from "@/lib/dashlet";
import { cn } from "@/lib/utils";
import { AreaChart } from "@/components/dashlet/area-chart";
import { Avatar } from "@/components/dashlet/avatar";
import { BreakdownCard } from "@/components/dashlet/breakdown-card";
import { Button } from "@/components/dashlet/button";
import { CohortTable } from "@/components/dashlet/cohort-table";
import { DashboardShell, type DashboardProps } from "@/components/dashlet/dashboard-shell";
import { MetricRail } from "@/components/dashlet/metric-rail";
import { Panel } from "@/components/dashlet/panel";
import { Segmented } from "@/components/dashlet/segmented";
import { StatCard } from "@/components/dashlet/stat-card";
import { WaterfallChart } from "@/components/dashlet/waterfall-chart";
import { useWorkspacePages } from "@/components/dashlet/workspace-pages";

/* What happened to recurring revenue each month, in thousands of dollars. Most figures below come from it. */
const moves = [
  { won: 31, grown: 9, cut: -4, lost: -11 },
  { won: 29, grown: 12, cut: -5, lost: -10 },
  { won: 36, grown: 11, cut: -3, lost: -12 },
  { won: 41, grown: 14, cut: -6, lost: -9 },
  { won: 38, grown: 16, cut: -4, lost: -13 },
  { won: 44, grown: 15, cut: -7, lost: -11 },
  { won: 47, grown: 19, cut: -5, lost: -14 },
  { won: 43, grown: 21, cut: -6, lost: -12 },
  { won: 52, grown: 20, cut: -4, lost: -15 },
  { won: 58, grown: 24, cut: -8, lost: -13 },
  { won: 55, grown: 27, cut: -6, lost: -16 },
  { won: 63, grown: 31, cut: -5, lost: -14 },
];
const net = moves.map(m => (m.won + m.grown + m.cut + m.lost) * 1000);
const netBefore = [9, 11, 12, 9, 14, 11, 14, 12, 15, 14, 15, 17].map(v => v * 1000);
const climb = (from: number, steps: number[]) =>
  steps.map((_, i) => from + sum(steps.slice(0, i + 1)));
const mrrBefore = climb(259_000, netBefore);
const opening = mrrBefore[11];
const mrr = climb(opening, net);
const customers = mrr.map((v, i) => Math.round(v / (296 + i * 4)));
const churn = moves.map((m, i) => (-m.lost * 1e5) / (mrr[i - 1] ?? opening));

const metrics = {
  mrr: { label: "Recurring revenue", now: mrr, before: mrrBefore, format: moneyShort },
  net: { label: "Net new revenue", now: net, before: netBefore, format: moneyShort },
  customers: {
    label: "Customers",
    now: customers,
    before: mrrBefore.map((v, i) => Math.round(v / (284 + i))),
    format: number,
  },
  churn: {
    label: "Lost to cancellations",
    now: churn,
    before: [3.4, 3.2, 3.3, 3, 3.1, 2.9, 3, 2.8, 2.9, 2.7, 2.8, 2.7],
    format: (v: number) => percent(v, 1),
  },
};
type Metric = keyof typeof metrics;

const ranges = { "3 months": 3, "6 months": 6, "12 months": 12 };
const small = [
  {
    label: "Trials started",
    value: "412",
    delta: 9.2,
    trend: [240, 252, 246, 268, 281, 276, 304, 318, 331, 352, 377, 412],
  },
  {
    label: "Trial to paid",
    value: "31.4%",
    delta: 2.1,
    deltaSuffix: " pts",
    trend: [24, 25.1, 24.6, 26, 25.8, 27.2, 27, 28.4, 28.1, 29.6, 29.3, 31.4],
  },
  {
    label: "Failed payments",
    value: "$8,240",
    delta: -12.4,
    good: "down" as const,
    trend: [14.2, 13.1, 13.8, 12.2, 12.9, 11.4, 11.8, 10.2, 10.6, 9.8, 9.4, 8.2],
  },
];
/* One hue in three strengths, as in the cohorts. */
const shade = (strength: number) => `color-mix(in oklab, var(--chart-1) ${strength}%, var(--card))`;
const plans = [
  { label: "Scale", value: mrr[11] * 0.46, delta: 12.4, color: shade(100) },
  { label: "Team", value: mrr[11] * 0.34, delta: 7.9, color: shade(60) },
  { label: "Starter", value: mrr[11] * 0.2, delta: -1.6, color: shade(28) },
];
const cohorts = ["May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"].map((label, i) => ({
  label,
  size: 118 + i * 14,
  kept: [100, 88 + i * 0.6, 81 + i * 0.8, 77 + i, 74 + i, 72 + i, 70.5 + i, 69].slice(0, 8 - i),
}));
const changes = [
  { who: "Harbor Foods", what: "Team to Scale", when: "2 hours ago", amount: 1240 },
  { who: "Fable Studio", what: "Cancelled, too expensive", when: "5 hours ago", amount: -96 },
  { who: "Koyo Robotics", what: "40 more seats", when: "Yesterday", amount: 960 },
  { who: "Orbit Travel", what: "Cancelled, missing a feature", when: "Wednesday", amount: -240 },
  { who: "Mint Clinic", what: "12 more seats", when: "Wednesday", amount: 288 },
  { who: "North Dairy", what: "Cancelled, closed the shop", when: "Tuesday", amount: -48 },
];

export default function Saas(props: DashboardProps) {
  const pages = useWorkspacePages({
    name: "Asha Rao",
    email: "asha@sprout.example",
    company: "Sprout",
  });
  const [range, setRange] = React.useState<keyof typeof ranges>("12 months");
  const [metric, setMetric] = React.useState<Metric>("mrr");
  const [filter, setFilter] = React.useState("All");
  const months = ranges[range];
  const start = 12 - months;
  const { now, before, format } = metrics[metric];
  const moved = (key: keyof (typeof moves)[number]) =>
    sum(moves.slice(start).map(m => m[key])) * 1000;

  return (
    <DashboardShell
      data-color="blue"
      data-font="funnel"
      data-cards="line"
      mainClassName="@5xl:p-8"
      brand={
        <>
          <span className="bg-primary text-primary-foreground grid size-6 shrink-0 place-items-center rounded-sm">
            <PikaIcon icon={LayerThreeIcon} size={14} aria-hidden />
          </span>
          Sprout
        </>
      }
      nav={pages.nav({ Support: "support", Settings: "settings" }, [
        {
          items: [
            { label: "Revenue", icon: <PikaIcon icon={GridDashboardCircleIcon} />, active: true },
            { label: "Customers", icon: <PikaIcon icon={UserIcon} /> },
            { label: "Invoices", icon: <PikaIcon icon={FileIcon} />, badge: 3 },
            { label: "Plans", icon: <PikaIcon icon={SunIcon} /> },
            { label: "Payments", icon: <PikaIcon icon={CreditCardIcon} /> },
          ],
        },
        {
          label: "Workspace",
          items: [
            { label: "Support", icon: <PikaIcon icon={QuestionMarkCircleIcon} /> },
            { label: "Settings", icon: <PikaIcon icon={Settings01Icon} /> },
          ],
        },
      ])}
      {...pages.frame}
      title="Revenue"
      description="December 2026, compared with November"
      actions={
        <>
          <Segmented
            label="Range"
            options={Object.keys(ranges) as (keyof typeof ranges)[]}
            value={range}
            onChange={setRange}
          />
          <Button size="sm" variant="secondary">
            Share
          </Button>
        </>
      }
      {...props}
    >
      <div className="grid gap-6 @2xl:grid-cols-3">
        <MetricRail
          label="Metrics"
          className="@2xl:col-span-3"
          value={metric}
          onChange={setMetric}
          metrics={[
            {
              key: "mrr",
              label: metrics.mrr.label,
              value: money(mrr[11]),
              delta: change(mrr[10], mrr[11]),
            },
            {
              key: "net",
              label: metrics.net.label,
              value: money(net[11]),
              delta: change(net[10], net[11]),
            },
            {
              key: "customers",
              label: metrics.customers.label,
              value: number(customers[11]),
              delta: change(customers[10], customers[11]),
            },
            {
              key: "churn",
              label: metrics.churn.label,
              value: percent(churn[11], 1),
              delta: churn[11] - churn[10],
              good: "down",
              deltaSuffix: " pts",
            },
          ]}
        >
          <AreaChart
            label={metrics[metric].label}
            height={300}
            data={MONTHS.map((month, i) => ({ month, now: now[i], before: before[i] })).slice(
              start,
            )}
            x="month"
            series={[
              { key: "now", label: "2026" },
              {
                key: "before",
                label: "2025",
                color: "color-mix(in oklab, var(--muted-foreground) 55%, var(--card))",
              },
            ]}
            format={v => format(v)}
          />
        </MetricRail>

        <Panel
          title="What moved recurring revenue"
          hint={`Last ${range}`}
          className="@2xl:col-span-3 @5xl:col-span-2"
          style={{ "--chart-2": shade(28) } as React.CSSProperties}
          footer={`Upgrades brought in ${(moved("grown") / -moved("lost")).toFixed(1)} times what cancellations took away`}
        >
          <WaterfallChart
            label={`Recurring revenue over the last ${range}`}
            height={236}
            format={moneyShort}
            data={[
              {
                label: start ? MONTHS[start - 1] : "Dec 2025",
                value: mrr[start - 1] ?? opening,
                total: true,
              },
              { label: "New", value: moved("won") },
              { label: "Upgrades", value: moved("grown") },
              { label: "Downgrades", value: moved("cut") },
              { label: "Cancelled", value: moved("lost") },
              { label: "Dec", value: mrr[11], total: true },
            ]}
          />
        </Panel>
        <BreakdownCard
          title="Plans"
          hint="December"
          items={plans}
          format={moneyShort}
          footer="Scale customers stay 3 times as long as Starter ones"
          className="@2xl:col-span-3 @5xl:col-span-1 [&_li]:py-3.5"
        />

        {small.map(({ trend, ...card }) => (
          <StatCard key={card.label} {...card} trend={trend.slice(start)} trendType="area" />
        ))}

        <Panel
          title="Latest changes"
          look="bare"
          className="@2xl:col-span-3 @5xl:col-span-1"
          action={
            <Segmented
              label="Kind of change"
              options={["All", "Upgrades", "Cancelled"]}
              value={filter}
              onChange={setFilter}
            />
          }
        >
          <ul className="divide-y text-[13px]">
            {changes
              .filter(c => filter === "All" || c.amount > 0 === (filter === "Upgrades"))
              .map(c => (
                <li key={c.who} className="flex items-center gap-3 py-2.5 first:pt-0">
                  <Avatar name={c.who} size="sm" />
                  <div className="min-w-0 flex-1">
                    <div className="truncate font-medium">{c.who}</div>
                    <div className="text-muted-foreground truncate text-xs">{c.what}</div>
                  </div>
                  <div className="text-right">
                    <div className={cn("font-figure", c.amount > 0 && "text-good-text")}>
                      {c.amount > 0 && "+"}
                      {money(c.amount)}
                    </div>
                    <div className="text-muted-foreground text-xs">{c.when}</div>
                  </div>
                </li>
              ))}
          </ul>
        </Panel>
        <Panel
          title="Who stays"
          hint="Percent of customers still paying after each month"
          look="bare"
          className="@2xl:col-span-3 @5xl:col-span-2"
        >
          <CohortTable label="Customers still paying, by starting month" cohorts={cohorts} />
        </Panel>
      </div>
    </DashboardShell>
  );
}
