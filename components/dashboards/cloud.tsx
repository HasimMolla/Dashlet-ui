"use client";

import * as React from "react";
import { PikaIcon } from "@pikaicons/react";
import {
  ChevronRightIcon,
  CodeIcon,
  FileIcon,
  LayerOneIcon,
  NotificationBellOnIcon,
  RocketShipIcon,
  ServerIcon,
  Settings01Icon,
  WalletIcon,
} from "@pikaicons/core-free";
import { cn } from "@/lib/utils";
import { compact, money, number, percent, sum, type Status } from "@/lib/dashlet";
import { Avatar } from "@/components/dashlet/avatar";
import { Badge } from "@/components/dashlet/badge";
import { Button } from "@/components/dashlet/button";
import { DashboardShell, type DashboardProps } from "@/components/dashlet/dashboard-shell";
import { IncidentCard } from "@/components/dashlet/incident-card";
import { Lamp } from "@/components/dashlet/lamp";
import { LineChart } from "@/components/dashlet/line-chart";
import { Panel } from "@/components/dashlet/panel";
import { Segmented } from "@/components/dashlet/segmented";
import { Sparkline } from "@/components/dashlet/sparkline";
import { UptimeStrip } from "@/components/dashlet/uptime-strip";
import { useWorkspacePages } from "@/components/dashlet/workspace-pages";

/* Service, team, requests a minute, usual latency in ms, usual errors in percent, latency limit. */
const base: [string, string, number, number, number, number][] = [
  ["checkout-api", "Payments", 4210, 180, 0.12, 400],
  ["payment-worker", "Payments", 1320, 240, 0.2, 500],
  ["storefront", "Web", 18400, 96, 0.04, 250],
  ["search", "Discovery", 7650, 64, 0.06, 150],
  ["accounts", "Identity", 2980, 72, 0.03, 200],
  ["image-resizer", "Media", 5120, 310, 0.31, 600],
  ["mail-sender", "Messaging", 640, 420, 0.18, 900],
];
/* How the last three hours differ from the usual, one value for every five minutes until 14:35. */
const CALM = [0, 1, 2, 3, 3, 2, 1, 0, -1, -2, -2, -1, 0, 1, 1, 0, -1, -2, -3, -2, -1, 0, 1, 1];
const STEPS = 36;
const times = Array.from({ length: STEPS }, (_, i) => {
  const min = 11 * 60 + 40 + i * 5;
  return `${Math.floor(min / 60)}:${String(min % 60).padStart(2, "0")}`;
});
/* The release at 14:02 made two services slow. After it is taken back they need two more readings. */
const RELEASE = 29;
const hurt: Record<string, { by: number; errors: number }> = {
  "checkout-api": { by: 4.6, errors: 38 },
  "payment-worker": { by: 1.35, errors: 5 },
};
const RISE = [0.35, 0.7, 0.92, 1, 1.03, 0.98, 1];

function readings(name: string, fixed: boolean) {
  const [, , , latency, errors] = base.find(b => b[0] === name)!;
  const at = base.findIndex(b => b[0] === name);
  const extra = (i: number, by: number) => {
    if (!hurt[name] || i < RELEASE) return 1;
    if (i < STEPS) return 1 + RISE[i - RELEASE] * by;
    return i === STEPS ? 1 + by * 0.3 : 1;
  };
  return Array.from({ length: fixed ? STEPS + 3 : STEPS }, (_, i) => {
    const drift = 1 + CALM[(i + at * 5) % CALM.length] / 40;
    return {
      time: times[i] ?? `14:${40 + (i - STEPS) * 5}`,
      latency: Math.round(latency * drift * extra(i, hurt[name]?.by ?? 0)),
      errors: Number((errors * drift * extra(i, hurt[name]?.errors ?? 0)).toFixed(2)),
    };
  });
}

/* Days in the last 90 with trouble: how many days ago, what it was, how many minutes. */
const trouble: Record<string, [ago: number, status: Status, minutes: number][]> = {
  "checkout-api": [
    [0, "critical", 33],
    [41, "warn", 12],
  ],
  "payment-worker": [
    [0, "warn", 33],
    [41, "warn", 9],
    [66, "critical", 48],
  ],
  storefront: [[23, "warn", 6]],
  search: [
    [12, "warn", 18],
    [57, "critical", 64],
  ],
  accounts: [],
  "image-resizer": [
    [8, "warn", 21],
    [30, "warn", 14],
    [74, "warn", 26],
  ],
  "mail-sender": [[19, "critical", 95]],
};
const dayLabel = (ago: number) => {
  const d = new Date(Date.UTC(2026, 11, 25 - ago));
  return `${d.getUTCDate()} ${["Sep", "Oct", "Nov", "Dec"][d.getUTCMonth() - 8]}`;
};
const history = (name: string) =>
  Array.from({ length: 90 }, (_, i) => {
    const ago = 89 - i;
    const bad = trouble[name].find(t => t[0] === ago);
    return {
      label: dayLabel(ago),
      status: bad?.[1] ?? ("good" as const),
      note: bad && `${bad[2]} min`,
    };
  });
/* Rounded down, so that only a service without trouble shows 100%. */
const uptime = (name: string) =>
  Math.floor((1 - sum(trouble[name].map(t => t[2])) / (90 * 1440)) * 10_000) / 100;

const releases = [
  { id: "4.19.0", service: "checkout-api", by: "Ken Ito", time: "14:02", note: "New tax rounding" },
  { id: "2.8.1", service: "search", by: "Lucia Vega", time: "11:26", note: "Synonyms for sizes" },
  { id: "9.3.4", service: "storefront", by: "Eli Stone", time: "10:05", note: "Smaller fonts" },
  { id: "1.14.0", service: "accounts", by: "Nora Quinn", time: "Thu", note: "Passkeys, step 2" },
  { id: "6.2.2", service: "image-resizer", by: "Raj Patel", time: "Thu", note: "Memory limit" },
];

/* Dollars from 1 to 25 December, and the budget for the whole month. */
const costs = [
  { label: "Servers", spent: 18240, budget: 22000 },
  { label: "Databases", spent: 9860, budget: 12500 },
  { label: "Traffic", spent: 7420, budget: 7000 },
  { label: "Storage", spent: 3180, budget: 4500 },
  { label: "Logs", spent: 1300, budget: 2000 },
];
const ELAPSED = 24.6 / 31;

const words: Record<Status, string> = {
  good: "Healthy",
  warn: "Slow",
  critical: "Failing",
  idle: "Recovering",
};
type View = "All" | "In trouble";

export default function Cloud(props: DashboardProps) {
  const pages = useWorkspacePages({
    name: "Ken Ito",
    email: "ken@northstall.example",
    company: "Northstall",
  });
  const [name, setName] = React.useState("checkout-api");
  const [view, setView] = React.useState<View>("All");
  const [measure, setMeasure] = React.useState<"Latency" | "Errors">("Latency");
  const [fixed, setFixed] = React.useState(false);

  const services = base.map(([id, team, requests, , , limit]) => {
    const data = readings(id, fixed);
    const last = data[data.length - 1];
    const status: Status = last.errors > 2 ? "critical" : last.latency > limit ? "warn" : "good";
    return { id, team, requests, limit, data, last, status };
  });
  const bad = services.filter(s => s.status !== "good");
  const open = services.find(s => s.id === name)!;
  const spent = sum(costs.map(c => c.spent));
  const budget = sum(costs.map(c => c.budget));
  const forecast = Math.round(spent / ELAPSED);

  return (
    <DashboardShell
      data-color="ink"
      data-font="geist"
      data-cards="line"
      layout="rail"
      navLook="line"
      mark="soft"
      brand={
        <>
          <span className="bg-foreground text-background grid size-7 shrink-0 place-items-center rounded-md">
            <PikaIcon icon={LayerOneIcon} size={16} aria-hidden />
          </span>
          <span>Northstall</span>
        </>
      }
      nav={pages.nav({ Settings: "settings" }, [
        {
          items: [
            { label: "Services", icon: <PikaIcon icon={ServerIcon} />, active: true },
            {
              label: "Incidents",
              icon: <PikaIcon icon={NotificationBellOnIcon} />,
              badge: fixed ? 0 : 1,
            },
            { label: "Releases", icon: <PikaIcon icon={RocketShipIcon} /> },
            { label: "Logs", icon: <PikaIcon icon={FileIcon} /> },
            { label: "Functions", icon: <PikaIcon icon={CodeIcon} /> },
            { label: "Cost", icon: <PikaIcon icon={WalletIcon} /> },
            { label: "Settings", icon: <PikaIcon icon={Settings01Icon} /> },
          ],
        },
      ])}
      {...pages.frame}
      title="Production"
      description={
        bad.length
          ? `${bad.length} of ${services.length} services are in trouble since the release at 14:02.`
          : `All ${services.length} services are healthy.`
      }
      actions={
        <Segmented
          label="Services to show"
          value={view}
          onChange={setView}
          options={[
            { value: "All", label: `All ${services.length}` },
            { value: "In trouble", label: `In trouble ${bad.length}` },
          ]}
        />
      }
      status={
        <>
          <span>eu-west, 3 zones</span>
          <span>Readings every 5 minutes, last one {fixed ? "14:50" : "14:35"}</span>
          <span className="@xl:ml-auto">On call: Ken Ito</span>
        </>
      }
      {...props}
    >
      <div className="grid grid-cols-[minmax(0,1fr)] gap-(--gap) @5xl:grid-cols-[21rem_minmax(0,1fr)]">
        <IncidentCard
          code="INC-318"
          title={fixed ? "Checkout works again" : "One in twenty payments fails"}
          severity={fixed ? "good" : "critical"}
          severityText={fixed ? "Watching" : "SEV 1"}
          impact={
            fixed
              ? "Errors are back to normal. The incident closes by itself at 15:20."
              : "Customers see “Try again” after they press Pay. Most get through at the second try."
          }
          duration={fixed ? "48 min" : "33 min"}
          responders={["Ken Ito", "Asha Rao", "Omar Haddad"]}
          className="flex flex-col"
          bodyClassName="flex-1"
          updates={[
            ...(fixed
              ? [
                  { time: "14:50", title: "Errors back to normal", status: "good" as const },
                  { time: "14:36", title: "checkout-api is on 4.18.2 again" },
                ]
              : []),
            {
              time: "14:21",
              title: "Asha found the cause: tax rounding calls the rate service twice",
              status: fixed ? "idle" : "warn",
            },
            { time: "14:06", title: "Alarm: errors above 2%", status: "critical" },
            { time: "14:02", title: "Release 4.19.0 of checkout-api" },
          ]}
          footer={
            <span className="flex w-full items-center justify-between gap-3 py-2">
              {fixed ? "Release 4.19.0 is blocked" : "Last good release: 4.18.2"}
              <Button
                size="sm"
                variant={fixed ? "secondary" : "primary"}
                onClick={() => setFixed(!fixed)}
              >
                {fixed ? "Undo" : "Roll back"}
              </Button>
            </span>
          }
        />

        <Panel title="Services" hint="Last 3 hours" flush>
          <table className="w-full text-[13px]">
            <caption className="sr-only">State of every service</caption>
            <thead className="text-muted-foreground border-b text-xs">
              <tr className="*:h-9 *:px-2 *:text-left *:font-medium *:first:pl-4 *:last:pr-4">
                <th scope="col">Service</th>
                <th scope="col">State</th>
                <th scope="col" className="hidden text-right! @xl:table-cell">
                  Requests
                </th>
                <th scope="col" className="text-right! @max-md:pr-4!">
                  Latency
                </th>
                <th scope="col" className="hidden @4xl:table-cell">
                  <span className="sr-only">Latency over time</span>
                </th>
                <th scope="col" className="hidden text-right! @md:table-cell">
                  Errors
                </th>
                <th scope="col" className="hidden @4xl:table-cell">
                  <span className="sr-only">Errors over time</span>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {services
                .filter(s => view === "All" || s.status !== "good")
                .map(s => (
                  <tr
                    key={s.id}
                    onClick={() => setName(s.id)}
                    className={cn(
                      "hover:bg-muted/60 cursor-pointer transition-colors *:h-12.5 *:px-2 *:first:pl-4 *:last:pr-4",
                      s.id === name && "bg-foreground/5 hover:bg-foreground/5",
                    )}
                  >
                    <th scope="row" className="text-left font-normal">
                      <button
                        type="button"
                        aria-pressed={s.id === name}
                        className="block font-medium hover:underline"
                      >
                        {s.id}
                      </button>
                      <span className="text-muted-foreground text-xs">{s.team}</span>
                    </th>
                    <td>
                      <Lamp status={s.status}>{words[s.status]}</Lamp>
                    </td>
                    <td className="font-figure hidden text-right text-xs @xl:table-cell">
                      {compact(s.requests)}/min
                    </td>
                    <td className="font-figure text-right text-xs whitespace-nowrap @max-md:pr-4!">
                      {number(s.last.latency)} ms
                    </td>
                    <td className="hidden w-24 @4xl:table-cell">
                      <Sparkline
                        values={s.data.map(d => d.latency)}
                        color={s.status === "good" ? "var(--muted-foreground)" : "var(--critical)"}
                        className="h-5 w-20"
                      />
                    </td>
                    <td className="font-figure hidden text-right text-xs @md:table-cell">
                      {percent(s.last.errors, 2)}
                    </td>
                    <td className="hidden w-24 @4xl:table-cell">
                      <Sparkline
                        values={s.data.map(d => d.errors)}
                        color={s.status === "good" ? "var(--muted-foreground)" : "var(--critical)"}
                        className="h-5 w-20"
                      />
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
          {view !== "All" && !bad.length && (
            <p className="text-muted-foreground px-4 py-6 text-[13px]">No service is in trouble.</p>
          )}
        </Panel>

        <div className="grid min-w-0 gap-(--gap) @5xl:col-span-2 @5xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
          <Panel
            title={open.id}
            hint={
              <span className="@max-2xl:hidden">
                {measure === "Latency" ? "95% of requests are faster" : "Share of requests"}
              </span>
            }
            action={
              <Segmented
                label="Measure"
                options={["Latency", "Errors"]}
                value={measure}
                onChange={setMeasure}
              />
            }
          >
            <LineChart
              label={`${measure} of ${open.id}`}
              data={open.data}
              x="time"
              series={[{ key: measure === "Latency" ? "latency" : "errors", label: measure }]}
              curve="linear"
              reference={{ value: measure === "Latency" ? open.limit : 2, label: "Limit" }}
              format={v => (measure === "Latency" ? `${number(v)} ms` : percent(v, 2))}
              axisFormat={v => (measure === "Latency" ? number(v) : percent(v, v % 1 ? 1 : 0))}
              height={258}
            />
          </Panel>
          <Panel title="Releases" hint="This week" flush>
            <ul className="divide-y text-[13px]">
              {releases.map((r, i) => (
                <li key={r.id}>
                  <button
                    type="button"
                    onClick={() => setName(r.service)}
                    className="hover:bg-muted/60 flex w-full items-center gap-3 px-4 py-2.5 text-left -outline-offset-2 transition-colors"
                  >
                    <Avatar name={r.by} size="sm" />
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center gap-2 font-medium">
                        <span className="truncate">{r.service}</span>
                        <span className="font-figure text-xs font-normal">{r.id}</span>
                        {!i && (
                          <Badge tone={fixed ? "neutral" : "critical"}>
                            {fixed ? "Rolled back" : "Suspect"}
                          </Badge>
                        )}
                      </span>
                      <span className="text-muted-foreground block truncate text-xs">
                        {r.note}, {r.by}
                      </span>
                    </span>
                    <span className="text-muted-foreground font-figure text-xs">{r.time}</span>
                    <PikaIcon icon={ChevronRightIcon} size={14} aria-hidden />
                  </button>
                </li>
              ))}
            </ul>
          </Panel>

          <Panel title="Uptime" hint="90 days, one bar a day">
            <ul className="space-y-4">
              {base.map(([id]) => (
                <li
                  key={id}
                  className="grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-1.5 text-[13px] @xl:grid-cols-[7.5rem_minmax(0,1fr)_3.75rem]"
                >
                  <span>{id}</span>
                  <UptimeStrip
                    label={id}
                    days={history(id)}
                    className="order-last col-span-2 h-6 gap-px @xl:order-none @xl:col-span-1"
                  />
                  <span className="font-figure text-right text-xs">{percent(uptime(id), 2)}</span>
                </li>
              ))}
            </ul>
          </Panel>
          <Panel
            title="Cost against budget"
            hint="1 to 25 December"
            footer={
              <span className="py-1.5">{`At this pace December ends at ${money(forecast)}, ${money(Math.abs(forecast - budget))} ${forecast > budget ? "over" : "under"} budget`}</span>
            }
          >
            <p className="flex items-baseline gap-2">
              <span className="font-display text-[28px] leading-none font-medium tracking-tight tabular-nums">
                {money(spent)}
              </span>
              <span className="text-muted-foreground text-xs">of {money(budget)}</span>
            </p>
            <ul className="mt-5 space-y-3.5 text-[13px]">
              {costs.map(c => {
                const over = c.spent > c.budget;
                return (
                  <li key={c.label}>
                    <div className="mb-1.5 flex items-center gap-2">
                      {c.label}
                      {over && <Badge tone="warn">Over budget</Badge>}
                      <span className="font-figure ml-auto text-xs">
                        {money(c.spent)}
                        <span className="text-muted-foreground"> of {money(c.budget)}</span>
                      </span>
                    </div>
                    {/* The mark shows how much of the month has passed. */}
                    <div className="bg-foreground/8 relative h-1.5 rounded-full">
                      <span
                        className={cn(
                          "absolute inset-y-0 left-0 rounded-full",
                          over ? "bg-warn" : "bg-foreground/60",
                        )}
                        style={{ width: `${Math.min(100, (c.spent / c.budget) * 100)}%` }}
                      />
                      <span
                        className="bg-foreground absolute -inset-y-1 w-0.5"
                        style={{ left: `${ELAPSED * 100}%` }}
                      />
                    </div>
                  </li>
                );
              })}
            </ul>
          </Panel>
        </div>
      </div>
    </DashboardShell>
  );
}
