"use client";

import * as React from "react";
import { PikaIcon } from "@pikaicons/react";
import {
  ArrowUpIcon,
  ChatIcon,
  CoffeeCup01Icon,
  DatabaseIcon,
  GridDashboard02Icon,
  MultipleCrossCancelIcon,
  PlusIcon,
  Settings01Icon,
} from "@pikaicons/core-free";
import { money, moneyShort, number, sum } from "@/lib/dashlet";
import { cn } from "@/lib/utils";
import { AnswerCard, type AnswerCardProps } from "@/components/dashlet/answer-card";
import { AvatarGroup } from "@/components/dashlet/avatar";
import { BarChart } from "@/components/dashlet/bar-chart";
import { BarList } from "@/components/dashlet/bar-list";
import { Button } from "@/components/dashlet/button";
import { Composer } from "@/components/dashlet/composer";
import { DashboardShell, type DashboardProps } from "@/components/dashlet/dashboard-shell";
import { LineChart } from "@/components/dashlet/line-chart";
import { Panel } from "@/components/dashlet/panel";
import { Segmented } from "@/components/dashlet/segmented";
import { Switch } from "@/components/dashlet/switch";
import { Textarea } from "@/components/dashlet/textarea";
import { useWorkspacePages } from "@/components/dashlet/workspace-pages";

const grey = "color-mix(in oklab, var(--muted-foreground) 45%, var(--card))";
/* Takings per day, this week and the one before. */
const week = [
  ["Mon", 19_800, 18_900],
  ["Tue", 19_200, 18_600],
  ["Wed", 20_100, 19_400],
  ["Thu", 21_400, 20_300],
  ["Fri", 23_600, 22_700],
  ["Sat", 24_900, 23_100],
  ["Sun", 17_200, 16_000],
].map(([day, now, before]) => ({ day: String(day), now: Number(now), before: Number(before) }));
/* Takings from 1 to 24 December against the same days of last year. */
const bars = [
  { bar: "Airport", change: 8_500 },
  { bar: "Market", change: 6_300 },
  { bar: "Harbour", change: 6_100 },
  { bar: "Old Town", change: 4_600 },
  { bar: "Hospital", change: 2_500 },
  { bar: "Library", change: -2_700 },
  { bar: "Station", change: -3_400 },
  { bar: "University", change: -9_200 },
];
const university = [
  { days: "1 to 6 Dec", now: 15_400, before: 15_600 },
  { days: "7 to 13 Dec", now: 14_900, before: 15_200 },
  { days: "14 to 20 Dec", now: 7_200, before: 14_600 },
  { days: "21 to 24 Dec", now: 5_200, before: 6_500 },
];
const waste = [
  { label: "Cinnamon buns", value: 412 },
  { label: "Rye rolls", value: 268 },
  { label: "Almond croissants", value: 154 },
  { label: "Carrot cake", value: 96 },
  { label: "Oat cookies", value: 61 },
];
const years = [
  { key: "now", label: "2026" },
  { key: "before", label: "2025", color: grey },
];
const total = (key: "now" | "before") => sum(week.map(d => d[key]));

/** One line per bar: ahead to the right, behind to the left. */
const Changes = () => (
  <ul className="space-y-1.5 text-[13px]">
    {bars.map(({ bar, change }) => (
      <li key={bar} className="grid grid-cols-[5rem_1fr_4rem] items-center gap-3">
        {bar}
        <span className="relative h-4 before:absolute before:inset-y-[-3px] before:left-1/2 before:border-l">
          <span
            className={cn(
              "absolute inset-y-0.5",
              change < 0 ? "bg-chart-1 rounded-l-sm" : "rounded-r-sm",
            )}
            style={{
              [change < 0 ? "right" : "left"]: "50%",
              width: `${Math.abs(change) / 200}%`,
              background: change < 0 ? undefined : grey,
            }}
          />
        </span>
        <span className="font-figure text-right">
          {change > 0 && "+"}
          {money(change)}
        </span>
      </li>
    ))}
  </ul>
);

/* The prepared answers. With a model behind it, each of these is what it sends back. */
interface Answer extends Pick<AnswerCardProps, "answer" | "sources" | "method" | "query"> {
  /* Heading in the report. */
  short: string;
  chart: (height: number) => React.ReactNode;
}
const tills = (rows: number) => ({ name: "till_receipts", rows, updated: "today, 05:30" });
const answers: Record<string, Answer> = {
  "How did last week go?": {
    short: "Takings, 14 to 20 December",
    answer: `Better than the week before: ${money(total("now"))}, up ${money(total("now") - total("before"))}. Every day was ahead, Saturday most of all.`,
    sources: [tills(31_240)],
    method:
      "All receipts of the eight bars, with refunds taken off and without tax. The week runs from Monday to Sunday.",
    query: `select day, sum(amount - refund) as takings
from till_receipts
where day between '2026-12-07' and '2026-12-20'
group by day
order by day`,
    chart: height => (
      <LineChart
        label="Takings per day"
        data={week}
        x="day"
        series={[
          { key: "now", label: "14 to 20 Dec" },
          { key: "before", label: "7 to 13 Dec", color: grey },
        ]}
        format={v => money(v)}
        axisFormat={moneyShort}
        height={height}
      />
    ),
  },
  "Which bars sell less than last December?": {
    short: "December against last year",
    answer:
      "Three of eight. University, Station and Library are $15,300 behind together, and the other five are $28,000 ahead.",
    sources: [tills(214_600), { name: "bars", rows: 8, updated: "1 December" }],
    method:
      "Takings from 1 to 24 December in both years, without tax. All eight bars were open in both years.",
    query: `select b.name, sum(r.amount) filter (where r.year = 2026)
  - sum(r.amount) filter (where r.year = 2025) as change
from till_receipts r join bars b on b.id = r.bar_id
where r.month = 12 and r.day_of_month <= 24
group by b.name`,
    chart: () => <Changes />,
  },
  "Why is University down?": {
    short: "University, week by week",
    answer:
      "Lectures ended on 11 December, a week earlier than last year. Until then the bar was almost level.",
    sources: [tills(19_870), { name: "opening_calendar", rows: 62, updated: "2 November" }],
    method:
      "Takings of the University bar in four parts of December, laid beside the term dates in the opening calendar.",
    query: `select period, year, sum(amount) as takings
from till_receipts
where bar_id = 'university' and month = 12
group by period, year`,
    chart: height => (
      <BarChart
        label="Takings of the University bar"
        data={university}
        x="days"
        series={years}
        format={v => money(v)}
        axisFormat={moneyShort}
        height={height}
      />
    ),
  },
  "What should we bake less of?": {
    short: "Thrown away last week",
    answer: `Cinnamon buns. They were ${number(waste[0].value)} of the ${number(sum(waste.map(w => w.value)))} pieces thrown away last week, most of them baked after 15:00.`,
    sources: [{ name: "waste_log", rows: 1_120, updated: "today, 05:30" }],
    method:
      "Pieces written into the waste log at closing time, 14 to 20 December. Bars that forgot a day are counted with what they wrote down.",
    query: `select product, sum(pieces) as thrown_away
from waste_log
where day between '2026-12-14' and '2026-12-20'
group by product
order by thrown_away desc`,
    chart: () => <BarList items={waste} share />,
  },
};
const questions = Object.keys(answers);

/* Earlier conversations. */
const history = [
  { id: 1, title: "Monday report", when: "Today", asked: [questions[0]] },
  { id: 2, title: "Buns and rolls", when: "Yesterday", asked: [questions[3]] },
  { id: 3, title: "December so far", when: "Tuesday", asked: questions.slice(1, 3) },
];
/** Shows how the first answer was worked out from the start. */
const unfold = (card: HTMLElement | null) =>
  card?.querySelector("details")?.setAttribute("open", "");

export default function Assistant(props: DashboardProps) {
  const pages = useWorkspacePages({
    name: "Lucia Vega",
    email: "lucia@halden.example",
    company: "Halden Coffee",
  });
  const [chats, setChats] = React.useState(history);
  const [chatId, setChatId] = React.useState(1);
  const [busy, setBusy] = React.useState(false);
  const [pins, setPins] = React.useState([questions[0]]);
  const [pane, setPane] = React.useState<"ask" | "report">("ask");
  const [weekly, setWeekly] = React.useState(true);
  const timer = React.useRef<ReturnType<typeof setTimeout>>(undefined);
  const end = React.useRef<HTMLDivElement>(null);

  const chat = chats.find(c => c.id === chatId)!;
  const setAsked = (asked: string[]) =>
    setChats(
      chats.map(c =>
        c.id === chatId ? { ...c, asked, title: c.asked.length ? c.title : asked[0] } : c,
      ),
    );
  const stop = () => {
    clearTimeout(timer.current);
    setBusy(false);
  };
  const ask = (text: string) => {
    /* Asking again moves the answer to the end. */
    setAsked([...chat.asked.filter(q => q !== text), text]);
    setBusy(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setBusy(false), 1100);
    setTimeout(() => end.current?.scrollIntoView({ block: "nearest", behavior: "smooth" }), 60);
  };
  const show = (id: number) => {
    stop();
    setChatId(id);
  };
  const pin = (q: string) => setPins(pins.includes(q) ? pins.filter(p => p !== q) : [...pins, q]);
  const raise = (i: number) =>
    setPins([...pins.slice(0, i - 1), pins[i], pins[i - 1], ...pins.slice(i + 1)]);

  return (
    <DashboardShell
      data-color="green"
      data-font="figtree"
      data-cards="line"
      layout="rail"
      navLook="line"
      mark="soft"
      mainClassName="flex flex-col p-0 @3xl:h-dvh @3xl:flex-none @5xl:p-0"
      brand={
        <>
          <span className="bg-primary text-primary-foreground grid size-7 place-items-center rounded-sm">
            <PikaIcon icon={CoffeeCup01Icon} size={16} aria-hidden />
          </span>
          <span>Halden Coffee</span>
        </>
      }
      nav={pages.nav({ Settings: "settings" }, [
        {
          items: [
            { label: "Ask", icon: <PikaIcon icon={ChatIcon} />, active: true },
            { label: "Reports", icon: <PikaIcon icon={GridDashboard02Icon} /> },
            { label: "Data", icon: <PikaIcon icon={DatabaseIcon} /> },
            { label: "Settings", icon: <PikaIcon icon={Settings01Icon} /> },
          ],
        },
      ])}
      {...pages.frame}
      {...props}
    >
      <Segmented
        label="Show"
        size="md"
        className="m-3 mb-0 flex shrink-0 @5xl:hidden"
        value={pane}
        onChange={setPane}
        options={[
          { value: "ask", label: "Ask" },
          { value: "report", label: `Monday report (${pins.length})` },
        ]}
      />
      <div className="grid min-h-0 flex-1 *:min-h-0 @3xl:grid-rows-[minmax(0,1fr)] @5xl:grid-cols-[minmax(0,1fr)_23rem] @6xl:grid-cols-[13rem_minmax(0,1fr)_25rem]">
        <nav
          aria-label="Earlier questions"
          className="hidden overflow-y-auto border-r p-3 text-[13px] @6xl:block"
        >
          <Button
            variant="secondary"
            className="mb-4 w-full"
            disabled={!chat.asked.length}
            onClick={() => {
              const id = chats.length + 1;
              setChats([{ id, title: "New question", when: "Now", asked: [] }, ...chats]);
              show(id);
            }}
          >
            <PikaIcon icon={PlusIcon} /> New question
          </Button>
          <ul className="space-y-0.5">
            {chats.map(c => (
              <li key={c.id}>
                <button
                  type="button"
                  aria-current={c.id === chatId || undefined}
                  onClick={() => show(c.id)}
                  className="hover:bg-foreground/5 aria-[current]:bg-foreground/7 w-full rounded-md px-2.5 py-2 text-left"
                >
                  <span className="block truncate font-medium">{c.title}</span>
                  <span className="text-muted-foreground text-xs">{c.when}</span>
                </button>
              </li>
            ))}
          </ul>
        </nav>

        <section
          aria-label="Questions and answers"
          className={cn("flex min-w-0 flex-col", pane === "report" && "@max-5xl:hidden")}
        >
          <div className="min-h-0 flex-1 overflow-y-auto">
            <div className="mx-auto max-w-2xl space-y-5 p-4 @5xl:p-6">
              {!chat.asked.length && (
                <div className="pt-10 pb-4">
                  <h2 className="text-[22px] leading-tight font-medium tracking-tight">
                    What do you want to know?
                  </h2>
                  <p className="text-muted-foreground mt-1 text-[13px]">
                    Ask about takings, products, waste and opening hours of the eight bars.
                  </p>
                </div>
              )}
              {chat.asked.map((q, i) => {
                const found = answers[q];
                const loading = busy && i === chat.asked.length - 1;
                if (!found)
                  return (
                    <Panel key={q} title={q}>
                      <p className="text-[13px] text-pretty">
                        This preview only has prepared answers, so it cannot work this one out.
                        Connect a model and your data, or try one of the questions below.
                      </p>
                    </Panel>
                  );
                const { chart, answer, sources, method, query } = found;
                return (
                  <AnswerCard
                    key={q}
                    ref={q === questions[0] ? unfold : undefined}
                    question={q}
                    answer={answer}
                    sources={sources}
                    method={method}
                    query={query}
                    loading={loading}
                    pinned={pins.includes(q)}
                    onPin={() => pin(q)}
                    followUps={
                      i === chat.asked.length - 1
                        ? questions.filter(next => !chat.asked.includes(next)).slice(0, 2)
                        : []
                    }
                    onAsk={ask}
                  >
                    {chart(210)}
                  </AnswerCard>
                );
              })}
              <div ref={end} />
            </div>
          </div>
          <div className="bg-background sticky bottom-0 border-t px-4 pt-3 pb-3 @5xl:px-6">
            <div className="mx-auto max-w-2xl">
              <Composer
                placeholder="Ask about your bars"
                context={[
                  { id: "tills", kind: "table", label: "Tills" },
                  { id: "waste", kind: "table", label: "Waste log" },
                  { id: "range", kind: "range", label: "Until 24 December" },
                ]}
                suggestions={chat.asked.length ? [] : questions}
                busy={busy}
                onSend={ask}
                onStop={() => {
                  stop();
                  setAsked(chat.asked.slice(0, -1));
                }}
              />
              <p className="text-muted-foreground mt-2 text-center text-xs text-pretty">
                Sample: {questions.length} answers are prepared. Connect a model to ask anything.
              </p>
            </div>
          </div>
        </section>

        <aside
          aria-label="Monday report"
          className={cn(
            "bg-tray flex flex-col overflow-y-auto @5xl:border-l",
            pane === "ask" && "@max-5xl:hidden",
          )}
        >
          <header className="space-y-3 p-4 pb-0 text-[13px]">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="text-lg leading-tight font-medium tracking-tight">Monday report</h2>
                <p className="text-muted-foreground mt-0.5 text-xs">For 28 December</p>
              </div>
              <AvatarGroup names={["Lucia Vega", "Omar Haddad", "Sana Malik"]} />
            </div>
            <Textarea
              aria-label="Introduction"
              rows={2}
              defaultValue="Good week before the holidays. Please look at the buns before Tuesday."
            />
          </header>
          <ol className="flex-1 space-y-3 p-4">
            {pins.map((q, i) => (
              <li key={q}>
                <Panel
                  title={answers[q].short}
                  action={
                    <>
                      {i > 0 && (
                        <Button
                          size="icon-sm"
                          variant="ghost"
                          aria-label={`Move ${answers[q].short} up`}
                          onClick={() => raise(i)}
                        >
                          <PikaIcon icon={ArrowUpIcon} />
                        </Button>
                      )}
                      <Button
                        size="icon-sm"
                        variant="ghost"
                        aria-label={`Take ${answers[q].short} off the report`}
                        onClick={() => pin(q)}
                      >
                        <PikaIcon icon={MultipleCrossCancelIcon} />
                      </Button>
                    </>
                  }
                >
                  <p className="mb-3 text-[13px] text-pretty">{answers[q].answer}</p>
                  {answers[q].chart(140)}
                </Panel>
              </li>
            ))}
            <li className="text-muted-foreground rounded-lg border border-dashed px-4 py-5 text-center text-xs text-pretty">
              {pins.length
                ? "Pin another answer to add it here"
                : "The report is empty. Pin an answer to start it."}
            </li>
          </ol>
          <footer className="bg-tray sticky bottom-0 flex items-center justify-between gap-3 border-t px-4 py-3 text-[13px]">
            <span className="text-muted-foreground text-xs">
              {weekly ? "Goes to 3 people at 08:00" : "Stays a draft"}
            </span>
            <Switch
              label="Send every Monday"
              checked={weekly}
              onChange={() => setWeekly(!weekly)}
            />
          </footer>
        </aside>
      </div>
    </DashboardShell>
  );
}
