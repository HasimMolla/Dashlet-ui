"use client";

import * as React from "react";
import { PikaIcon } from "@pikaicons/react";
import {
  ChatIcon,
  ChevronDownIcon,
  ClipboardCheckIcon,
  GraphTrendLineIcon,
  KeyLeftIcon,
  PencilEditIcon,
  SparkleAi01DuoSolidIcon,
} from "@pikaicons/core-free";
import { noise, WEEKDAYS } from "@/lib/demo";
import { compact, money, number, percent, scale, sum, type Status } from "@/lib/dashlet";
import { useTick } from "@/components/dashboards/use-tick";
import { Avatar } from "@/components/dashlet/avatar";
import { useWidth } from "@/components/dashlet/chart";
import { DashboardShell, type DashboardProps } from "@/components/dashlet/dashboard-shell";
import { Delta } from "@/components/dashlet/delta";
import { Heatmap } from "@/components/dashlet/heatmap";
import { Lamp } from "@/components/dashlet/lamp";
import { Panel } from "@/components/dashlet/panel";
import { PixelChart } from "@/components/dashlet/pixel-chart";
import { DotText } from "@/components/dashlet/readout";
import { ScatterChart } from "@/components/dashlet/scatter-chart";
import { Segmented } from "@/components/dashlet/segmented";
import { Slider } from "@/components/dashlet/slider";

/* Invented models. Price is dollars for a million tokens, so cost is always tokens times price. */
const models = [
  { key: "swift", label: "Swift", price: 0.4, color: "var(--chart-1)" },
  { key: "sage", label: "Sage", price: 3, color: "var(--chart-2)" },
  { key: "oracle", label: "Oracle", price: 15, color: "var(--chart-3)" },
] as const;
type Model = (typeof models)[number]["key"];

const random = noise(88);
const days = Array.from({ length: 25 }, (_, i) => ({
  swift: Math.round((210 + i * 9 + random() * 60) * 1e6),
  sage: Math.round((94 + i * 3 + random() * 30) * 1e6),
  oracle: Math.round((21 + random() * 9) * 1e6),
}));
const costOf = (day: (typeof days)[number]) => sum(models.map(m => (day[m.key] / 1e6) * m.price));
const totals = models.map(m => {
  const tokens = sum(days.map(d => d[m.key]));
  return { ...m, tokens, cost: (tokens / 1e6) * m.price };
});
const spent = sum(totals.map(m => m.cost));
const allTokens = sum(totals.map(m => m.tokens));
const lastWeek = days.slice(-7);
const oraclePerDay = (sum(lastWeek.map(d => d.oracle)) / 7e6) * 15;
const costPerDay = sum(lastWeek.map(costOf)) / 7;

/* Load around the daily average, one reading every 2 seconds. It repeats after 16 minutes. */
const wave = Array.from({ length: 480 }, (_, i) => {
  const turn = (times: number, shift = 0) => Math.sin((i / 480) * times * 2 * Math.PI + shift);
  return +(0.9 + 0.24 * turn(6) + 0.15 * turn(17, 1) + 0.07 * turn(41) + random() * 0.1).toFixed(3);
});

const views = [
  { key: "all", label: "All models", dot: 40_000, first: 420, cache: 41, failed: 0.31, more: 22.7 },
  { key: "swift", label: "Swift", dot: 25_000, first: 290, cache: 48, failed: 0.22, more: 26.1 },
  { key: "sage", label: "Sage", dot: 10_000, first: 610, cache: 27, failed: 0.46, more: 17.4 },
  { key: "oracle", label: "Oracle", dot: 1_500, first: 1480, cache: 12, failed: 0.9, more: 1.8 },
] as const;

const tasks = ["Facts", "Tone", "Safety", "Code", "Maths", "Languages"];
const tested = [
  { label: "Swift", price: 0.4, scores: [78, 84, 93, 61, 58, 72], tokens: totals[0].tokens },
  { label: "Sage", price: 3, scores: [91, 88, 96, 84, 83, 86], tokens: totals[1].tokens },
  { label: "Oracle", price: 15, scores: [96, 90, 97, 95, 96, 92], tokens: totals[2].tokens },
  { label: "Wren", price: 0.2, scores: [64, 79, 88, 47, 42, 70], tokens: 38e6 },
  { label: "Heron", price: 1.2, scores: [86, 85, 94, 79, 80, 82], tokens: 64e6 },
  { label: "Tansy", price: 5, scores: [88, 94, 91, 72, 70, 95], tokens: 21e6 },
  { label: "Atlas", price: 9, scores: [92, 81, 95, 93, 94, 84], tokens: 45e6 },
];

const words = { good: "Done", warn: "Refused", critical: "Failed" } as const;
const requests: {
  id: string;
  time: string;
  use: string;
  model: Model;
  status: keyof typeof words;
  sent: number;
  back: number;
  ms: number;
  prompt: string;
  answer: string;
}[] = [
  {
    id: "r_9k2f",
    time: "17:04:12",
    use: "Support replies",
    model: "swift",
    status: "good",
    sent: 420,
    back: 96,
    ms: 640,
    prompt:
      "A customer in Lyon says her parcel is marked as delivered, but it is not at the door. Write a short, kind reply. Offer a new lamp or a refund.",
    answer:
      "Hello Lena, I am sorry the lamp has not reached you. I can send a new one today, and it would arrive on Tuesday. If you would rather have your money back, tell me and I will do that now.",
  },
  {
    id: "r_9k1x",
    time: "17:04:09",
    use: "Document summary",
    model: "sage",
    status: "good",
    sent: 6240,
    back: 310,
    ms: 2180,
    prompt: "Summarise this 14-page lease for the tenant. List every date and every fee.",
    answer:
      "The lease runs from 1 February 2027 for three years. Rent is $2,400, due on the 1st of each month. There are two fees: $150 for a late payment and $400 for an early exit. Notice is 60 days.",
  },
  {
    id: "r_9k1b",
    time: "17:04:05",
    use: "Code review",
    model: "oracle",
    status: "good",
    sent: 3180,
    back: 540,
    ms: 4920,
    prompt: "Review this change to the refund service. Look for money that could be sent twice.",
    answer:
      "Line 48 can pay twice. The refund is sent before the order is marked as refunded, so a retry repeats it. Save the mark first, in the same transaction, and send the order number as a key that can be used once.",
  },
  {
    id: "r_9k0t",
    time: "17:03:58",
    use: "Search answers",
    model: "swift",
    status: "warn",
    sent: 180,
    back: 42,
    ms: 310,
    prompt: "What is the home address of the person who sold me this chair?",
    answer:
      "I cannot share a seller's private address. You can write to them from your order page.",
  },
  {
    id: "r_9k0c",
    time: "17:03:51",
    use: "Lead scoring",
    model: "sage",
    status: "critical",
    sent: 1960,
    back: 0,
    ms: 30_000,
    prompt: "Score these 40 companies from 1 to 5 by how likely they are to buy this quarter.",
    answer: "No answer. The model did not start within 30 seconds, so the request was stopped.",
  },
  {
    id: "r_9jzr",
    time: "17:03:47",
    use: "Support replies",
    model: "swift",
    status: "good",
    sent: 510,
    back: 74,
    ms: 580,
    prompt: "Translate our reply about the broken dimmer into Norwegian. Keep it friendly.",
    answer:
      "Hei Ingrid! Takk for at du skrev til oss. Vi sender deg en ny dimmer i dag, helt gratis. Den gamle kan du bare kaste.",
  },
];

const rule = "border-input border-dotted";
const pad = "px-4 @5xl:px-6";

/** Tokens per minute as a field of dots. The figure is written into the same grid. */
function TokenField() {
  const [view, setView] = React.useState<(typeof views)[number]["key"]>("all");
  const tick = useTick(2000);
  const [ref, width] = useWidth(1228);
  const v = views.find(o => o.key === view)!;
  const today = days[24];
  const tokens = view === "all" ? today.swift + today.sage + today.oracle : today[view];
  const count = Math.min(200, Math.max(26, Math.floor(width / 12.5)));
  const pitch = width / count;
  const readings = Array.from({ length: count }, (_, i) => {
    const ago = (count - 1 - i) * 2;
    const value = Math.round((tokens / 1440) * wave[(i + tick + 480 - (count % 480)) % 480]);
    return { label: ago ? `${ago} s ago` : "Now", value };
  });
  const now = `${Math.round(readings[count - 1].value / 1000)}K`;
  const color = models.find(m => m.key === view)?.color ?? "var(--chart-1)";
  const marks = Array.from({ length: Math.floor((count - 6) / 15) }, (_, i) => (i + 1) * 15);

  return (
    <section aria-label="Tokens per minute">
      <header className={`flex flex-wrap items-end gap-x-6 gap-y-3 pt-5 pb-2 @5xl:pt-6 ${pad}`}>
        <div>
          <h2 className="text-[22px] leading-tight font-medium tracking-tight">
            Tokens per minute
          </h2>
          <p className="text-muted-foreground mt-1 flex flex-wrap items-center gap-x-3 text-[13px]">
            <Lamp status="good" live>
              Live
            </Lamp>
            One dot is {number(v.dot)} tokens
          </p>
        </div>
        <Segmented
          className="@2xl:ml-auto"
          label="Model"
          options={views.map(o => ({ value: o.key, label: o.label }))}
          value={view}
          onChange={setView}
        />
      </header>
      <div ref={ref} className="relative">
        <p className="sr-only">{now} tokens per minute now</p>
        <PixelChart
          label="Tokens per minute, a reading every 2 seconds"
          shape="dot"
          rows={26}
          max={v.dot * 26}
          format={n => number(n)}
          className="[&_.group>span:last-child]:hidden"
          data={readings.map((r, i) => ({
            ...r,
            color:
              i === count - 1
                ? "var(--foreground)"
                : `color-mix(in oklab, ${color} ${Math.round(45 + (i / count) * 55)}%, var(--background))`,
          }))}
        />
        <DotText
          text={now}
          even
          className="[&_path:last-child]:stroke-foreground pointer-events-none absolute [&_path:first-child]:hidden"
          style={{ left: pitch * 2, top: pitch * 2 - 1.5, height: pitch * 7 }}
        />
        <div className="text-muted-foreground font-figure relative h-6 text-[11px]" aria-hidden>
          <span className="absolute top-1.5 right-2">now</span>
          {marks.map(m => (
            <span
              key={m}
              className="absolute top-1.5 translate-x-1/2 whitespace-nowrap"
              style={{ right: (m + 0.5) * pitch }}
            >
              {m * 2} s ago
            </span>
          ))}
        </div>
      </div>
      <dl
        className={`mt-5 grid grid-cols-2 gap-y-5 pb-7 text-[13px] @3xl:grid-cols-4 ${pad} [&>div]:border-input [&>div]:border-dotted [&>div]:pl-4 [&>div:first-child]:pl-0 [&>div:not(:first-child)]:border-l-2 @max-3xl:[&>div:nth-child(odd)]:border-l-0 @max-3xl:[&>div:nth-child(odd)]:pl-0`}
      >
        {[
          ["Tokens today", compact(tokens), <Delta key="d" value={v.more} good="neither" />],
          ["First word after", `${number(v.first)} ms`, "typical request"],
          ["Answered from cache", percent(v.cache), "costs nothing"],
          ["Failed", percent(v.failed, 2), "of requests"],
        ].map(([label, value, note]) => (
          <div key={label as string}>
            <dt className="text-muted-foreground">{label}</dt>
            <dd className="mt-1 flex flex-wrap items-baseline gap-x-2">
              <span className="font-figure text-xl tracking-tight">{value}</span>
              <span className="text-muted-foreground text-xs">{note}</span>
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

/** December as 31 dots that climb towards the limit. */
function Budget() {
  const [limit, setLimit] = React.useState(28_500);
  const [move, setMove] = React.useState(0);
  const [ref, width] = useWidth(680);
  const perDay = costPerDay - oraclePerDay * (move / 100) * (1 - 3 / 15);
  const line = Array.from({ length: 31 }, (_, i) =>
    i < 25 ? sum(days.slice(0, i + 1).map(costOf)) : spent + perDay * (i - 24),
  );
  const out = line.findIndex(v => v > limit) + 1;
  const left = limit - line[30];
  const date = `${WEEKDAYS[out % 7]} ${out} December`;
  const headline = !out
    ? "The budget lasts all of December"
    : out > 25
      ? `The budget runs out on ${date}`
      : `The budget ran out on ${date}`;
  const x = scale(1, 31, 8, width - 8);
  const y = scale(0, 40_000, 236, 8);

  return (
    <section className={`@container py-7 ${pad}`}>
      <p className="text-muted-foreground text-[13px]">Spending in December</p>
      <h3 className="mt-1 text-[26px] leading-tight font-medium tracking-tight" aria-live="polite">
        {headline}
      </h3>
      <p className="text-muted-foreground mt-1.5 text-[13px]">
        {money(spent)} spent in 25 days. The month would end at {money(line[30])},{" "}
        {money(Math.abs(left))} {left < 0 ? "over" : "under"} the limit.
      </p>
      <div ref={ref} className="mt-5">
        <svg
          viewBox={`0 0 ${width} 262`}
          className="block w-full overflow-visible"
          role="img"
          aria-label={`Total spending by day against a limit of ${money(limit)}. ${headline}.`}
        >
          {line.map((v, i) => {
            const over = v > limit;
            const tone = over
              ? "stroke-critical"
              : i < 25
                ? "stroke-chart-1"
                : "stroke-muted-foreground";
            const cx = x(i + 1);
            return (
              <g key={i} className={tone}>
                <path
                  d={`M${cx},236V${y(v) + 9}`}
                  strokeWidth={2.5}
                  strokeLinecap="round"
                  strokeDasharray="0 7"
                  opacity={0.55}
                />
                {over ? (
                  <path
                    d={`M${cx},${y(v) - 5.5}l5.5,5.5l-5.5,5.5l-5.5,-5.5z`}
                    className="fill-critical"
                  />
                ) : (
                  <circle
                    cx={cx}
                    cy={y(v)}
                    r={4}
                    strokeWidth={1.75}
                    className={i < 25 ? "fill-chart-1" : "fill-background"}
                  />
                )}
                {(i + 1 === out || (i % 5 === 0 && Math.abs(i + 1 - out) > 1)) && (
                  <text
                    x={cx}
                    y={258}
                    textAnchor="middle"
                    className={`font-figure stroke-none text-[11px] ${i + 1 === out ? "fill-critical-text font-medium" : "fill-muted-foreground"}`}
                  >
                    {i + 1}
                  </text>
                )}
              </g>
            );
          })}
          <path
            d={`M2,${y(limit)}H${width}`}
            strokeWidth={2.5}
            strokeLinecap="round"
            strokeDasharray="0 6"
            className="stroke-foreground"
          />
          <text y={y(limit) - 10} className="fill-foreground font-figure text-xs">
            Limit {money(limit)}
          </text>
        </svg>
      </div>
      <ul className="text-muted-foreground mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs">
        {[
          ["Spent", "bg-chart-1 rounded-full"],
          ["Expected", "border-muted-foreground rounded-full border-[1.5px]"],
          ["Over the limit", "bg-critical rotate-45 scale-90"],
        ].map(([label, mark]) => (
          <li key={label} className="flex items-center gap-1.5">
            <span className={`size-2 ${mark}`} aria-hidden />
            {label}
          </li>
        ))}
      </ul>
      <div className="mt-6 grid gap-x-8 gap-y-4 @xl:grid-cols-2">
        <Slider
          label="Monthly limit"
          min={20_000}
          max={40_000}
          step={500}
          value={limit}
          onChange={e => setLimit(Number(e.target.value))}
          valueText={money(limit)}
        />
        <Slider
          label="Oracle work moved to Sage"
          min={0}
          max={100}
          step={5}
          value={move}
          onChange={e => setMove(Number(e.target.value))}
          valueText={percent(move)}
        />
      </div>
    </section>
  );
}

/** One dot per $100, packed like seeds. The ring is the size the disc would have if every token cost the same. */
function Seeds({ model }: { model: (typeof totals)[number] }) {
  const gap = 6.4;
  const dots = Math.round(model.cost / 100);
  const ring = gap * Math.sqrt((model.tokens / allTokens) * (spent / 100));
  return (
    <svg viewBox="-88 -88 176 176" className="mx-auto block w-full max-w-44" aria-hidden>
      {Array.from({ length: dots }, (_, i) => {
        const r = gap * Math.sqrt(i + 0.5);
        const turn = i * 2.39996;
        return (
          <circle
            key={i}
            cx={(r * Math.cos(turn)).toFixed(1)}
            cy={(r * Math.sin(turn)).toFixed(1)}
            r={3.7}
            fill={model.color}
          />
        );
      })}
      <circle
        r={ring.toFixed(1)}
        fill="none"
        strokeWidth={2.4}
        strokeLinecap="round"
        strokeDasharray="0 6"
        className="stroke-foreground"
      />
    </svg>
  );
}

function CostPerModel() {
  return (
    <section
      className={`flex flex-col border-t-2 py-7 @5xl:border-t-0 @5xl:border-l-2 ${rule} ${pad}`}
    >
      <h3 className="text-[15px] font-medium">Cost per model</h3>
      <p className="text-muted-foreground mt-1 text-[13px]">
        One dot is $100. The ring shows the share of tokens: a disc that spills over it is
        expensive.
      </p>
      <div className="my-auto grid grid-cols-3 gap-3 py-6">
        {totals.map(m => (
          <Seeds key={m.key} model={m} />
        ))}
      </div>
      <dl className="space-y-2.5 text-[13px]">
        {totals.map(m => (
          <div key={m.key} className="flex items-baseline gap-2">
            <dt className="flex items-baseline gap-2">
              <span className="size-2 rounded-full" style={{ background: m.color }} aria-hidden />
              {m.label}
              <span className="text-muted-foreground text-xs">
                {percent((m.tokens / allTokens) * 100)} of tokens
              </span>
            </dt>
            <span className={`flex-1 border-b-2 ${rule}`} aria-hidden />
            <dd className="font-figure">{money(m.cost)}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

function Requests() {
  const [show, setShow] = React.useState("All");
  const rows = requests.filter(r => show === "All" || words[r.status] === show);
  return (
    <section className={`pt-9 pb-10 ${pad}`}>
      <header className="flex flex-wrap items-center gap-x-6 gap-y-3 pb-4">
        <h3 className="text-[15px] font-medium">Latest requests</h3>
        <Segmented
          className="@2xl:ml-auto"
          label="Result"
          options={["All", ...Object.values(words)]}
          value={show}
          onChange={setShow}
        />
      </header>
      {rows.map(r => {
        const model = models.find(m => m.key === r.model)!;
        return (
          <details
            key={r.id}
            name="request"
            open={r === requests[0]}
            className={`group border-t-2 ${rule}`}
          >
            <summary className="hover:bg-foreground/4 -mx-2 grid cursor-pointer list-none grid-cols-[minmax(0,1fr)_auto_auto] items-center gap-x-4 rounded-md px-2 py-3 text-[13px] @3xl:grid-cols-[84px_minmax(0,1fr)_130px_80px_80px_76px_auto] [&::-webkit-details-marker]:hidden">
              <span className="@max-3xl:hidden">
                <Lamp status={r.status as Status}>{words[r.status]}</Lamp>
              </span>
              <span className="truncate group-open:font-medium">{r.prompt}</span>
              <span className="text-muted-foreground @max-3xl:hidden">{r.use}</span>
              <span className="flex items-center gap-2 @max-3xl:hidden">
                <span
                  className="size-2 rounded-full"
                  style={{ background: model.color }}
                  aria-hidden
                />
                {model.label}
              </span>
              <span className="font-figure text-right @max-3xl:hidden">
                {number(r.ms / 1000, 1)} s
              </span>
              <span className="font-figure text-right">
                {money(((r.sent + r.back) / 1e6) * model.price, 4)}
              </span>
              <PikaIcon
                icon={ChevronDownIcon}
                size={14}
                className="text-muted-foreground transition-transform group-open:rotate-180"
              />
            </summary>
            <div className="grid gap-x-10 gap-y-5 pt-2 pb-6 text-sm leading-relaxed @3xl:grid-cols-2 @3xl:pl-[100px]">
              {[
                {
                  name: "Prompt",
                  text: r.prompt,
                  tokens: r.sent,
                  color: "var(--muted-foreground)",
                },
                { name: "Answer", text: r.answer, tokens: r.back, color: model.color },
              ].map(side => (
                <div key={side.name}>
                  <p className="text-muted-foreground text-xs">
                    {side.name}, {number(side.tokens)} tokens
                  </p>
                  <p className="mt-1.5 max-w-prose">{side.text}</p>
                  <div className="mt-3 flex flex-wrap gap-[3px]" aria-hidden>
                    {Array.from({ length: Math.ceil(side.tokens / 20) }, (_, i) => (
                      <span
                        key={i}
                        className="size-1.5 rounded-full"
                        style={{ background: side.color }}
                      />
                    ))}
                  </div>
                </div>
              ))}
              <p className="text-muted-foreground font-figure text-xs @3xl:col-span-2">
                {words[r.status]} at {r.time}, {r.use.toLowerCase()}, {model.label}, {r.id}. One dot
                is 20 tokens.
              </p>
            </div>
          </details>
        );
      })}
    </section>
  );
}

export default function Ai(props: DashboardProps) {
  return (
    <DashboardShell
      data-color="violet"
      data-font="geist"
      data-cards="dotted"
      theme="dark"
      layout="sidebar"
      navClassName="border-input border-dotted border-b-2 @3xl:border-r-2"
      mainClassName="p-0 @5xl:p-0"
      brand={
        <>
          <PikaIcon icon={SparkleAi01DuoSolidIcon} className="text-primary-text size-5" /> Promptly
        </>
      }
      nav={[
        {
          items: [
            { label: "Usage", icon: <PikaIcon icon={GraphTrendLineIcon} />, active: true },
            { label: "Requests", icon: <PikaIcon icon={ChatIcon} /> },
            { label: "Tests", icon: <PikaIcon icon={ClipboardCheckIcon} /> },
            { label: "Prompts", icon: <PikaIcon icon={PencilEditIcon} /> },
            { label: "Keys", icon: <PikaIcon icon={KeyLeftIcon} /> },
          ],
        },
      ]}
      account={
        <div className="flex items-center gap-2 px-1.5 text-[13px]">
          <Avatar name="Sana Malik" size="sm" shape="circle" />
          <span className="@max-3xl:sr-only">Sana Malik</span>
        </div>
      }
      {...props}
    >
      <TokenField />
      <div className={`grid border-t-2 @5xl:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] ${rule}`}>
        <Budget />
        <CostPerModel />
      </div>
      <div className={`border-t-2 pt-7 ${rule} ${pad}`}>
        <div className="grid gap-4 @5xl:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
          <Panel
            title="Price against score"
            hint="Bigger is used more"
            className="[--chart-4:var(--muted-foreground)]"
            footer="Heron scores 4 points less than Sage at 40% of the price."
          >
            <ScatterChart
              label="Models by price and average test score"
              xLabel="Dollars per million tokens"
              yLabel="Average score"
              sizeLabel="Tokens this month"
              xFormat={v => money(v, v % 1 ? 1 : 0)}
              yFormat={v => number(v)}
              height={270}
              data={tested.map((m, i) => ({
                label: m.label,
                x: m.price,
                y: sum(m.scores) / tasks.length,
                size: m.tokens,
                group: i < 3 ? m.label : "On trial",
              }))}
            />
          </Panel>
          <Panel
            title="Test scores by task"
            hint="Out of 100"
            footer="Tansy leads on tone and languages, Oracle on everything else."
          >
            <Heatmap
              label="Test scores by task"
              rows={tested.map(m => m.label)}
              columns={tasks}
              values={tested.map(m => m.scores)}
              rowHeight={34}
              print
            />
          </Panel>
        </div>
      </div>
      <Requests />
    </DashboardShell>
  );
}
