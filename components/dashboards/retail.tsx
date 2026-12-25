"use client";

import * as React from "react";
import { PikaIcon } from "@pikaicons/react";
import {
  ClipboardCheckIcon,
  LayerThreeIcon,
  PrinterIcon,
  PurseBagIcon,
  RefreshIcon,
  ShoppingCartIcon,
  TagIcon,
  TruckIcon,
  UserIcon,
} from "@pikaicons/core-free";
import { cn } from "@/lib/utils";
import { change, noise } from "@/lib/demo";
import { money, number, percent, sum } from "@/lib/dashlet";
import { Avatar } from "@/components/dashlet/avatar";
import { Badge } from "@/components/dashlet/badge";
import { Button } from "@/components/dashlet/button";
import { Legend } from "@/components/dashlet/chart";
import { DashboardShell, type DashboardProps } from "@/components/dashlet/dashboard-shell";
import { Delta } from "@/components/dashlet/delta";
import { DotChart } from "@/components/dashlet/dot-chart";
import { Lamp } from "@/components/dashlet/lamp";
import { Panel } from "@/components/dashlet/panel";
import { PixelChart } from "@/components/dashlet/pixel-chart";
import { ReceiptCard } from "@/components/dashlet/receipt-card";
import { Segmented } from "@/components/dashlet/segmented";
import { StatCard } from "@/components/dashlet/stat-card";
import { Steps } from "@/components/dashlet/steps";
import { TickMeter } from "@/components/dashlet/tick-meter";

/* `sold` and `delta` are for today and this week. `size` is the height of the drawing on the shelf. */
const products = {
  lamp: { name: "Moss lamp", price: 89, hue: 3, size: 122, sold: [41, 184], delta: [36, 22] },
  mug: { name: "Stone mug", price: 18, hue: 1, size: 88, sold: [38, 241], delta: [12, 9] },
  bag: { name: "Market bag", price: 32, hue: 4, size: 116, sold: [27, 139], delta: [-8, 4] },
  vase: { name: "Clay vase", price: 46, hue: 6, size: 104, sold: [19, 77], delta: [5, -3] },
  chair: { name: "Armchair", price: 420, hue: 2, size: 142, sold: [6, 21], delta: [50, 17] },
};
type Product = keyof typeof products;

/* Each drawing is a list of [class, path] on a 96 by 96 sheet, standing on its bottom edge. */
const art: Record<Product, [string, string][]> = {
  lamp: [
    ["fill-chart-4/20", "M22 50h52l14 46H8z"],
    ["", "M43 48h10l3 40h8a4 4 0 0 1 0 8H32a4 4 0 0 1 0-8h8zM12 52C12 29 28 14 48 14s36 15 36 38z"],
    [
      "fill-black/12",
      "M52 14c18 2 32 17 32 38H66c0-18-4-30-14-38zM29 91h38a4 4 0 0 1-3 5H32a4 4 0 0 1-3-5z",
    ],
    ["fill-none stroke-white/45 stroke-4", "M22 40c2-8 8-14 15-16"],
  ],
  mug: [
    ["fill-none stroke-foreground/20 stroke-3", "M36 28c-4-5 4-8 0-14M50 28c-4-5 4-8 0-14"],
    ["fill-none stroke-current stroke-7", "M66 52h6a11 11 0 0 1 0 22h-8"],
    ["", "M18 38h50v44a14 14 0 0 1-14 14H32a14 14 0 0 1-14-14z"],
    ["fill-white/50", "M18 38h50v13c-5 7-9-1-15 4s-9 0-14-3-9 7-21 1z"],
    ["fill-black/10", "M56 38h12v44a14 14 0 0 1-14 14h-6c6-3 8-8 8-14z"],
  ],
  bag: [
    ["fill-none stroke-current stroke-5", "M33 46V30a15 15 0 0 1 30 0v16"],
    ["", "M18 42h60l5 48a6 6 0 0 1-6 6H19a6 6 0 0 1-6-6z"],
    ["fill-black/10", "M66 42h12l5 48a6 6 0 0 1-6 6h-9z"],
    ["fill-white/65", "M45 84c-13-7-14-18 0-28 14 10 13 21 0 28z"],
    ["fill-none stroke-current stroke-2", "M45 88V66"],
  ],
  vase: [
    ["fill-none stroke-chart-3 stroke-3", "M48 34V8M48 24c0-8 5-12 12-13M48 30c0-8-5-12-12-13"],
    ["", "M36 30h24v5h-2v6c0 8 18 13 18 31 0 14-11 24-28 24S20 86 20 72c0-18 18-23 18-31v-6h-2z"],
    [
      "fill-black/10",
      "M54 30h6v5h-2v6c0 8 18 13 18 31 0 14-11 24-28 24 12-4 16-13 16-24 0-16-10-23-10-31z",
    ],
    ["fill-none stroke-white/55 stroke-3", "M22 66h52M21 75h54"],
  ],
  chair: [
    ["fill-none stroke-foreground/55 stroke-5", "M25 78l-4 16M71 78l4 16"],
    ["", "M39 6h18a18 18 0 0 1 18 18v58H21V24A18 18 0 0 1 39 6z"],
    ["", "M10 50a8 8 0 0 1 16 0v18h44V50a8 8 0 0 1 16 0v24a8 8 0 0 1-8 8H18a8 8 0 0 1-8-8z"],
    ["fill-black/12", "M27 64h42v13a5 5 0 0 1-5 5H32a5 5 0 0 1-5-5z"],
    ["fill-white/25", "M33 54h30a6 6 0 0 1 0 15H33a6 6 0 0 1 0-15z"],
    ["fill-chart-4", "M42 32h12a6 6 0 0 1 6 6v9a6 6 0 0 1-6 6H42a6 6 0 0 1-6-6v-9a6 6 0 0 1 6-6z"],
  ],
};
const Picture = ({ of, size }: { of: Product; size: number }) => (
  <svg
    viewBox="0 0 96 96"
    width={size}
    height={size}
    strokeLinecap="round"
    className="relative shrink-0 fill-current"
    style={{ color: `var(--chart-${products[of].hue})` }}
    aria-hidden
  >
    {art[of].map(([look, d]) => (
      <path key={d} d={d} className={look} />
    ))}
  </svg>
);

/* Newest first. The first three still wait to be printed. */
const orders = (
  [
    ["5543", "Kwame Boateng", "Soho", "17:12", 0, { mug: 2, bag: 1 }],
    ["5542", "Ingrid Solberg", "Online", "17:09", 0, { lamp: 1, vase: 1 }],
    ["5541", "Mateo Rivas", "Riverside", "17:07", 0, { mug: 4 }],
    ["5540", "Nora Quinn", "Online", "17:04", 0, { chair: 1, lamp: 1 }],
    ["5539", "Bo Chen", "Soho", "16:58", 0, { mug: 2, bag: 1, vase: 1 }],
    ["5538", "Sana Malik", "Online", "16:51", 1, { lamp: 2 }],
    ["5537", "Amara Okafor", "Riverside", "16:44", 1, { bag: 3, mug: 1 }],
    ["5536", "Theo Lind", "Online", "16:40", 2, { vase: 2 }],
  ] as [string, string, string, string, number, Partial<Record<Product, number>>][]
).map(([id, who, shop, time, stage, basket], i) => {
  const items = Object.entries(basket).map(([key, quantity]) => {
    const { name, price } = products[key as Product];
    return { label: name, quantity, amount: price * quantity };
  });
  const extras = i % 3 ? [] : [{ label: "Gift wrap", amount: 4 }];
  const total = sum([...items, ...extras].map(l => l.amount));
  return { id, who, shop, time, stage, items, extras, total };
});
const stages = [
  { label: "Paid", next: "Mark as packed", tone: "neutral" },
  { label: "Packed", next: "Hand to courier", tone: "accent" },
  { label: "Picked up", next: "Mark as delivered", tone: "accent" },
  { label: "Delivered", next: "All done", tone: "good" },
] as const;

/* Half hours from 08:00 to 21:30: what was sold, and what a usual Friday brings. */
const random = noise(5);
const bump = (hour: number, at: number) => Math.exp(-((hour - at) ** 2) / 5);
const day = Array.from({ length: 28 }, (_, i) => {
  const hour = 8 + i / 2;
  const usual = Math.round(1000 * bump(hour, 12.25) + 1150 * bump(hour, 17.75) + 90);
  const label = `${String(Math.floor(hour)).padStart(2, "0")}:${i % 2 ? "30" : "00"}`;
  return { label, usual, sold: Math.round(usual * (1.02 + random() * 0.22)) };
});
/* Follows the torn edge of the paper, which a border cannot. */
const outline =
  "drop-shadow(0 0 0.8px var(--primary)) drop-shadow(0 0 0.8px var(--primary)) drop-shadow(0 10px 12px rgb(0 0 0 / 0.14))";
const now = 18;
const before = sum(day.slice(0, now).map(d => d.sold));
const ahead = change(sum(day.slice(0, now).map(d => d.usual)), before);
const mix = (hue: number, share: number) =>
  `color-mix(in oklab, var(--chart-${hue}) ${share}%, var(--card))`;

const shops = [
  { name: "Online", sales: before - 5_770, orders: 95, goal: 12_000, hue: 1 },
  { name: "Soho", sales: 3_710, orders: 41, goal: 6_000, hue: 2 },
  { name: "Riverside", sales: 2_060, orders: 32, goal: 4_000, hue: 3 },
];
const facts: [string, (s: (typeof shops)[number]) => number, (v: number) => string][] = [
  ["Sales", s => s.sales, money],
  ["Orders", s => s.orders, number],
  ["Basket", s => s.sales / s.orders, v => money(v, 2)],
  ["Of goal", s => (s.sales / s.goal) * 100, percent],
];
const low: { of: Product; left: number; full: number; note: string; back: string }[] = [
  { of: "lamp", left: 4, full: 40, note: "gone by tomorrow", back: "Tuesday" },
  { of: "vase", left: 9, full: 60, note: "gone by Sunday", back: "Wednesday" },
  { of: "bag", left: 21, full: 80, note: "gone in 5 days", back: "Tuesday" },
  { of: "mug", left: 48, full: 160, note: "gone in 8 days", back: "Monday" },
];

export default function Retail(props: DashboardProps) {
  const [waiting, setWaiting] = React.useState(3);
  const [moved, setMoved] = React.useState<Record<string, number>>({});
  const [picked, setPicked] = React.useState("5540");
  const [period, setPeriod] = React.useState("Today");
  const [ordered, setOrdered] = React.useState<Product[]>([]);
  const strip = React.useRef<HTMLOListElement>(null);

  const printed = orders.slice(waiting).map(o => ({ ...o, stage: moved[o.id] ?? o.stage }));
  const open = printed.find(o => o.id === picked)!;
  const fresh = printed.filter(o => o.time > "17:00");
  const live = shops.map(s => {
    const mine = fresh.filter(o => o.shop === s.name);
    return { ...s, orders: s.orders + mine.length, sales: s.sales + sum(mine.map(o => o.total)) };
  });
  const sold = sum(live.map(s => s.sales));
  const count = sum(live.map(s => s.orders));
  const at = period === "Today" ? 0 : 1;

  return (
    <DashboardShell
      data-color="orange"
      data-font="figtree"
      data-cards="tray"
      navClassName="bg-tray"
      brand={
        <>
          <PikaIcon icon={PurseBagIcon} className="text-primary-text size-5" /> Fern &amp; Fable
        </>
      }
      nav={[
        {
          items: [
            { label: "Counter", icon: <PikaIcon icon={PrinterIcon} />, active: true },
            {
              label: "Orders",
              icon: <PikaIcon icon={ClipboardCheckIcon} />,
              badge: printed.filter(o => !o.stage).length,
            },
            { label: "Products", icon: <PikaIcon icon={TagIcon} /> },
            { label: "Customers", icon: <PikaIcon icon={UserIcon} /> },
          ],
        },
        {
          label: "Back room",
          items: [
            { label: "Stock", icon: <PikaIcon icon={LayerThreeIcon} /> },
            { label: "Deliveries", icon: <PikaIcon icon={TruckIcon} /> },
            { label: "Returns", icon: <PikaIcon icon={RefreshIcon} /> },
          ],
        },
      ]}
      account={
        <div className="flex items-center gap-2 px-1.5 text-[13px]">
          <Avatar name="Lucia Vega" size="sm" /> Lucia Vega
        </div>
      }
      title="Friday, 25 December"
      description="Online shop and two stores, open until 20:00"
      actions={
        <>
          <Button size="sm" variant="secondary">
            Close the till
          </Button>
          <Button size="sm">New sale</Button>
        </>
      }
      {...props}
    >
      <section aria-label="Newest orders" className="shadow-raised overflow-hidden rounded-xl">
        <div className="bg-soft bg-dots pt-3">
          <header className="bg-card shadow-raised relative z-10 mx-3 flex flex-wrap items-center gap-x-3 rounded-lg px-3.5 pt-2 pb-5">
            <h3 className="text-[13px] font-medium">Newest orders</h3>
            <Lamp status="good" className="text-muted-foreground hidden text-xs @lg:inline-flex">
              Printer ready
            </Lamp>
            <Button
              size="sm"
              variant="secondary"
              className="ml-auto"
              disabled={!waiting}
              onClick={() => {
                setWaiting(waiting - 1);
                setPicked(orders[waiting - 1].id);
                strip.current?.scrollTo({ left: 0, behavior: "smooth" });
              }}
            >
              <PikaIcon icon={PrinterIcon} />
              {waiting ? `Print next, ${waiting} waiting` : "All printed"}
            </Button>
            <span className="absolute inset-x-3 bottom-1.5 h-1.5 rounded-full bg-black/70" />
          </header>
          <ol ref={strip} className="-mt-1 flex gap-4 overflow-x-auto overflow-y-hidden px-8 pb-9">
            {printed.map(o => (
              <li
                key={o.id}
                className="relative min-w-48 flex-1 transition-[translate] duration-700 ease-out motion-reduce:transition-none starting:-translate-y-full"
              >
                <ReceiptCard
                  title={o.who}
                  meta={`${o.shop}, ${o.time}`}
                  items={o.items}
                  extras={o.extras}
                  className={cn(
                    "before:bg-card relative transition-[translate] duration-300 before:absolute before:inset-x-0 before:bottom-[calc(100%-2px)] before:h-8",
                    o.id === picked && "translate-y-4",
                  )}
                  style={o.id === picked ? { filter: outline } : undefined}
                >
                  <div className="flex items-center justify-between">
                    <Badge tone={stages[o.stage].tone}>{stages[o.stage].label}</Badge>
                    <span className="font-figure text-muted-foreground text-xs">#{o.id}</span>
                  </div>
                </ReceiptCard>
                <button
                  type="button"
                  aria-pressed={o.id === picked}
                  aria-label={`Order ${o.id}, ${o.who}, ${money(o.total)}, ${stages[o.stage].label}`}
                  onClick={() => setPicked(o.id)}
                  className="absolute inset-0"
                />
              </li>
            ))}
          </ol>
        </div>
        <div
          aria-live="polite"
          className="bg-card grid items-center gap-x-8 gap-y-4 border-t p-4 @4xl:grid-cols-[auto_minmax(0,1fr)_auto] @4xl:px-6"
        >
          <div className="flex items-center gap-3">
            <Avatar name={open.who} size="lg" />
            <div className="text-muted-foreground text-[13px]">
              <div className="text-foreground text-[15px] font-medium">{open.who}</div>
              Order {open.id}, {money(open.total)}
            </div>
          </div>
          <Steps steps={[...stages]} current={open.stage === 3 ? 4 : open.stage + 1} />
          <div className="flex gap-2">
            <Button size="sm" variant="secondary">
              Print label
            </Button>
            <Button
              size="sm"
              disabled={open.stage === 3}
              onClick={() => setMoved({ ...moved, [open.id]: open.stage + 1 })}
            >
              {stages[open.stage].next}
            </Button>
          </div>
        </div>
      </section>

      <div className="mt-6 grid gap-3 @5xl:grid-cols-[minmax(0,1fr)_18rem]">
        <Panel title="Sales by half hour" hint="One square is $100">
          <div className="mb-5 flex flex-wrap items-end gap-x-3 gap-y-2">
            <span className="text-[34px] leading-none font-medium tracking-tight tabular-nums">
              {money(sold)}
            </span>
            <span className="text-muted-foreground flex items-center gap-1.5 text-[13px]">
              <Delta value={ahead} /> on a usual Friday
            </span>
            <Legend
              className="@2xl:ml-auto"
              items={[
                { label: "Sold", color: "var(--chart-1)" },
                { label: "Expected", color: mix(1, 26) },
              ]}
            />
          </div>
          <PixelChart
            label="Sales by half hour"
            rows={16}
            max={1600}
            format={money}
            data={day.map((d, i) => ({
              label: d.label,
              value: i < now ? d.sold : i > now ? d.usual : sold - before,
              color: i > now ? mix(1, 26) : undefined,
            }))}
          />
        </Panel>
        <div className="grid gap-3 @2xl:grid-cols-3 @5xl:grid-cols-1">
          {[
            { label: "Orders", icon: ShoppingCartIcon, value: number(count), delta: 11.4 },
            { label: "Per basket", icon: PurseBagIcon, value: money(sold / count, 2), delta: 3.1 },
            {
              label: "Sent back",
              icon: RefreshIcon,
              value: "2.8%",
              delta: -0.6,
              deltaSuffix: " pts",
              good: "down" as const,
            },
          ].map(({ icon, ...s }) => (
            <StatCard key={s.label} icon={<PikaIcon icon={icon} />} hint="vs usual" {...s} />
          ))}
        </div>
      </div>

      <section aria-label="Best sellers" className="mt-7">
        <header className="mb-3 flex items-center justify-between gap-3">
          <h3 className="text-[15px] font-medium">Best sellers</h3>
          <Segmented
            label="Period"
            options={["Today", "This week"]}
            value={period}
            onChange={setPeriod}
          />
        </header>
        <ol className="relative flex overflow-x-auto rounded-t-xl pb-1 text-center text-[13px]">
          {(Object.keys(products) as Product[])
            .sort((a, b) => products[b].sold[at] - products[a].sold[at])
            .map((id, i) => {
              const p = products[id];
              return (
                <li key={id} className="min-w-40 flex-1">
                  <div
                    className="relative flex h-44 items-end justify-center"
                    style={{ background: mix(p.hue, 9) }}
                  >
                    <span className="font-figure text-muted-foreground absolute top-3 left-4 text-xs">
                      {i + 1}
                    </span>
                    <span className="from-chart-1/15 to-chart-1/35 absolute inset-x-0 top-full -mt-1 h-3.5 bg-linear-to-b from-30% to-30%" />
                    <Picture of={id} size={p.size} />
                  </div>
                  <span className="bg-card shadow-raised font-figure relative -mt-0.5 inline-block rounded-sm px-2 py-0.5 text-xs font-medium">
                    {money(p.price)}
                  </span>
                  <div className="mt-2 font-medium">{p.name}</div>
                  <div className="text-muted-foreground flex items-center justify-center gap-2">
                    {p.sold[at]} sold <Delta value={p.delta[at]} digits={0} />
                  </div>
                </li>
              );
            })}
        </ol>
      </section>

      <div className="mt-7 grid gap-3 @3xl:grid-cols-2 @6xl:grid-cols-[1.3fr_1.1fr_0.8fr]">
        <Panel title="Running low" className="@3xl:col-span-2 @6xl:col-span-1">
          <ul className="-my-2.5 divide-y text-[13px]">
            {low.map(s => {
              const { name } = products[s.of];
              const coming = ordered.includes(s.of);
              return (
                <li key={s.of} className="flex items-center gap-3 py-3">
                  <Picture of={s.of} size={38} />
                  <div className="min-w-0 flex-1">
                    <span className="font-medium">{name}</span>
                    <div className="text-muted-foreground truncate text-xs">
                      {coming ? (
                        <Lamp status="good" className="text-xs">
                          {s.full} more on {s.back}
                        </Lamp>
                      ) : (
                        `${s.left} left, ${s.note}`
                      )}
                    </div>
                  </div>
                  <TickMeter
                    label={`${name} in stock`}
                    value={s.left}
                    max={s.full}
                    color={s.left < 10 ? "var(--critical)" : "var(--warn)"}
                    className="hidden h-3 w-24 @md:block"
                  />
                  <Button
                    size="sm"
                    variant={coming ? "ghost" : "secondary"}
                    className="w-24"
                    onClick={() =>
                      setOrdered(list => (coming ? list.filter(o => o !== s.of) : [...list, s.of]))
                    }
                  >
                    {coming ? "Cancel" : "Order more"}
                  </Button>
                </li>
              );
            })}
          </ul>
        </Panel>
        <Panel title="Shops compared" hint="Today">
          <table className="font-figure -mt-4 w-full text-[13px]">
            <thead className="font-sans">
              <tr>
                <td />
                {live.map(s => (
                  <th key={s.name} scope="col" className="w-[27%] px-1.5 pb-2.5 font-medium">
                    <span
                      className="mb-2 block h-8 [mask:linear-gradient(#000_0_0)_top/100%_calc(100%-9px)_no-repeat,radial-gradient(circle_closest-side_at_50%_calc(100%-9px),#000_96%,#0000)_0_0/20%_100%]"
                      style={{
                        background: `repeating-linear-gradient(90deg, ${mix(s.hue, 100)} 0 20%, ${mix(s.hue, 25)} 0 40%)`,
                      }}
                    />
                    {s.name}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {facts.map(([label, read, format]) => {
                const best = Math.max(...live.map(read));
                return (
                  <tr key={label} className="border-t text-center">
                    <th
                      scope="row"
                      className="text-muted-foreground py-2.5 text-left font-normal whitespace-nowrap"
                    >
                      {label}
                    </th>
                    {live.map(s => (
                      <td
                        key={s.name}
                        className={read(s) === best ? "font-bold" : "text-muted-foreground"}
                      >
                        {format(read(s))}
                      </td>
                    ))}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </Panel>
        <Panel title="Why things come back" hint="This week">
          <DotChart
            label="Why things come back"
            shape="square"
            dots={31}
            across={8}
            className="[&_.grid]:max-w-64"
            data={[
              { label: "Too big or small", value: 12 },
              { label: "Arrived broken", value: 9, color: mix(1, 66) },
              { label: "Changed their mind", value: 7, color: mix(1, 42) },
              { label: "Wrong item", value: 3, color: mix(1, 20) },
            ]}
          />
        </Panel>
      </div>
    </DashboardShell>
  );
}
