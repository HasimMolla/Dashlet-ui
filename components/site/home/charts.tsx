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
import { useLive } from "@/components/site/home/motion";
import { cn } from "@/lib/utils";

const money = (v: number) => `${v < 0 ? "−" : ""}$${Math.abs(v).toLocaleString("en-US")}K`;

/* Every chart steps through a few real slices of the same question: a region, a quarter,
   a month. The slice that is shown stands next to the title. */
const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const team = [212, 219, 231, 238, 252, 249, 263, 271, 284, 296, 309, 318];
const scaled = [96, 101, 104, 112, 118, 121, 130, 134, 141, 149, 153, 162];
const agents = [31, 38, 42, 51, 57, 69, 78, 86, 97, 112, 128, 141];
const regions = ["All regions", "Europe", "Americas"];
const revenueFrames = [
  [...team, ...scaled, ...agents],
  [
    ...team.map(v => Math.round(v * 0.52)),
    ...scaled.map(v => Math.round(v * 0.61)),
    ...agents.map(v => Math.round(v * 0.38)),
  ],
  [
    ...team.map(v => Math.round(v * 0.33)),
    ...scaled.map(v => Math.round(v * 0.24)),
    ...agents.map(v => Math.round(v * 0.49)),
  ],
];

const Slice = ({ children }: { children: string }) => (
  <span key={children} className="animate-rise inline-block">
    {children}
  </span>
);

function Revenue() {
  const [span, setSpan] = React.useState<"6" | "12">("12");
  const { ref, values, at } = useLive(revenueFrames, 4200);
  const rows = months
    .map((month, i) => ({
      month,
      team: values[i],
      scale: values[12 + i],
      agents: values[24 + i],
    }))
    .slice(-Number(span));
  const sum = (r: (typeof rows)[number]) => r.team + r.scale + r.agents;
  const [now, then] = [sum(rows.at(-1)!), sum(rows[0])];
  return (
    <div ref={ref} className="grid">
      <Panel
        look="tray"
        title="Recurring revenue"
        hint={<Slice>{regions[at]}</Slice>}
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
          domain={[0, 700]}
          format={money}
          series={[
            { key: "team", label: "Team" },
            { key: "scale", label: "Scale" },
            { key: "agents", label: "Agent seats" },
          ]}
        />
      </Panel>
    </div>
  );
}

const quarters = ["Q4", "Q3", "Q2"];
const profitFrames = [
  [842, -312, -96, -88, 45],
  [768, -301, -118, -71, 0],
  [691, -288, -84, -64, 62],
];
function Profit() {
  const { ref, values: v, at } = useLive(profitFrames, 3800);
  return (
    <div ref={ref} className="grid">
      <Panel look="tray" title="From gross to net profit" hint={<Slice>{quarters[at]}</Slice>}>
        <WaterfallChart
          label="From gross to net profit"
          height={292}
          format={money}
          data={[
            { label: "Gross", value: v[0], total: true },
            { label: "Salaries", value: v[1] },
            { label: "Cloud", value: v[2] },
            { label: "Tax", value: v[3] },
            { label: "Grants", value: v[4] },
            { label: "Net", value: v[0] + v[1] + v[2] + v[3] + v[4], total: true },
          ]}
        />
      </Panel>
    </div>
  );
}

const lastMonths = ["December", "November", "October"];
const trialFrames = [
  [4820, 2650, 1740, 612],
  [4310, 2980, 2210, 954],
  [3960, 1870, 1120, 388],
];
function Trials() {
  const { ref, values, at } = useLive(trialFrames, 3400);
  return (
    <div ref={ref} className="grid">
      <Panel look="tray" title="From trial to paid" hint={<Slice>{lastMonths[at]}</Slice>}>
        <FunnelChart
          label="From trial to paid"
          height={280}
          data={["Signed up", "Invited a colleague", "Connected data", "Paid"].map((label, i) => ({
            label,
            value: values[i],
          }))}
        />
      </Panel>
    </div>
  );
}

const weeks = ["This week", "Last week", "Two weeks ago"];
/* Email and chat to the agent, to the team, phone to the team, then what the agent and
   the team solved. The rest follows, so what comes in always goes out. */
const supportFrames = [
  [410, 190, 620, 85, 140, 846, 511],
  [360, 260, 480, 170, 190, 610, 720],
  [280, 340, 350, 260, 230, 420, 900],
];
function Support() {
  const { ref, values: v, at } = useLive(supportFrames, 4600);
  const handed = v[0] + v[2] - v[5];
  return (
    <div ref={ref} className="grid">
      <Panel look="tray" title="Who answers support" hint={<Slice>{weeks[at]}</Slice>}>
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
            { from: "mail", to: "agent", value: v[0] },
            { from: "mail", to: "team", value: v[1] },
            { from: "chat", to: "agent", value: v[2] },
            { from: "chat", to: "team", value: v[3] },
            { from: "phone", to: "team", value: v[4] },
            { from: "agent", to: "solved", value: v[5] },
            { from: "agent", to: "team", value: handed },
            { from: "team", to: "solved", value: v[6] },
            { from: "team", to: "open", value: v[1] + v[3] + v[4] + handed - v[6] },
          ]}
        />
      </Panel>
    </div>
  );
}

const accounts = [
  ["Harbor Foods", 48],
  ["Mint Clinic", 118],
  ["Volt Garage", 36],
  ["Orbit Travel", 41],
  ["Tidewater Bank", 130],
  ["Oakline Homes", 64],
  ["Lumen Schools", 38],
  ["Kite Logistics", 74],
  ["Fable Studio", 64],
] as const;
const days = [22, 41, 34, 18, 52, 88, 104, 121, 96];
const accountFrames = [
  [...days, 38, 29, 46, 81, 92, 74, 61, 88, 34],
  [...days.map(d => d + 14), 52, 34, 61, 78, 84, 70, 44, 82, 47],
  [...days.map(d => d + 28), 66, 58, 57, 62, 88, 81, 39, 74, 63],
];
function Accounts() {
  const { ref, values, at } = useLive(accountFrames, 4000);
  return (
    <div ref={ref} className="grid">
      <Panel look="tray" title="Accounts to call first" hint={<Slice>{weeks[at]}</Slice>}>
        <ScatterChart
          label="Accounts by usage and days to renewal"
          height={264}
          xLabel="Days to renewal"
          yLabel="Seats in use"
          sizeLabel="Yearly value"
          yFormat={v => `${v}%`}
          split={{ x: 60, y: 50 }}
          data={accounts.map(([label, size], i) => ({
            label,
            size,
            x: values[i],
            y: values[9 + i],
            group: values[i] < 60 && values[9 + i] < 50 ? "At risk" : "Healthy",
          }))}
        />
      </Panel>
    </div>
  );
}

const targets = [
  ["North", 380],
  ["Centre", 340],
  ["South", 330],
  ["Online", 420],
  ["Partners", 220],
] as const;
const salesFrames = [
  [412, 298, 351, 476, 143],
  [371, 352, 308, 431, 236],
  [336, 317, 294, 389, 201],
];
function Sales() {
  const { ref, values, at } = useLive(salesFrames, 3600);
  return (
    <div ref={ref} className="grid">
      <Panel look="tray" title="Sales against target" hint={<Slice>{quarters[at]}</Slice>}>
        <BulletChart
          format={money}
          items={targets.map(([label, target], i) => ({
            label,
            target,
            value: values[i],
            max: 500,
          }))}
        />
      </Panel>
    </div>
  );
}

const charts: [name: ComponentName, span: string, chart: React.ReactNode, use: string][] = [
  ["area-chart", "lg:col-span-7", <Revenue key="r" />, "How a total grows and what it is made of."],
  ["waterfall-chart", "lg:col-span-5", <Profit key="w" />, "Each step between two totals."],
  ["funnel-chart", "lg:col-span-5", <Trials key="f" />, "Where people drop out on the way."],
  [
    "sankey-chart",
    "lg:col-span-7",
    <Support key="s" />,
    "What flows from where to where, and how much of it.",
  ],
  [
    "scatter-chart",
    "lg:col-span-7",
    <Accounts key="c" />,
    "Two measures at once, split into what needs attention and what does not.",
  ],
  [
    "bullet-chart",
    "lg:col-span-5",
    <Sales key="b" />,
    "A value, its target and how good that is, in one line each.",
  ],
];

export const Charts = () => (
  <ul className="grid gap-x-5 gap-y-10 px-4 pb-20 sm:px-10 sm:pb-28 lg:grid-cols-12">
    {charts.map(([name, span, chart, use]) => (
      <li key={name} className={cn("come flex min-w-0 flex-col *:first:flex-1", span)}>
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
