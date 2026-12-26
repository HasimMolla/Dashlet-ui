"use client";

import * as React from "react";
import { PikaIcon } from "@pikaicons/react";
import {
  CheckTickCircleIcon,
  GraphBarLineIcon,
  Package01Icon,
  PurseBagIcon,
  RefreshIcon,
  Settings01Icon,
  ShoppingCartIcon,
  TagIcon,
  UserIcon,
} from "@pikaicons/core-free";
import { cn } from "@/lib/utils";
import { change } from "@/lib/demo";
import { money, moneyShort, number, percent, sum } from "@/lib/dashlet";
import { Badge } from "@/components/dashlet/badge";
import { BarList } from "@/components/dashlet/bar-list";
import { Button } from "@/components/dashlet/button";
import { Checkbox } from "@/components/dashlet/checkbox";
import { CompareCard } from "@/components/dashlet/compare-card";
import { DashboardShell, type DashboardProps } from "@/components/dashlet/dashboard-shell";
import { DataTable } from "@/components/dashlet/data-table";
import { Delta } from "@/components/dashlet/delta";
import { Lamp } from "@/components/dashlet/lamp";
import { LineChart } from "@/components/dashlet/line-chart";
import { Panel } from "@/components/dashlet/panel";
import { Progress } from "@/components/dashlet/progress";
import { Segmented } from "@/components/dashlet/segmented";
import { Sparkline } from "@/components/dashlet/sparkline";
import { useWorkspacePages } from "@/components/dashlet/workspace-pages";

/* What is on the shelf: price, place, sold in the last seven days, stock left, days until a delivery can arrive. */
// prettier-ignore
const products = [
  { id: "KT-104", name: "Cast iron pan, 26 cm", price: 64, bin: "A2", days: [6, 5, 8, 7, 9, 12, 14], left: 23, lead: 4 },
  { id: "KT-233", name: "Linen tea towel, set of 3", price: 24, bin: "C1", days: [9, 8, 11, 7, 10, 13, 12], left: 148, lead: 3 },
  { id: "KT-087", name: "Chef's knife, 20 cm", price: 89, bin: "A4", days: [4, 6, 5, 7, 8, 9, 10], left: 9, lead: 6 },
  { id: "KT-310", name: "Stoneware bowl, sand", price: 18, bin: "B3", days: [7, 6, 5, 8, 6, 7, 9], left: 31, lead: 5 },
  { id: "KT-156", name: "Pepper mill, walnut", price: 42, bin: "B1", days: [3, 5, 4, 6, 5, 7, 6], left: 52, lead: 4 },
  { id: "KT-412", name: "Bread tin, 1 kg", price: 21, bin: "A6", days: [5, 4, 6, 3, 5, 4, 5], left: 14, lead: 2 },
  { id: "KT-275", name: "Coffee dripper, white", price: 28, bin: "C4", days: [2, 4, 3, 5, 4, 5, 6], left: 77, lead: 3 },
].map(p => ({ ...p, sold: sum(p.days), lasts: Math.floor((p.left / sum(p.days)) * 7) }));

/* Each order: number, customer, how it leaves, latest time, minutes until then, lines as [product, pieces]. */
type Order = {
  id: string;
  who: string;
  way: string;
  due: string;
  left: number;
  note?: string;
  lines: number[][];
};
// prettier-ignore
const orders: Order[] = [
  { id: "10482", who: "Lena Fox", way: "Courier", due: "14:30", left: 18, lines: [[0, 1], [1, 2]] },
  { id: "10485", who: "Tomás Rivera", way: "Collect", due: "15:00", left: 48, note: "Gift wrap, no price on the slip", lines: [[2, 1]] },
  { id: "10479", who: "Ingrid Solberg", way: "Courier", due: "16:00", left: 108, lines: [[3, 6], [4, 1], [1, 1]] },
  { id: "10488", who: "Kwame Mensah", way: "Courier", due: "16:00", left: 108, lines: [[5, 2], [6, 1]] },
  { id: "10490", who: "Priya Nair", way: "Collect", due: "17:30", left: 198, lines: [[0, 1], [2, 1], [4, 1]] },
  { id: "10491", who: "Hannah Weiss", way: "Courier", due: "18:00", left: 228, note: "Leave with the porter", lines: [[3, 4]] },
  { id: "10493", who: "Daniel Park", way: "Courier", due: "18:00", left: 228, lines: [[6, 2], [1, 1]] },
];
const PACKED = 31;

/* Takings per hour: shop and web today until 14:00, then shop and web last Friday. */
// prettier-ignore
const hours: [string, number | null, number | null, number, number][] = [
  ["09", 420, 290, 390, 230], ["10", 760, 530, 690, 450], ["11", 980, 740, 940, 640],
  ["12", 1310, 1100, 1220, 840], ["13", 1290, 1090, 1310, 930], ["14", null, null, 1080, 810],
  ["15", null, null, 1120, 860], ["16", null, null, 1340, 970], ["17", null, null, 1590, 1090],
  ["18", null, null, 1210, 1030], ["19", null, null, 580, 740],
];
const views = ["All", "Shop", "Web"] as const;
const takings = (view: (typeof views)[number]) =>
  hours.map(([hour, shop, web, shopThen, webThen]) => {
    const pick = (a: number, b: number) => (view === "Shop" ? a : view === "Web" ? b : a + b);
    return {
      hour,
      today: shop === null || web === null ? null : pick(shop, web),
      before: pick(shopThen, webThen),
    };
  });

/* Parcels that came back this week, by the reason on the slip. */
const returns = [
  { label: "Not as expected", value: 6 },
  { label: "Arrived damaged", value: 4 },
  { label: "Wrong item sent", value: 2 },
  { label: "Changed their mind", value: 2 },
];
const pieces = (lines: number[][]) => sum(lines.map(l => l[1]));
const wait = (min: number) =>
  min < 60 ? `${min} min` : `${Math.floor(min / 60)} h ${min % 60} min`;

const days = (n: number) => `${n} ${n === 1 ? "day" : "days"}`;
const page = (label: string, icon: typeof TagIcon, badge = 0) => ({
  label,
  badge,
  icon: <PikaIcon icon={icon} />,
  active: label === "Today",
});

export default function Retail(props: DashboardProps) {
  const pages = useWorkspacePages({
    name: "Nora Quinn",
    email: "nora@tindle.example",
    company: "Tindle Kitchen",
    detail: "Shop floor, Bristol",
  });
  const [way, setWay] = React.useState<"All" | "Courier" | "Collect">("All");
  const [packed, setPacked] = React.useState<string[]>([]);
  const [id, setId] = React.useState(orders[0].id);
  const [ticked, setTicked] = React.useState<string[]>([]);
  const [view, setView] = React.useState<(typeof views)[number]>("All");
  const [ordered, setOrdered] = React.useState<string[]>([]);

  const waiting = orders.filter(o => !packed.includes(o.id));
  const shown = waiting.filter(o => way === "All" || o.way === way);
  const open = shown.find(o => o.id === id) ?? shown[0];
  const key = (line: number) => `${open.id}/${line}`;
  const picked = open ? open.lines.filter(([p]) => ticked.includes(key(p))).length : 0;
  const toggle = (k: string) =>
    setTicked(ticked.includes(k) ? ticked.filter(t => t !== k) : [...ticked, k]);

  const chart = takings(view);
  const soFar = chart.filter(h => h.today !== null);
  const now = sum(soFar.map(h => h.today!));
  const then = sum(soFar.map(h => h.before));
  const [shop, web] = [1, 2].map(i => sum(hours.map(h => Number(h[i] ?? 0))));
  const low = products.filter(p => p.lasts < 7).sort((a, b) => a.lasts - b.lasts);

  return (
    <DashboardShell
      data-color="orange"
      data-font="onest"
      data-cards="tray"
      navLook="line"
      mark="soft"
      brand={
        <>
          <span className="bg-primary text-primary-foreground grid size-6 shrink-0 place-items-center rounded-sm">
            <PikaIcon icon={PurseBagIcon} size={14} aria-hidden />
          </span>
          Tindle Kitchen
        </>
      }
      nav={pages.nav({ Settings: "settings" }, [
        {
          label: "Shop",
          items: [
            page("Today", GraphBarLineIcon),
            page("Orders", ShoppingCartIcon, waiting.length),
            page("Stock", Package01Icon, low.length - ordered.length),
            page("Returns", RefreshIcon),
          ],
        },
        {
          label: "Selling",
          items: [
            page("Products", TagIcon),
            page("Customers", UserIcon),
            page("Settings", Settings01Icon),
          ],
        },
      ])}
      {...pages.frame}
      title="Today in the shop"
      description="Friday 25 December, 14:12. Next courier at 14:30."
      actions={
        <span className="text-muted-foreground text-[13px]">
          <b className="text-foreground font-medium">{PACKED + packed.length}</b> orders packed
          today
        </span>
      }
      {...props}
    >
      <div className="grid gap-(--gap) @4xl:grid-cols-3">
        <Panel
          title="Orders to pack"
          hint={`${waiting.length} waiting`}
          className="@4xl:col-span-3"
          flush
          action={
            <Segmented
              label="How orders leave"
              options={["All", "Courier", "Collect"]}
              value={way}
              onChange={setWay}
            />
          }
        >
          {open ? (
            <div className="grid @4xl:grid-cols-[minmax(0,1fr)_20rem]">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-[13px]">
                  <caption className="sr-only">Orders to pack, the most urgent first</caption>
                  <thead>
                    <tr className="text-muted-foreground border-b text-xs whitespace-nowrap [&>th]:h-9 [&>th]:px-3 [&>th]:font-medium">
                      <th scope="col">Order</th>
                      <th scope="col">Customer</th>
                      <th scope="col">Leaves by</th>
                      <th scope="col" className="@max-xl:hidden">
                        Pieces
                      </th>
                      <th scope="col" className="text-right">
                        Value
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {shown.map(o => (
                      <tr
                        key={o.id}
                        onClick={() => setId(o.id)}
                        className={cn(
                          "hover:bg-muted/60 cursor-pointer border-b last:border-0 [&>td]:h-11 [&>td]:px-3 [&>td]:whitespace-nowrap",
                          o === open && "bg-soft hover:bg-soft",
                        )}
                      >
                        <td>
                          <button
                            type="button"
                            aria-pressed={o === open}
                            onClick={() => setId(o.id)}
                            className="font-figure font-medium"
                          >
                            {o.id}
                          </button>
                        </td>
                        <td>
                          {o.who}
                          <span className="text-muted-foreground block text-xs">{o.way}</span>
                        </td>
                        <td>
                          <Lamp status={o.left < 30 ? "critical" : o.left < 60 ? "warn" : "idle"}>
                            <span className="font-figure">{o.due}</span>
                            <span className="text-muted-foreground text-xs">in {wait(o.left)}</span>
                          </Lamp>
                        </td>
                        <td className="font-figure @max-xl:hidden">{pieces(o.lines)}</td>
                        <td className="font-figure text-right">
                          {money(sum(o.lines.map(([p, n]) => products[p].price * n)))}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <section
                aria-label={`Order ${open.id}`}
                className="flex flex-col gap-3 border-t p-4 text-[13px] @4xl:border-t-0 @4xl:border-l"
              >
                <header>
                  <h4 className="text-[15px] font-medium">{open.who}</h4>
                  <p className="text-muted-foreground text-xs">
                    Order {open.id}, {open.way === "Courier" ? "by courier" : "collected here"}
                  </p>
                </header>
                {open.note && (
                  <p className="bg-warn/14 rounded-md px-2.5 py-2 text-xs">{open.note}</p>
                )}
                <ul className="divide-y border-y">
                  {open.lines.map(([p, n]) => (
                    <li key={p} className="flex items-center gap-3 py-2.5">
                      <Checkbox
                        className="min-w-0 flex-1"
                        checked={ticked.includes(key(p))}
                        onChange={() => toggle(key(p))}
                        label={`${n} × ${products[p].name}`}
                      />
                      <Badge tone="outline">Shelf {products[p].bin}</Badge>
                    </li>
                  ))}
                </ul>
                <Progress
                  aria-label="Lines picked"
                  value={picked}
                  max={open.lines.length}
                  segments={open.lines.length}
                  hint={`${picked} of ${open.lines.length} lines in the box`}
                  className="mt-auto"
                />
                <Button
                  disabled={picked < open.lines.length}
                  onClick={() => setPacked([...packed, open.id])}
                >
                  Mark as packed
                </Button>
              </section>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-2 py-14 text-center text-[13px]">
              <PikaIcon icon={CheckTickCircleIcon} size={24} className="text-good-text" />
              <p className="font-medium">Nothing left to pack here</p>
              <Button
                size="sm"
                variant="secondary"
                onClick={() => (setPacked([]), setTicked([]), setWay("All"))}
              >
                Show the sample orders again
              </Button>
            </div>
          )}
        </Panel>

        <Panel
          title="Sales per hour"
          hint="Until 14:00"
          className="@4xl:col-span-2"
          action={<Segmented label="Where" options={views} value={view} onChange={setView} />}
        >
          <div className="mb-4 flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <span className="font-display text-[28px] leading-none font-medium tracking-tight tabular-nums">
              {money(now)}
            </span>
            <Delta value={change(then, now)} />
            <span className="text-muted-foreground text-xs">
              {money(then)} by this time last Friday
            </span>
          </div>
          <LineChart
            label="Sales per hour, today against last Friday"
            data={chart}
            x="hour"
            series={[
              { key: "today", label: "Today" },
              { key: "before", label: "Last Friday", color: "var(--muted-foreground)" },
            ]}
            format={money}
            axisFormat={moneyShort}
            height={252}
          />
        </Panel>
        <div className="grid gap-(--gap) @2xl:grid-cols-2 @4xl:grid-cols-1">
          <CompareCard
            label="Shop and web today"
            sides={[
              {
                label: "Shop",
                value: shop,
                note: `${percent((shop / (shop + web)) * 100)} of sales`,
              },
              { label: "Web", value: web, note: `${percent((web / (shop + web)) * 100)} of sales` },
            ]}
            format={money}
          />
          <Panel title="Returns" hint={`${sum(returns.map(r => r.value))} this week`}>
            <BarList
              items={returns}
              color="color-mix(in oklab, var(--muted-foreground) 60%, var(--card))"
            />
          </Panel>
        </div>

        <Panel title="Best sellers" hint="Last 7 days" className="@4xl:col-span-2" flush>
          <DataTable
            label="Best sellers with stock left"
            rows={products}
            sort={{ key: "sold", down: true }}
            columns={[
              { key: "name", label: "Product" },
              {
                key: "days",
                label: "Per day",
                hideBelow: "sm",
                cell: p => <Sparkline values={p.days} type="bars" className="h-5 w-16" />,
              },
              { key: "sold", label: "Sold", align: "right" },
              {
                key: "price",
                label: "Takings",
                align: "right",
                hideBelow: "sm",
                format: (_: number, p) => money(p.price * p.sold),
              },
              { key: "left", label: "Left", align: "right", format: (v: number) => number(v) },
              {
                key: "lasts",
                label: "Lasts",
                align: "right",
                cell: p => (
                  <Lamp
                    status={p.lasts < p.lead ? "critical" : p.lasts < 7 ? "warn" : "good"}
                    className="text-xs"
                  >
                    {days(p.lasts)}
                  </Lamp>
                ),
              },
            ]}
          />
        </Panel>
        <Panel title="Runs out this week" hint={`${low.length} products`}>
          <ul className="-my-1 divide-y text-[13px]">
            {low.map(p => {
              const done = ordered.includes(p.id);
              const amount = Math.ceil(p.sold / 12) * 12;
              return (
                <li key={p.id} className="flex items-center gap-3 py-2.5">
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium">{p.name}</p>
                    <p className="text-muted-foreground text-xs text-pretty">
                      {p.left} left for {days(p.lasts)}, delivery takes {p.lead}
                    </p>
                  </div>
                  <Button
                    size="sm"
                    variant={done ? "ghost" : "secondary"}
                    aria-pressed={done}
                    onClick={() =>
                      setOrdered(done ? ordered.filter(o => o !== p.id) : [...ordered, p.id])
                    }
                  >
                    {done && <PikaIcon icon={CheckTickCircleIcon} className="text-good-text" />}
                    {done ? "Ordered" : `Order ${amount}`}
                  </Button>
                </li>
              );
            })}
          </ul>
        </Panel>
      </div>
    </DashboardShell>
  );
}
