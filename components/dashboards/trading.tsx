"use client";

import * as React from "react";
import { PikaIcon } from "@pikaicons/react";
import {
  File02Icon,
  GraphBarLineIcon,
  GraphTrendLineIcon,
  MultipleCrossCancelIcon,
  NotificationBellOnIcon,
  Settings01Icon,
  StarIcon,
  WalletIcon,
} from "@pikaicons/core-free";
import { MONTHS, TODAY, change, noise } from "@/lib/demo";
import { compact, money, number, percent, sum } from "@/lib/dashlet";
import { cn } from "@/lib/utils";
import { Avatar } from "@/components/dashlet/avatar";
import { Button } from "@/components/dashlet/button";
import { CandlestickChart } from "@/components/dashlet/candlestick-chart";
import { DashboardShell, type DashboardProps } from "@/components/dashlet/dashboard-shell";
import { DataTable, type Column } from "@/components/dashlet/data-table";
import { Delta } from "@/components/dashlet/delta";
import { Input } from "@/components/dashlet/input";
import { OrderBook } from "@/components/dashlet/order-book";
import { Panel } from "@/components/dashlet/panel";
import { Segmented } from "@/components/dashlet/segmented";
import { Slider } from "@/components/dashlet/slider";
import { Sparkline } from "@/components/dashlet/sparkline";
import { Tabs } from "@/components/dashlet/tabs";
import { TickMeter } from "@/components/dashlet/tick-meter";
import { TickerTape } from "@/components/dashlet/ticker-tape";
import { useTick } from "@/components/dashboards/use-tick";

const nav = [
  { label: "Market", icon: <PikaIcon icon={GraphTrendLineIcon} />, active: true },
  { label: "Holdings", icon: <PikaIcon icon={WalletIcon} /> },
  { label: "Watchlist", icon: <PikaIcon icon={StarIcon} /> },
  { label: "News", icon: <PikaIcon icon={File02Icon} /> },
  { label: "Alerts", icon: <PikaIcon icon={NotificationBellOnIcon} /> },
  { label: "Settings", icon: <PikaIcon icon={Settings01Icon} /> },
];

/* Invented companies: symbol, name, price, change today in percent, shares held, average cost. */
const market: [string, string, number, number, number?, number?][] = [
  ["KOYO", "Koyo Robotics", 212.4, 1.24, 340, 164.2],
  ["TIDE", "Tidewater Bank", 41.02, 3.81, 1200, 38.9],
  ["OAKL", "Oakline Homes", 129.7, -0.62, 210, 141.35],
  ["LUMS", "Lumen Schools", 17.55, -2.07, 2600, 14.1],
  ["ORBV", "Orbit Travel", 301.1, 0.93, 80, 248],
  ["NDRY", "North Dairy", 64.3, 0.18, 420, 66.8],
  ["VGAR", "Volt Garage", 88.16, -1.36],
  ["MCLN", "Mint Clinic", 54.92, 0.47, 310, 49.75],
  ["PCRH", "Pinecrest Hotels", 73.05, 2.2],
  ["FBLS", "Fable Studio", 22.38, -0.95],
  ["HRBF", "Harbor Foods", 36.7, 0.66, 640, 31.2],
  ["QRRY", "Quarry & Sons", 105.2, -0.3],
  ["COFF", "Coffee, pound", 3.18, 1.92],
  ["COPR", "Copper, pound", 4.62, -0.44],
  ["SLVR", "Silver, ounce", 31.28, 0.71],
];
const stocks = market.map(([id, name, price, day, held = 0, cost = 0], n) => {
  const random = noise(7919 * (n + 3));
  const before = price / (1 + day / 100);
  let at = before;
  const path = Array.from(
    { length: 27 },
    (_, i) => (at += (price - at) / (28 - i) + (random() - 0.5) * price * 0.006),
  );
  return { id, name, price, day, held, cost, n, before, path, volume: 1.2e6 + random() * 9e6 };
});
type Stock = (typeof stocks)[number];

const waiting = [
  { id: "3", time: "15:42", symbol: "KOYO", side: "Buy", shares: 40, price: 208.5 },
  { id: "2", time: "14:08", symbol: "TIDE", side: "Sell", shares: 300, price: 42.6 },
  { id: "1", time: "11:20", symbol: "PCRH", side: "Buy", shares: 25, price: 70 },
];
type Order = (typeof waiting)[number];

/** The price after some ticks. It wanders around its level, the same way on every machine. */
const live = ({ price, n }: Stock, tick: number) =>
  Number((price * (1 + (Math.sin(tick * 0.7 + n) + Math.sin(tick * 1.9 + n)) * 5e-4)).toFixed(2));

/* Hours in one candle, and how far the price moves in that time. */
const spans = { "1H": [1, 0.004], "4H": [4, 0.008], "1D": [24, 0.016], "1W": [168, 0.033] };
type Span = keyof typeof spans;

function history(stock: Stock, span: Span) {
  const [hours, swing] = spans[span];
  const random = noise(7919 * (stock.n + 1) + 104729 * hours);
  const reach = () => random() * swing * stock.price;
  let close = stock.price;
  return Array.from({ length: 72 }, (_, i) => {
    const at = new Date(Date.parse(`${TODAY}T16:00Z`) - i * hours * 36e5);
    const day = `${at.getUTCDate()} ${MONTHS[at.getUTCMonth()]}`;
    const open = close - 2.2 * (reach() - swing * stock.price * (stock.day > 0 ? 0.45 : 0.54));
    const [low, high] = [Math.min(open, close) - reach(), Math.max(open, close) + reach()];
    const label = hours < 24 ? `${String(at.getUTCHours()).padStart(2, "0")}:00` : day;
    const candle = { label, open, high, low, close, volume: 30 + random() * 90 };
    close = open;
    return candle;
  }).reverse();
}

const position = (s: Stock, tick: number) => {
  const price = live(s, tick);
  const [worth, today, gain] = [price, price - s.before, price - s.cost].map(v => v * s.held);
  return { ...s, price, worth, today, gain };
};

const whole = (v: number) => number(v);
const fixed = (v: number) => v.toFixed(2);
const signed = (v: number) => (
  <span className={v < 0 ? "text-critical-text" : "text-good-text"}>
    {v > 0 && "+"}
    {money(v)}
  </span>
);
const holdings: Column<ReturnType<typeof position>>[] = [
  { key: "id", label: "Symbol" },
  { key: "name", label: "Name", hideBelow: "md" },
  { key: "held", label: "Shares", align: "right", format: whole },
  { key: "cost", label: "Paid", align: "right", format: fixed, hideBelow: "sm" },
  { key: "price", label: "Price", align: "right", format: fixed, hideBelow: "sm" },
  { key: "worth", label: "Worth", align: "right", cell: p => money(p.worth) },
  { key: "today", label: "Today", align: "right", cell: p => signed(p.today) },
  { key: "gain", label: "Gain", align: "right", cell: p => signed(p.gain) },
];

const pending: Column<Order>[] = [
  { key: "symbol", label: "Symbol" },
  { key: "side", label: "Side" },
  { key: "time", label: "Placed", hideBelow: "sm" },
  { key: "shares", label: "Shares", align: "right", format: whole },
  { key: "price", label: "Price", align: "right", format: fixed },
];

function Fact({ name, children }: { name: string; children: React.ReactNode }) {
  return (
    <div>
      <dt className="text-muted-foreground">{name}</dt>
      <dd className="font-figure flex items-center gap-2">{children}</dd>
    </div>
  );
}

interface TicketProps {
  symbol: string;
  /** The last price. The order follows it until you type your own. */
  last: number;
  held: number;
  cash: number;
  onSend: (order: Order) => void;
}

function Ticket({ symbol, last, held, cash, onSend }: TicketProps) {
  const [shares, setShares] = React.useState(20);
  const [limit, setLimit] = React.useState<number | null>(null);
  const [sent, setSent] = React.useState("");
  const price = limit ?? last;
  const cost = shares * price;
  const most = Math.floor(cash / (price || 1));
  const send = (side: string) => {
    onSend({ id: String(Date.now()), time: "Now", symbol, side, shares, price });
    setSent(`${side} order added to open orders`);
  };
  return (
    <div className="space-y-3 [&_label]:text-xs" onChange={() => setSent("")}>
      <div className="grid grid-cols-2 gap-2">
        <Input
          label="Price"
          type="number"
          step="0.01"
          value={limit === null ? fixed(last) : limit || ""}
          onChange={e => setLimit(e.target.valueAsNumber || 0)}
        />
        <Input
          label="Shares"
          type="number"
          value={shares || ""}
          onChange={e => setShares(e.target.valueAsNumber || 0)}
        />
      </div>
      <Slider
        label="Part of your free cash"
        valueText={percent(Math.min(100, (cost / cash) * 100))}
        max={most}
        value={Math.min(shares, most)}
        onChange={e => setShares(e.target.valueAsNumber)}
      />
      <dl className="[&>div]:flex [&>div]:justify-between [&>div]:py-0.5">
        <Fact name="Worth">{money(cost, 2)}</Fact>
        <Fact name="Free cash">{money(cash, 2)}</Fact>
        <Fact name="Shares you can sell">{number(held)}</Fact>
      </dl>
      <div className="[&>button]:text-card grid grid-cols-2 gap-2">
        <Button
          disabled={!(cost > 0 && cost <= cash)}
          onClick={() => send("Buy")}
          className="bg-good-text"
        >
          Buy {shares}
        </Button>
        <Button
          disabled={!(cost > 0 && shares <= held)}
          onClick={() => send("Sell")}
          className="bg-critical-text"
        >
          Sell {shares}
        </Button>
      </div>
      <p role="status" className="text-muted-foreground">
        {sent || "Stays open until the price is met"}
      </p>
    </div>
  );
}

export default function Trading(props: DashboardProps) {
  const [symbol, setSymbol] = React.useState("KOYO");
  const [span, setSpan] = React.useState<Span>("4H");
  const [orders, setOrders] = React.useState(waiting);
  const tick = useTick(1600);
  const group = React.useId();

  const stock = stocks.find(s => s.id === symbol)!;
  const price = live(stock, tick);
  const past = history(stock, span);
  const last = past[past.length - 1];
  const now = { close: price, high: Math.max(last.high, price), low: Math.min(last.low, price) };
  const candles = [...past.slice(0, -1), { ...last, ...now }];
  const low = Math.min(...stock.path, price) * 0.999;
  const high = Math.max(...stock.path, price) * 1.001;

  const gap = Math.max(0.01, Math.round(price * 0.02) / 100);
  const depth = (dir: 1 | -1) =>
    Array.from({ length: 11 }, (_, i) => {
      const size = 120 + ((i * 217 + (tick + i + stock.n) * 61) % 780);
      return [Number(fixed(price + dir * gap * (i + 1))), size] as const;
    });
  const [asks, bids] = [depth(1), depth(-1)];

  const positions = stocks.filter(s => s.held).map(s => position(s, tick));
  const tied = (side: string, value: (o: Order) => number) =>
    sum(orders.filter(o => o.side === side).map(value));
  const cash = 24_290 - tied("Buy", o => o.shares * o.price);

  return (
    <DashboardShell
      data-color="blue"
      data-font="geist"
      data-cards="cell"
      theme="dark"
      layout="rail"
      mainClassName="flex flex-col p-0 @5xl:p-0"
      brand={<PikaIcon icon={GraphBarLineIcon} className="text-primary-text size-5" />}
      nav={[{ items: nav }]}
      account={<Avatar name="Theo Lind" size="sm" />}
      {...props}
    >
      <TickerTape
        label="Prices"
        className="rounded-none border-b"
        items={stocks.map(
          s => `${s.id} ${fixed(s.price)} ${s.day > 0 ? "↑" : "↓"}${Math.abs(s.day)}%`,
        )}
      />
      <div className="grid flex-1 content-start gap-px text-xs @6xl:grid-cols-[14.5rem_minmax(0,1fr)_16.5rem] @6xl:content-stretch">
        <Panel title="Watchlist" hint="Today" flush bodyClassName="flex">
          <div
            role="radiogroup"
            aria-label="Watchlist"
            className="flex min-w-0 flex-1 [scrollbar-width:none] divide-x overflow-x-auto @6xl:flex-col @6xl:divide-x-0 @6xl:divide-y"
          >
            {stocks.map(s => {
              const at = live(s, tick);
              const up = at > s.before;
              return (
                <label
                  key={s.id}
                  className="hover:bg-muted has-checked:bg-accent has-focus-visible:outline-ring relative flex w-56 shrink-0 cursor-pointer items-center gap-2 px-3 py-2 has-checked:shadow-[inset_0_-2px_var(--primary)] has-focus-visible:outline-2 has-focus-visible:-outline-offset-2 @6xl:w-auto @6xl:flex-1 @6xl:has-checked:shadow-[inset_2px_0_var(--primary)]"
                >
                  <input
                    type="radio"
                    name={group}
                    checked={s.id === symbol}
                    onChange={() => setSymbol(s.id)}
                    className="absolute inset-0 cursor-pointer opacity-0"
                  />
                  <span className="min-w-0 flex-1 font-medium">
                    {s.id}
                    <span className="text-muted-foreground block truncate text-[11px] font-normal">
                      {s.name}
                    </span>
                  </span>
                  <Sparkline
                    values={[...s.path, at]}
                    color={up ? "var(--good)" : "var(--critical)"}
                    className="h-5 w-11 shrink-0"
                  />
                  <span className="font-figure w-14 shrink-0 text-right">
                    {fixed(at)}
                    <span className={cn("block", up ? "text-good-text" : "text-critical-text")}>
                      {up && "+"}
                      {percent(change(s.before, at), 2)}
                    </span>
                  </span>
                </label>
              );
            })}
          </div>
        </Panel>

        <div className="contents min-w-0 grid-rows-[auto_minmax(0,1fr)] gap-px @6xl:grid">
          <Panel
            title={stock.name}
            hint={`${symbol}, market open`}
            action={
              <Segmented
                label="Candle length"
                value={span}
                options={Object.keys(spans) as Span[]}
                onChange={setSpan}
              />
            }
          >
            <div className="mb-3 flex flex-wrap items-center gap-x-8 gap-y-3">
              <div className="flex items-center gap-2.5">
                <span
                  className={cn(
                    "font-figure text-[32px] leading-none font-medium tracking-tight",
                    price < live(stock, tick - 1) ? "text-critical-text" : "text-good-text",
                  )}
                >
                  {fixed(price)}
                </span>
                <Delta value={change(stock.before, price)} digits={2} />
              </div>
              <dl className="flex flex-wrap gap-x-7 gap-y-3 @4xl:ml-auto">
                <Fact name="Open">{fixed(stock.path[0])}</Fact>
                <Fact name="Range today">
                  {fixed(low)}
                  <TickMeter
                    label="Price within the range of today"
                    value={price - low}
                    max={high - low}
                    className="h-2 w-20"
                  />
                  {fixed(high)}
                </Fact>
                <Fact name="Volume">{compact(stock.volume)}</Fact>
                <Fact name="9-candle average">
                  <span className="bg-chart-5 h-0.5 w-3" aria-hidden />
                  {fixed(sum(candles.slice(-9).map(c => c.close)) / 9)}
                </Fact>
              </dl>
            </div>
            <CandlestickChart
              label={`${symbol} price`}
              data={candles}
              average={9}
              height={510}
              format={fixed}
            />
          </Panel>
          <Panel flush className="relative order-last @6xl:order-none">
            <dl className="flex justify-between border-b px-3.5 py-2 @2xl:absolute @2xl:top-0 @2xl:right-0 @2xl:gap-6 @2xl:border-0 [&>div]:flex [&>div]:gap-1.5">
              <Fact name="Worth">{money(sum(positions.map(p => p.worth)))}</Fact>
              <Fact name="Today">{signed(sum(positions.map(p => p.today)))}</Fact>
              <Fact name="Free cash">{money(cash)}</Fact>
            </dl>
            <Tabs
              label="Account"
              className="[&_[role=tabpanel]]:pt-0 [&_table]:text-xs [&_td]:h-8 [&_th_button]:h-8"
              tabs={[
                {
                  id: "positions",
                  label: "Positions",
                  count: positions.length,
                  content: (
                    <DataTable
                      label="Positions"
                      rows={positions}
                      columns={holdings}
                      sort={{ key: "worth", down: true }}
                      onRowClick={p => setSymbol(p.id)}
                    />
                  ),
                },
                {
                  id: "orders",
                  label: "Open orders",
                  count: orders.length,
                  content: (
                    <DataTable
                      label="Open orders"
                      rows={orders}
                      columns={[
                        ...pending,
                        {
                          key: "id",
                          label: "Cancel",
                          align: "right",
                          cell: o => (
                            <Button
                              size="icon-sm"
                              variant="ghost"
                              aria-label={`Cancel ${o.side.toLowerCase()} order for ${o.symbol}`}
                              onClick={() => setOrders(orders.filter(x => x !== o))}
                            >
                              <PikaIcon icon={MultipleCrossCancelIcon} />
                            </Button>
                          ),
                        },
                      ]}
                    />
                  ),
                },
              ]}
            />
          </Panel>
        </div>

        <div className="grid min-w-0 gap-px @2xl:grid-cols-2 @6xl:grid-cols-1 @6xl:grid-rows-[auto_minmax(0,1fr)]">
          <Panel title="Order book" flush>
            <OrderBook asks={asks} bids={bids} />
          </Panel>
          <Panel title="New order">
            <Ticket
              key={symbol}
              symbol={symbol}
              last={price}
              held={stock.held - tied("Sell", o => (o.symbol === symbol ? o.shares : 0))}
              cash={cash}
              onSend={order => setOrders([order, ...orders])}
            />
          </Panel>
        </div>
      </div>
    </DashboardShell>
  );
}
