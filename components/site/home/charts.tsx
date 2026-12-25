"use client";

import * as React from "react";
import Link from "next/link";
import { PikaIcon } from "@pikaicons/react";
import { ArrowRightIcon } from "@pikaicons/core-free";
import { titleOf, type ComponentName } from "@/config/catalog";
import { AreaChart } from "@/components/dashlet/area-chart";
import { BulletChart } from "@/components/dashlet/bullet-chart";
import { Delta } from "@/components/dashlet/delta";
import { FunnelChart } from "@/components/dashlet/funnel-chart";
import { Panel } from "@/components/dashlet/panel";
import { SankeyChart } from "@/components/dashlet/sankey-chart";
import { ScatterChart } from "@/components/dashlet/scatter-chart";
import { Segmented } from "@/components/dashlet/segmented";
import { WaterfallChart } from "@/components/dashlet/waterfall-chart";
import { cn } from "@/lib/utils";

const money = (v: number) => `${v < 0 ? "−" : ""}$${Math.abs(v).toLocaleString("en-US")}K`;

const revenue = [
  ["Jan", 212, 96, 31],
  ["Feb", 219, 101, 38],
  ["Mar", 231, 104, 42],
  ["Apr", 238, 112, 51],
  ["May", 252, 118, 57],
  ["Jun", 249, 121, 69],
  ["Jul", 263, 130, 78],
  ["Aug", 271, 134, 86],
  ["Sep", 284, 141, 97],
  ["Oct", 296, 149, 112],
  ["Nov", 309, 153, 128],
  ["Dec", 318, 162, 141],
].map(([month, team, scale, agents]) => ({ month, team, scale, agents })) as {
  month: string;
  team: number;
  scale: number;
  agents: number;
}[];

function Revenue() {
  const [span, setSpan] = React.useState<"6" | "12">("12");
  const rows = revenue.slice(-Number(span));
  const sum = (r: (typeof revenue)[number]) => r.team + r.scale + r.agents;
  const [now, then] = [sum(rows.at(-1)!), sum(rows[0])];
  return (
    <Panel
      look="tray"
      title="Recurring revenue"
      hint="By plan"
      action={
        <Segmented
          label="Months"
          value={span}
          onChange={setSpan}
          options={[
            { value: "6", label: "6 months" },
            { value: "12", label: "12 months" },
          ]}
        />
      }
    >
      <p className="mb-3 flex items-baseline gap-2.5">
        <span className="font-display text-[28px] leading-none font-medium tracking-tight tabular-nums">
          {money(now)}
        </span>
        <Delta value={Math.round((now / then - 1) * 1000) / 10} />
        <span className="text-muted-foreground text-xs">since {rows[0].month}</span>
      </p>
      <AreaChart
        label="Recurring revenue by plan"
        data={rows}
        x="month"
        stacked
        height={232}
        format={money}
        series={[
          { key: "team", label: "Team" },
          { key: "scale", label: "Scale" },
          { key: "agents", label: "Agent seats" },
        ]}
      />
    </Panel>
  );
}

const charts: [name: ComponentName, span: string, chart: React.ReactNode, use: string][] = [
  ["area-chart", "lg:col-span-7", <Revenue key="r" />, "How a total grows and what it is made of."],
  [
    "waterfall-chart",
    "lg:col-span-5",
    <Panel key="w" look="tray" title="From gross to net profit" hint="Q4">
      <WaterfallChart
        label="From gross to net profit"
        height={292}
        format={money}
        data={[
          { label: "Gross", value: 842, total: true },
          { label: "Salaries", value: -312 },
          { label: "Cloud", value: -96 },
          { label: "Tax", value: -88 },
          { label: "Grants", value: 45 },
          { label: "Net", value: 391, total: true },
        ]}
      />
    </Panel>,
    "Each step between two totals.",
  ],
  [
    "funnel-chart",
    "lg:col-span-5",
    <Panel key="f" look="tray" title="From trial to paid" hint="December">
      <FunnelChart
        label="From trial to paid"
        height={280}
        data={[
          { label: "Signed up", value: 4820 },
          { label: "Invited a colleague", value: 2650 },
          { label: "Connected data", value: 1740 },
          { label: "Paid", value: 612 },
        ]}
      />
    </Panel>,
    "Where people drop out on the way.",
  ],
  [
    "sankey-chart",
    "lg:col-span-7",
    <Panel key="s" look="tray" title="Who answers support" hint="Tickets this week">
      <SankeyChart
        label="Who answers support"
        height={280}
        nodes={[
          { id: "mail", label: "Email" },
          { id: "chat", label: "Chat" },
          { id: "phone", label: "Phone" },
          { id: "agent", label: "AI agent", color: "var(--chart-2)" },
          { id: "team", label: "Team", color: "var(--chart-3)" },
          { id: "solved", label: "Solved", color: "var(--good)" },
          { id: "open", label: "Still open", color: "var(--chart-4)" },
        ]}
        links={[
          { from: "mail", to: "agent", value: 410 },
          { from: "mail", to: "team", value: 190 },
          { from: "chat", to: "agent", value: 620 },
          { from: "chat", to: "team", value: 85 },
          { from: "phone", to: "team", value: 140 },
          { from: "agent", to: "solved", value: 846 },
          { from: "agent", to: "team", value: 184 },
          { from: "team", to: "solved", value: 511 },
          { from: "team", to: "open", value: 88 },
        ]}
      />
    </Panel>,
    "What flows from where to where, and how much of it.",
  ],
  [
    "scatter-chart",
    "lg:col-span-7",
    <Panel key="c" look="tray" title="Accounts to call first" hint="Bubble size is yearly value">
      <ScatterChart
        label="Accounts by usage and days to renewal"
        height={264}
        xLabel="Days to renewal"
        yLabel="Seats in use"
        sizeLabel="Yearly value"
        yFormat={v => `${v}%`}
        split={{ x: 60, y: 50 }}
        data={[
          { label: "Harbor Foods", x: 22, y: 38, size: 48, group: "At risk" },
          { label: "Mint Clinic", x: 41, y: 29, size: 118, group: "At risk" },
          { label: "Volt Garage", x: 34, y: 46, size: 36, group: "At risk" },
          { label: "Orbit Travel", x: 18, y: 81, size: 41, group: "Healthy" },
          { label: "Tidewater Bank", x: 52, y: 92, size: 130, group: "Healthy" },
          { label: "Oakline Homes", x: 88, y: 74, size: 64, group: "Healthy" },
          { label: "Lumen Schools", x: 104, y: 61, size: 38, group: "Healthy" },
          { label: "Kite Logistics", x: 121, y: 88, size: 74, group: "Healthy" },
          { label: "Fable Studio", x: 96, y: 34, size: 64, group: "Healthy" },
        ]}
      />
    </Panel>,
    "Two measures at once, split into what needs attention and what does not.",
  ],
  [
    "bullet-chart",
    "lg:col-span-5",
    <Panel key="b" look="tray" title="Sales against target" hint="This quarter">
      <BulletChart
        format={money}
        items={[
          { label: "North", value: 412, target: 380, max: 500 },
          { label: "Centre", value: 298, target: 340, max: 500 },
          { label: "South", value: 351, target: 330, max: 500 },
          { label: "Online", value: 476, target: 420, max: 500 },
          { label: "Partners", value: 143, target: 220, max: 500 },
        ]}
      />
    </Panel>,
    "A value, its target and how good that is, in one line each.",
  ],
];

export const Charts = () => (
  <ul className="grid gap-x-5 gap-y-10 px-4 pb-20 sm:px-10 sm:pb-28 lg:grid-cols-12">
    {charts.map(([name, span, chart, use]) => (
      <li key={name} className={cn("flex min-w-0 flex-col *:first:flex-1", span)}>
        {chart}
        <Link href={`/docs/${name}`} className="group mt-3.5 rounded-sm px-1 text-[13.5px]">
          <span className="flex items-center gap-1.5 font-medium">
            {titleOf(name)}
            <PikaIcon
              icon={ArrowRightIcon}
              size={14}
              className="text-muted-foreground transition-transform group-hover:translate-x-0.5"
              aria-hidden
            />
          </span>
          <span className="text-muted-foreground mt-0.5 block">{use}</span>
        </Link>
      </li>
    ))}
  </ul>
);
