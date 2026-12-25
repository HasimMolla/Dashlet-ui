"use client";

import * as React from "react";
import { PikaIcon } from "@pikaicons/react";
import {
  CalendarIcon,
  PauseCircleIcon,
  PhotoImageIcon,
  Piechart01Icon,
  PlayCircleIcon,
  PlusIcon,
  SendPlaneHorizontalIcon,
  SpeakerOnIcon,
  WalletIcon,
} from "@pikaicons/core-free";
import { cn } from "@/lib/utils";
import { MONTHS, noise } from "@/lib/demo";
import { clamp, compact, money, moneyShort, number, percent, sum } from "@/lib/dashlet";
import { AreaChart } from "@/components/dashlet/area-chart";
import { Avatar } from "@/components/dashlet/avatar";
import { BarChart } from "@/components/dashlet/bar-chart";
import { BlockChart } from "@/components/dashlet/block-chart";
import { Button } from "@/components/dashlet/button";
import { DashboardShell, type DashboardProps } from "@/components/dashlet/dashboard-shell";
import { FunnelChart } from "@/components/dashlet/funnel-chart";
import { Panel } from "@/components/dashlet/panel";
import { Slider } from "@/components/dashlet/slider";
import { StatCard } from "@/components/dashlet/stat-card";
import { TimelineChart } from "@/components/dashlet/timeline-chart";

/* Spend and sales per channel feed every tile here. */
const channels = [
  { label: "Search", spend: 42_000, sales: 189_000 },
  { label: "Social", spend: 36_500, sales: 109_500 },
  { label: "Video", spend: 21_000, sales: 96_600 },
  { label: "Apps", spend: 12_800, sales: 21_800 },
  { label: "Email", spend: 6_200, sales: 74_400 },
];
const spend = sum(channels.map(c => c.spend));
const back = sum(channels.map(c => c.sales)) / spend;
const market = 2.96;
const random = noise(19);
const year = MONTHS.map((month, i) => ({
  month,
  back: i === 11 ? back : 2.1 + i * 0.17 + random() * 0.4,
}));

/* Each extra dollar finds fewer new people, so the curve flattens. */
const leads = (budget: number) => Math.round(5_963 * (1 - Math.exp(-budget / 160_000)));
const steps = Array.from({ length: 21 }, (_, i) => {
  const budget = 40_000 + i * 10_000;
  return { budget, label: moneyShort(budget), leads: leads(budget) };
});

/* Days count from 1 December, so 32 is 1 January. */
const today = 25.7;
const date = (day: number) => (day > 31 ? `${day - 31} Jan` : `${day} Dec`);
const campaigns: Record<string, [string, number, number][]> = {
  Search: [
    ["Winter lights", 1, 28],
    ["New year reset", 33, 43],
  ],
  Social: [
    ["Studio sale", 2, 16],
    ["Student week", 19, 29],
    ["Slow January", 35, 43],
  ],
  Video: [
    ["Slow mornings", 8, 30],
    ["Studio tour", 36, 41],
  ],
  Apps: [
    ["Gift guide", 1, 14],
    ["Moss launch", 15, 31],
  ],
  Email: [
    ["Gift guide", 4, 17],
    ["Last orders", 21, 31],
    ["New year reset", 33, 38],
  ],
};

/* This month's ads, best first, drawn on sheets of 160 by 200. */
const ads: {
  name: string;
  channel: string;
  clicks: number;
  seen: number;
  ground: string;
  ink?: string;
  words: [string, number, number?][];
  art: React.ReactNode;
}[] = [
  {
    name: "Last orders",
    channel: "Email",
    clicks: 8.9,
    seen: 64_000,
    ground: "var(--chart-2)",
    words: [
      ["Last", 162],
      ["orders", 186],
    ],
    art: (
      <>
        <circle cx="80" cy="74" r="54" className="fill-white" />
        <path
          d="M80 74V36M80 74l25 14"
          className="stroke-chart-2 stroke-[9]"
          strokeLinecap="round"
        />
      </>
    ),
  },
  {
    name: "Winter lights",
    channel: "Search",
    clicks: 6.2,
    seen: 412_000,
    ground: "var(--chart-5)",
    words: [
      ["Winter", 162],
      ["lights", 186],
    ],
    art: (
      <>
        <path d="M30 80h100l44 120H-14z" className="fill-white/15" />
        <path d="M80 0v36" className="stroke-white stroke-3" />
        <circle cx="80" cy="82" r="13" className="fill-white" />
        <path d="M30 82a50 50 0 0 1 100 0z" className="fill-chart-3" />
      </>
    ),
  },
  {
    name: "Slow mornings",
    channel: "Video",
    clicks: 5.1,
    seen: 238_000,
    ground: "var(--chart-3)",
    ink: "black",
    words: [
      ["Slow", 162],
      ["mornings", 186],
    ],
    art: (
      <>
        <circle cx="80" cy="74" r="54" className="fill-chart-1" />
        <path d="M0 78h160v5H0zM0 92h160v8H0zM0 108h160v11H0z" className="fill-chart-3" />
      </>
    ),
  },
  {
    name: "Student week",
    channel: "Social",
    clicks: 3.8,
    seen: 530_000,
    ground: "var(--soft)",
    ink: "var(--chart-1)",
    words: [
      ["20%", 66, 62],
      ["off", 114, 62],
      ["Student week", 186, 20],
    ],
    art: <path d="M12 160h136" className="stroke-chart-1 stroke-3" />,
  },
  {
    name: "Moss launch",
    channel: "Apps",
    clicks: 2.4,
    seen: 610_000,
    ground: "var(--chart-4)",
    words: [["Moss", 186, 52]],
    art: [40, 72, 104, 136].map(r => (
      <circle key={r} cx="160" cy="0" r={r} className="fill-none stroke-white/30 stroke-[13]" />
    )),
  },
  {
    name: "Gift guide",
    channel: "Apps",
    clicks: 1.2,
    seen: 180_000,
    ground: "var(--chart-1)",
    words: [
      ["Gift", 162],
      ["guide", 186],
    ],
    art: (
      <>
        <path d="M0 62h160v26H0zM92 0h26v200H92z" className="fill-white" />
        <path
          d="M105 75c-34-6-52-24-44-38s34 4 44 38zM105 75c34-6 52-24 44-38s-34 4-44 38z"
          className="fill-chart-5"
        />
        <circle cx="105" cy="75" r="10" className="fill-chart-3" />
      </>
    ),
  },
];
const clicks = sum(ads.map(a => (a.seen * a.clicks) / 100));
const daily = (channel: string) => channels.find(c => c.label === channel)!.spend / 31;

export default function Marketing(props: DashboardProps) {
  const [budget, setBudget] = React.useState(120_000);
  const [paused, setPaused] = React.useState(["Gift guide"]);
  const live = ads.filter(a => !paused.includes(a.name));
  const extra = leads(budget) - leads(budget - 10_000);

  return (
    <DashboardShell
      data-color="rose"
      data-font="bricolage"
      style={{ "--radius": "20px" } as React.CSSProperties}
      layout="top"
      brand={
        <>
          <PikaIcon icon={SpeakerOnIcon} className="text-primary-text size-5" /> Loudly
        </>
      }
      nav={[
        {
          items: [
            { label: "Results", icon: <PikaIcon icon={Piechart01Icon} />, active: true },
            { label: "Campaigns", icon: <PikaIcon icon={SendPlaneHorizontalIcon} /> },
            { label: "Calendar", icon: <PikaIcon icon={CalendarIcon} /> },
            { label: "Ads", icon: <PikaIcon icon={PhotoImageIcon} /> },
            { label: "Budget", icon: <PikaIcon icon={WalletIcon} /> },
          ],
        },
      ]}
      account={<Avatar name="Ines Duarte" size="sm" shape="circle" />}
      title={<span className="text-[34px] font-bold">December results</span>}
      description="Five channels, ten campaigns"
      actions={
        <Button>
          <PikaIcon icon={PlusIcon} /> New campaign
        </Button>
      }
      {...props}
    >
      <div className="grid gap-3.5 @2xl:grid-cols-6 @5xl:grid-cols-12 [&_[data-panel]]:[--panel-round:30px]">
        <Panel
          look="solid"
          title="Back for every dollar"
          className="@2xl:col-span-6 @5xl:col-span-5 @5xl:row-span-2"
          bodyClassName="flex flex-col justify-between gap-4 [--background:var(--primary)] [--card:var(--primary)]"
        >
          <div>
            <div className="font-display text-[clamp(6rem,31cqw,11.5rem)] leading-[0.85] font-bold tracking-[-0.035em]">
              {money(back, 2)}
            </div>
            <p className="mt-4 text-[15px]">
              Sales for each dollar of ads, {money(back - market, 2)} above the market
            </p>
          </div>
          <AreaChart
            label="Back for every dollar by month"
            data={year}
            x="month"
            series={[{ key: "back", label: "Back per dollar" }]}
            format={v => money(v, 2)}
            reference={{ value: market, label: "Market" }}
            axis={false}
            grid={false}
            height={210}
          />
        </Panel>
        <Panel
          look="tint"
          title="Spend by channel"
          hint={money(spend)}
          className="@2xl:col-span-4 @2xl:row-span-2"
        >
          <BlockChart
            label="Spend by channel"
            columns={channels.map(c => c.label)}
            rows={[{ label: "Spend", values: channels.map(c => c.spend) }]}
            format={v => `${money(v / 1000)}K`}
          />
        </Panel>
        <StatCard
          className="@2xl:col-span-2 @5xl:col-span-3"
          label="New leads"
          value={number(leads(spend))}
          size="lg"
          delta={11.2}
          compare="vs November"
          trend={[4, 5, 5, 7, 6, 8, 9, 11]}
          trendType="area"
        />
        <StatCard
          look="tint"
          className="@2xl:col-span-2 @5xl:col-span-3"
          label="Cost per lead"
          value={money(spend / leads(spend), 2)}
          size="lg"
          delta={-3.6}
          good="down"
          compare="vs November"
          trend={[9, 9, 8, 9, 7, 6, 6, 5]}
          trendType="area"
          bodyClassName="[&>div>div]:px-5"
        />
        <Panel
          title="What a dollar brings back"
          hint="One coin is $1"
          className="@2xl:col-span-6 @5xl:col-span-5"
        >
          <ul className="grid gap-2 text-[13px] [--coin:16px] @md:[--coin:32px]">
            {channels
              .map(c => ({ label: c.label, value: c.sales / c.spend }))
              .sort((a, b) => b.value - a.value)
              .map(c => (
                <li key={c.label} className="flex items-center gap-3">
                  <span className="w-12">{c.label}</span>
                  <span
                    className="h-(--coin) bg-[radial-gradient(closest-side,color-mix(in_oklab,var(--chart-1),var(--card)_25%)_60%,var(--chart-1)_64%_88%,transparent_92%)] bg-size-[var(--coin)_var(--coin)]"
                    style={{ width: `calc(var(--coin) * ${c.value})` }}
                  />
                  <span className="font-figure ml-auto tabular-nums">{money(c.value, 2)}</span>
                </li>
              ))}
          </ul>
        </Panel>
        <Panel
          look="tint"
          title="From click to lead"
          hint={`One click in ${Math.round(clicks / leads(spend))}`}
          className="@2xl:col-span-6 @5xl:col-span-7"
        >
          <FunnelChart
            label="From click to lead"
            height={190}
            data={[
              { label: "Clicks", value: clicks },
              { label: "Page reads", value: 41_600 },
              { label: "Forms", value: 12_300 },
              { label: "Leads", value: leads(spend) },
            ]}
            format={v => (v > 9_999 ? compact(v) : number(v))}
          />
        </Panel>
      </div>

      <section aria-label="Ads" className="my-10">
        <header className="mb-4 flex flex-wrap items-baseline gap-x-3">
          <h3 className="font-display text-2xl font-bold tracking-tight">Ads on show</h3>
          <p className="text-muted-foreground text-[13px]">
            {live.length} running, {money(sum(live.map(a => daily(a.channel))))} a day
          </p>
        </header>
        <ul className="grid grid-cols-2 gap-x-3.5 gap-y-6 @2xl:grid-cols-3 @5xl:grid-cols-6">
          {ads.map(a => {
            const off = paused.includes(a.name);
            return (
              <li key={a.name}>
                <svg
                  viewBox="0 0 160 200"
                  className={cn(
                    "font-display block w-full rounded-[30px] font-bold tracking-[-0.045em] transition duration-300",
                    off ? "opacity-45 grayscale" : "hover:-translate-y-1 hover:-rotate-1",
                  )}
                  style={{ background: a.ground }}
                  aria-hidden
                >
                  {a.art}
                  {a.words.map(([word, y, size = 25]) => (
                    <text key={word} x={12} y={y} fontSize={size} fill={a.ink ?? "white"}>
                      {word}
                    </text>
                  ))}
                </svg>
                <div className="mt-3 flex items-start justify-between gap-2">
                  <div className="min-w-0 text-[13px]">
                    <div className="font-display text-[22px] leading-none font-bold tracking-tight">
                      {percent(a.clicks, 1)}
                    </div>
                    <div className="mt-1.5 truncate font-medium">{a.name}</div>
                    <div className="text-muted-foreground truncate text-xs">
                      {a.channel}, {off ? "paused" : `${compact(a.seen)} views`}
                    </div>
                  </div>
                  <Button
                    variant="secondary"
                    size="icon-sm"
                    className="rounded-full"
                    aria-label={`${off ? "Resume" : "Pause"} ${a.name}`}
                    onClick={() =>
                      setPaused(list => (off ? list.filter(n => n !== a.name) : [...list, a.name]))
                    }
                  >
                    <PikaIcon icon={off ? PlayCircleIcon : PauseCircleIcon} />
                  </Button>
                </div>
              </li>
            );
          })}
        </ul>
      </section>

      <div className="grid gap-3.5 [&_[data-panel]]:[--panel-round:30px]">
        <Panel
          title="Campaign calendar"
          hint="1 December to 12 January"
          bodyClassName="overflow-x-auto"
        >
          <TimelineChart
            label="Campaign calendar"
            className="min-w-160"
            domain={[1, 43]}
            now={today}
            marks={[1, 8, 15, 22, 29, 36, 43].map(at => ({ at, label: date(at) }))}
            format={date}
            rows={Object.entries(campaigns).map(([label, runs], lane) => ({
              label,
              items: runs.map(([name, start, end]) => ({
                label: name,
                start,
                end,
                color: `var(--chart-${lane + 1})`,
                done: clamp((today - start) / (end - start), 0, 1),
              })),
            }))}
          />
        </Panel>
        <Panel look="tint" title="Plan January">
          <div className="grid gap-x-12 gap-y-8 @4xl:grid-cols-[minmax(0,1fr)_minmax(0,1.7fr)]">
            <div>
              <Slider
                label="Budget"
                min={40_000}
                max={240_000}
                step={10_000}
                value={budget}
                valueText={money(budget)}
                onChange={e => setBudget(e.currentTarget.valueAsNumber)}
              />
              <dl className="mt-7 grid grid-cols-2 gap-6">
                {[
                  ["Expected leads", number(leads(budget))],
                  ["Cost per lead", money(budget / leads(budget), 2)],
                ].map(([label, value]) => (
                  <div key={label}>
                    <dt className="text-muted-foreground text-[13px]">{label}</dt>
                    <dd className="font-display mt-1 text-[40px] leading-none font-bold tracking-tight tabular-nums">
                      {value}
                    </dd>
                  </div>
                ))}
              </dl>
              <p className="text-muted-foreground mt-5 text-[13px]">
                The last $10,000 brings in {extra} leads at {money(10_000 / extra, 2)} each.
              </p>
            </div>
            <BarChart
              label="Expected leads by budget"
              data={steps}
              x="label"
              series={[{ key: "leads", label: "Expected leads" }]}
              highlight={row => row.budget <= budget}
              reference={{ value: leads(spend), label: "December" }}
              height={210}
            />
          </div>
        </Panel>
      </div>
    </DashboardShell>
  );
}
