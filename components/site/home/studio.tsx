"use client";

import * as React from "react";
import Link from "next/link";
import { PikaIcon } from "@pikaicons/react";
import {
  ArrowRightIcon,
  GridDashboard02Icon,
  Package01Icon,
  Settings01Icon,
  ShoppingCartIcon,
  UserIcon,
} from "@pikaicons/core-free";
import { looks, type Look } from "@/config/catalog";
import { AreaChart } from "@/components/dashlet/area-chart";
import { Avatar } from "@/components/dashlet/avatar";
import { BarList } from "@/components/dashlet/bar-list";
import { Button, buttonStyles } from "@/components/dashlet/button";
import { DashboardShell, type DashboardShellProps } from "@/components/dashlet/dashboard-shell";
import { Panel } from "@/components/dashlet/panel";
import { Segmented } from "@/components/dashlet/segmented";
import { Select } from "@/components/dashlet/select";
import { StatCard } from "@/components/dashlet/stat-card";
import { CopyButton } from "@/components/site/copy-button";
import { Picked } from "@/components/site/frame";
import { Mark } from "@/components/site/logo";
import { Scaled } from "@/components/site/window";
import { cn } from "@/lib/utils";

type Frame = Required<
  Pick<DashboardShellProps, "layout" | "side" | "navLook" | "mark" | "spacing">
>;
const start: Frame = {
  layout: "sidebar",
  side: "left",
  navLook: "card",
  mark: "key",
  spacing: "normal",
};

const rows: { key: keyof Frame; label: string; options: [value: string, label: string][] }[] = [
  {
    key: "layout",
    label: "Navigation",
    options: [
      ["sidebar", "Sidebar"],
      ["rail", "Icons"],
      ["top", "Top bar"],
    ],
  },
  {
    key: "side",
    label: "Side",
    options: [
      ["left", "Left"],
      ["right", "Right"],
    ],
  },
  {
    key: "mark",
    label: "Open page",
    options: [
      ["key", "Key"],
      ["soft", "Soft"],
      ["bar", "Bar"],
    ],
  },
  {
    key: "spacing",
    label: "Spacing",
    options: [
      ["tight", "Tight"],
      ["normal", "Normal"],
      ["roomy", "Roomy"],
    ],
  },
];
const navLooks = ["card", "line", "tint", "dark", "solid"] as const;

const nav = [
  {
    items: [
      { label: "Overview", icon: <PikaIcon icon={GridDashboard02Icon} />, active: true },
      { label: "Orders", icon: <PikaIcon icon={ShoppingCartIcon} />, badge: 12 },
      { label: "Products", icon: <PikaIcon icon={Package01Icon} /> },
      { label: "Customers", icon: <PikaIcon icon={UserIcon} /> },
    ],
  },
  { label: "Workspace", items: [{ label: "Settings", icon: <PikaIcon icon={Settings01Icon} /> }] },
];
const week = [
  ["Mon", 41, 38],
  ["Tue", 46, 40],
  ["Wed", 44, 43],
  ["Thu", 52, 41],
  ["Fri", 61, 49],
  ["Sat", 74, 62],
  ["Sun", 58, 55],
].map(
  ([day, now, before]) => ({ day, now, before }) as { day: string; now: number; before: number },
);

const cards = ["Orders", "Income", "Returns", "Orders per day", "Best sellers"] as const;

/** The playground in small: a few of its choices, on a screen that follows at once. */
export function Studio() {
  const [frame, setFrame] = React.useState(start);
  const [look, setLook] = React.useState<Look>("line");
  const [picked, setPicked] = React.useState<(typeof cards)[number]>("Orders per day");

  const changed = Object.entries(frame).filter(([k, v]) => v !== start[k as keyof Frame]);
  const attributes = [
    ...changed.map(([k, v]) => `${k}="${v}"`),
    ...(look === "line" ? [] : [`data-cards="${look}"`]),
  ];
  const code = ["<DashboardShell", ...attributes].join(" ") + ">";

  /** A card on the canvas: a click picks it, the way it does in the playground. */
  const spot = (name: (typeof cards)[number], className: string, card: React.ReactNode) => (
    <div
      onClick={() => setPicked(name)}
      className={cn("relative flex min-w-0 cursor-default flex-col *:first:flex-1", className)}
    >
      {card}
      {picked === name && (
        <Picked label={name} className="pointer-events-none absolute -inset-1 z-10 block" />
      )}
    </div>
  );

  return (
    <div className="px-4 pb-20 sm:px-10 sm:pb-28">
      <div className="bg-tray ring-foreground/8 shadow-raised grid overflow-hidden rounded-2xl p-1.5 lg:grid-cols-[17rem_minmax(0,1fr)]">
        <div className="flex flex-col gap-5 p-4 pr-5">
          {rows.map(row => (
            <div key={row.key}>
              <p className="mb-2 text-xs font-medium">{row.label}</p>
              <Segmented
                label={row.label}
                value={frame[row.key] as string}
                onChange={v => setFrame({ ...frame, [row.key]: v })}
                options={row.options.map(([value, label]) => ({ value, label }))}
                className="flex *:flex-1"
              />
            </div>
          ))}
          <div>
            <p className="mb-2 text-xs font-medium">Sidebar style</p>
            <div role="group" aria-label="Sidebar style" className="grid grid-cols-5 gap-1.5">
              {navLooks.map(l => (
                <button
                  key={l}
                  type="button"
                  title={l}
                  aria-label={l}
                  aria-pressed={frame.navLook === l}
                  onClick={() => setFrame({ ...frame, navLook: l })}
                  className="bg-card aria-pressed:outline-primary shadow-raised flex h-11 gap-0.5 overflow-hidden rounded-sm p-1 aria-pressed:outline-2"
                >
                  <span
                    className={cn(
                      "flex h-full w-3.5 flex-col gap-0.5 rounded-[3px] p-0.5",
                      l === "card" && "bg-foreground/10",
                      l === "line" && "rounded-none border-r",
                      l === "tint" && "bg-primary/18",
                      l === "dark" && "bg-neutral-900",
                      l === "solid" && "bg-primary",
                    )}
                  >
                    <span
                      className={cn(
                        "h-1 rounded-[1px]",
                        l === "dark" || l === "solid" ? "bg-white/80" : "bg-foreground/40",
                      )}
                    />
                  </span>
                  <span className="bg-foreground/6 flex-1 rounded-[3px]" />
                </button>
              ))}
            </div>
          </div>
          <Select
            label="Cards"
            size="sm"
            value={look}
            onChange={e => setLook(e.target.value as Look)}
            options={looks.map(l => ({ value: l.id, label: l.name }))}
          />
          <Link
            href="/playground"
            className={buttonStyles({ className: "mt-auto max-lg:mt-2 max-lg:self-start" })}
          >
            Open the playground <PikaIcon icon={ArrowRightIcon} />
          </Link>
        </div>
        <div className="bg-background shadow-raised min-w-0 overflow-hidden rounded-xl">
          <Scaled width={1120} className="h-[22rem] sm:h-[38rem]">
            <DashboardShell
              {...frame}
              data-cards={look}
              brand={
                <>
                  <Mark className="size-5.5" /> <span>Fern &amp; Field</span>
                </>
              }
              nav={nav}
              account={
                <span className="flex items-center gap-2 px-1 text-[13px]">
                  <Avatar name="Asha Rao" size="sm" /> <span className="truncate">Asha Rao</span>
                </span>
              }
              title="Overview"
              description="Monday 21 to Sunday 27 December"
              actions={<Button size="sm">New order</Button>}
              className="min-h-full"
            >
              <div className="grid grid-cols-6 gap-(--gap)">
                {spot(
                  "Orders",
                  "col-span-2",
                  <StatCard
                    label="Orders"
                    value="376"
                    delta={14.6}
                    trend={[41, 46, 44, 52, 61, 74, 58]}
                  />,
                )}
                {spot(
                  "Income",
                  "col-span-2",
                  <StatCard
                    label="Income"
                    value="$18,240"
                    delta={9.2}
                    trend={[21, 22, 20, 26, 29, 36, 28]}
                  />,
                )}
                {spot(
                  "Returns",
                  "col-span-2",
                  <StatCard
                    label="Returns"
                    value="2.1%"
                    delta={-0.4}
                    good="down"
                    deltaSuffix=" pts"
                    trend={[5, 4, 4, 3, 4, 3, 2]}
                    trendType="bars"
                  />,
                )}
                {spot(
                  "Orders per day",
                  "col-span-4",
                  <Panel title="Orders per day" hint="Compared with last week">
                    <AreaChart
                      label="Orders per day"
                      data={week}
                      x="day"
                      height={326}
                      series={[
                        { key: "now", label: "This week" },
                        { key: "before", label: "Last week", color: "var(--muted-foreground)" },
                      ]}
                    />
                  </Panel>,
                )}
                {spot(
                  "Best sellers",
                  "col-span-2",
                  <Panel title="Best sellers" hint="Pieces">
                    <BarList
                      items={[
                        { label: "Oak side table", value: 64 },
                        { label: "Linen cushion", value: 51 },
                        { label: "Brass reading lamp", value: 47 },
                        { label: "Stoneware bowl", value: 38 },
                        { label: "Wool throw", value: 22 },
                      ]}
                    />
                  </Panel>,
                )}
              </div>
            </DashboardShell>
          </Scaled>
          <div className="bg-muted flex items-center gap-3 border-t py-1.5 pr-2 pl-4">
            <pre
              tabIndex={0}
              className="min-w-0 flex-1 overflow-x-auto font-mono text-xs leading-7"
            >
              <code>
                <span className="text-muted-foreground">&lt;</span>
                <span className="code-tag">DashboardShell</span>
                {attributes.map(a => (
                  <React.Fragment key={a}>
                    {" "}
                    <span className="code-name">{a.split("=")[0]}</span>=
                    <span className="code-text">{a.split("=")[1]}</span>
                  </React.Fragment>
                ))}
                <span className="text-muted-foreground">&gt;</span>
              </code>
            </pre>
            <CopyButton text={code} label="Copy the code" />
          </div>
        </div>
      </div>
    </div>
  );
}
