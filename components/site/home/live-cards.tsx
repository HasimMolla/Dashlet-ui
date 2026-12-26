"use client";

import * as React from "react";
import { money, moneyShort } from "@/lib/dashlet";
import { ActivityFeed } from "@/components/dashlet/activity-feed";
import { AreaChart } from "@/components/dashlet/area-chart";
import { Badge } from "@/components/dashlet/badge";
import { BarChart } from "@/components/dashlet/bar-chart";
import { BarList } from "@/components/dashlet/bar-list";
import { DataTable } from "@/components/dashlet/data-table";
import { DonutChart } from "@/components/dashlet/donut-chart";
import { GoalCard } from "@/components/dashlet/goal-card";
import { IncidentCard } from "@/components/dashlet/incident-card";
import { Leaderboard } from "@/components/dashlet/leaderboard";
import { LiveChart } from "@/components/dashlet/live-chart";
import { MetricRail } from "@/components/dashlet/metric-rail";
import { Panel } from "@/components/dashlet/panel";
import { QuotaCard } from "@/components/dashlet/quota-card";
import { useCycle, useLive, useRunning } from "@/components/site/home/motion";
import type { ComponentName } from "@/config/catalog";

/* The parts of the library with numbers that change, for the first screen of the site. */

const news = [
  { title: "Harbor Foods signed", note: "24 months, $74,400", status: "good" },
  { title: "Invoice 20418 is booked", note: "By the invoice agent" },
  { title: "Line 2 has stopped", note: "Tool broken, hall 2", status: "critical" },
  { title: "Mint Clinic asked for a call", note: "About the offer from Monday", status: "warn" },
  { title: "Release 8.4 is live", note: "All checks passed", status: "good" },
  { title: "Theo Lind joined Sales", note: "Invited by Nora Quinn" },
] as const;
function Feed() {
  const { ref, at } = useCycle(news.length, 2400);
  return (
    <div ref={ref}>
      <Panel title="Today" hint="All teams">
        <div key={at} className="animate-rise">
          <ActivityFeed
            items={[0, 1, 2, 3].map(i => {
              const n = news[(at - i + news.length) % news.length];
              return { ...n, time: i ? `${i * 6} min` : "Now" };
            })}
          />
        </div>
      </Panel>
    </div>
  );
}

const payFrames = [
  [5820, 2410, 960, 310],
  [6240, 2180, 720, 540],
  [4980, 3120, 1140, 380],
];
function Pay() {
  const { ref, values } = useLive(payFrames, 3400);
  return (
    <div ref={ref}>
      <Panel title="How people pay">
        <DonutChart
          label="How people pay"
          caption="payments"
          data={["Phone", "Card", "Cash", "Transfer"].map((label, i) => ({
            label,
            value: values[i],
          }))}
        />
      </Panel>
    </div>
  );
}

const goalFrames = [[168], [181], [196], [214]];
function Goal() {
  const { ref, values } = useLive(goalFrames, 2600);
  return (
    <div ref={ref}>
      <GoalCard label="Contracts this quarter" value={values[0]} target={240} elapsed={0.75} />
    </div>
  );
}

const quotaFrames = [
  [31, 846_200, 412],
  [34, 871_900, 431],
  [38, 902_400, 466],
  [42, 948_100, 483],
];
function Quota() {
  const { ref, values } = useLive(quotaFrames, 3000);
  return (
    <div ref={ref}>
      <QuotaCard
        title="Team plan"
        hint="Starts again on 1 January"
        items={[
          { label: "Members", used: values[0], limit: 50 },
          { label: "Requests", used: values[1], limit: 1_000_000 },
          { label: "Storage", used: values[2], limit: 500, note: "GB" },
        ]}
      />
    </div>
  );
}

const pageFrames = [
  [4120, 2874, 2310, 1190],
  [4310, 3260, 2190, 1420],
  [3980, 3610, 2540, 1310],
];
function Pages() {
  const { ref, values } = useLive(pageFrames, 2800);
  return (
    <div ref={ref}>
      <Panel title="Most read pages" hint="Now">
        <BarList
          items={["/pricing", "/docs", "/changelog", "/careers"].map((label, i) => ({
            label,
            value: values[i],
          }))}
        />
      </Panel>
    </div>
  );
}

const months = ["Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
type Metric = "revenue" | "customers" | "seats";
const metrics: Metric[] = ["revenue", "customers", "seats"];
const railFrames = [
  [742, 768, 811, 846, 902, 955],
  [2210, 2304, 2418, 2560, 2671, 2809],
  [18400, 18950, 20100, 21800, 22300, 24600],
];
function Rail() {
  const { ref, at, pick } = useCycle(metrics.length, 4200);
  const { ref: chart, values } = useLive([railFrames[at]], 1e9);
  return (
    <div ref={ref}>
      <MetricRail
        label="Metric to plot"
        value={metrics[at]}
        onChange={m => pick(metrics.indexOf(m))}
        metrics={[
          { key: "revenue", label: "Recurring revenue", value: "$955K", delta: 5.9 },
          { key: "customers", label: "Customers", value: "2,809", delta: 5.2 },
          { key: "seats", label: "Seats", value: "24.6K", delta: 10.3 },
        ]}
      >
        <div ref={chart}>
          <AreaChart
            label={metrics[at]}
            data={months.map((month, i) => ({ month, value: values[i] }))}
            x="month"
            height={230}
            format={v => (at ? v.toLocaleString("en-US") : `$${v}K`)}
            series={[{ key: "value", label: metrics[at] }]}
          />
        </div>
      </MetricRail>
    </div>
  );
}

const states = ["Paid", "Packing", "On the way", "Delivered"] as const;
const tones = {
  Paid: "neutral",
  Packing: "warn",
  "On the way": "neutral",
  Delivered: "good",
} as const;
const orders = [
  { id: "SO-7742", customer: "Lumen Schools", value: 1940, from: 0 },
  { id: "SO-7741", customer: "Oakline Homes", value: 3180, from: 1 },
  { id: "SO-7738", customer: "Volt Garage", value: 5260, from: 2 },
  { id: "SO-7735", customer: "Garden Depot", value: 11520, from: 1 },
  { id: "SO-7731", customer: "Quarry & Sons", value: 8460, from: 2 },
];
function Orders() {
  const { ref, at } = useCycle(8, 1900);
  /* One order moves on at a time. */
  const rows = orders.map((o, i) => ({
    ...o,
    state: states[Math.min(3, o.from + Math.floor((at + 5 - i) / 5))],
  }));
  return (
    <div ref={ref}>
      <Panel title="Orders" hint="Live" flush>
        <DataTable
          label="Orders"
          rows={rows}
          columns={[
            { key: "id", label: "Order" },
            { key: "customer", label: "Customer" },
            {
              key: "state",
              label: "State",
              cell: o => <Badge tone={tones[o.state]}>{o.state}</Badge>,
            },
            { key: "value", label: "Value", align: "right", cell: o => money(o.value) },
          ]}
        />
      </Panel>
    </div>
  );
}

function Incident() {
  const { ref, at } = useCycle(60, 1000);
  return (
    <div ref={ref}>
      <IncidentCard
        code="INC-204"
        title="Card payments fail on phones"
        severity="critical"
        severityText="SEV 1"
        impact="About 300 people an hour cannot pay. Bank transfers still work."
        duration={`18:${String(at).padStart(2, "0")}`}
        responders={["Sana Malik", "Ken Ito", "Bo Chen"]}
        updates={[
          { time: "11:42", title: "Ken Ito is testing a fix", status: "warn" },
          { time: "11:24", title: "Alarm: 4 of 10 payments fail", status: "critical" },
        ]}
      />
    </div>
  );
}

const sellers = ["Nora Quinn", "Raj Patel", "Ines Duarte", "Eli Stone"];
const sellerFrames = [
  [188_000, 201_000, 164_000, 144_000],
  [216_000, 208_000, 171_000, 152_000],
  [224_000, 219_000, 231_000, 158_000],
  [248_000, 221_000, 236_000, 203_000],
];
function Sellers() {
  const { ref, values } = useLive(sellerFrames, 3000);
  const items = sellers
    .map((name, i) => ({ name, value: values[i], target: 240_000 }))
    .sort((a, b) => b.value - a.value);
  return (
    <div ref={ref}>
      <Panel title="New contracts" hint="December">
        <Leaderboard format={moneyShort} items={items} />
      </Panel>
    </div>
  );
}

/* A load that looks uneven, worked out from the step so server and browser agree. */
const load = (n: number) =>
  Math.round(46 + 18 * Math.sin(n / 5) + 9 * Math.sin(n / 1.7) + 6 * Math.sin(n * 2.3));
function Load() {
  const [ref, running] = useRunning();
  const [now, setNow] = React.useState(60);
  React.useEffect(() => {
    if (!running) return;
    const timer = setInterval(() => setNow(n => n + 1), 500);
    return () => clearInterval(timer);
  }, [running]);
  return (
    <div ref={ref}>
      <Panel title="Load" hint="checkout, 30 seconds">
        <LiveChart
          label="Load"
          format={v => `${v}%`}
          limit={80}
          height={170}
          values={Array.from({ length: 60 }, (_, i) => load(now - 59 + i))}
        />
      </Panel>
    </div>
  );
}

const visitFrames = [
  [41, 46, 44, 52, 61, 74, 58],
  [48, 39, 57, 63, 55, 81, 70],
  [36, 52, 49, 60, 72, 68, 64],
];
function Visits() {
  const { ref, values } = useLive(visitFrames, 3600);
  return (
    <div ref={ref}>
      <Panel title="Orders per day" hint="This week">
        <BarChart
          label="Orders per day"
          x="day"
          height={190}
          domain={[0, 90]}
          data={["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((day, i) => ({
            day,
            orders: values[i],
          }))}
          series={[{ key: "orders", label: "Orders" }]}
        />
      </Panel>
    </div>
  );
}

export const liveCards = {
  "activity-feed": Feed,
  "donut-chart": Pay,
  "goal-card": Goal,
  "quota-card": Quota,
  "bar-list": Pages,
  "metric-rail": Rail,
  "data-table": Orders,
  "incident-card": Incident,
  leaderboard: Sellers,
  "live-chart": Load,
  "bar-chart": Visits,
} satisfies Partial<Record<ComponentName, React.ComponentType>>;
export type LiveName = keyof typeof liveCards;
