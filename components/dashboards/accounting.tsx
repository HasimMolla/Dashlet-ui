"use client";

import * as React from "react";
import { money, moneyShort, number, sum } from "@/lib/dashlet";
import { cn } from "@/lib/utils";
import { BarList } from "@/components/dashlet/bar-list";
import { Button } from "@/components/dashlet/button";
import { DashboardShell, type DashboardProps } from "@/components/dashlet/dashboard-shell";
import { Lamp } from "@/components/dashlet/lamp";
import { Panel } from "@/components/dashlet/panel";
import { Segmented } from "@/components/dashlet/segmented";
import { WaterfallChart } from "@/components/dashlet/waterfall-chart";
import { useWorkspacePages } from "@/components/dashlet/workspace-pages";

/* This period, the one before it and the budget, in thousands of dollars. */
type Figures = [now: number, before: number, budget: number];
type Line = [label: string, month: Figures, quarter: Figures, year: Figures, note?: number];

const income: Line[] = [
  ["Subscriptions", [880, 846, 860], [2538, 2301, 2490], [8912, 7015, 8700]],
  ["Services", [121, 88, 100], [305, 268, 290], [1104, 1020, 1100], 1],
  ["Hardware", [67, 52, 70], [160, 171, 190], [642, 590, 700]],
];
const direct: Line[] = [
  ["Hosting", [-112, -103, -100], [-313, -282, -295], [-1088, -861, -1040], 2],
  ["Support team", [-76, -74, -78], [-224, -216, -228], [-861, -744, -880]],
  ["Parts", [-35, -28, -36], [-85, -92, -100], [-341, -318, -370]],
];
const running: Line[] = [
  ["Salaries", [-404, -398, -410], [-1194, -1131, -1210], [-4478, -3890, -4560]],
  ["Marketing", [-118, -104, -95], [-310, -264, -285], [-1089, -902, -1040], 3],
  ["Offices", [-36, -36, -36], [-108, -108, -108], [-432, -420, -432]],
  ["Software", [-31, -29, -28], [-87, -81, -84], [-325, -287, -320]],
  ["Travel", [-8, -14, -15], [-31, -38, -45], [-131, -142, -160]],
];
const notes = [
  "Services: two weeks of training for Harbor Foods were billed in December.",
  "Hosting: the second data centre opened in October.",
  "Marketing: the autumn campaign ran four weeks longer than planned.",
];

/* `at` is the place of the period in a line. */
const periods = {
  Month: { at: 1, lead: "In December", now: "December", before: "November" },
  Quarter: { at: 2, lead: "From October to December", now: "Oct to Dec", before: "Jul to Sep" },
  Year: { at: 3, lead: "In 2026", now: "2026", before: "2025" },
} as const;
type Period = keyof typeof periods;
/* What moved cash apart from the profit. Every bridge ends at the same balance. */
const bridges = {
  Month: { from: "1 Dec", opening: 3490, owed: -21, tools: -15, tax: -12 },
  Quarter: { from: "1 Oct", opening: 3200, owed: -62, tools: -58, tax: -41 },
  Year: { from: "1 Jan", opening: 2900, owed: -214, tools: -486, tax: -423 },
};

const approvals = [
  { what: "Server contract, 1 year", who: "Ken Ito", amount: 84_000 },
  { what: "Trade fair stand", who: "Maya Osei", amount: 18_500 },
  { what: "Laptops for new starters", who: "Raj Patel", amount: 11_200 },
];
const unpaid = [
  { label: "Not due yet", value: 412 },
  { label: "1 to 30 days late", value: 186 },
  { label: "31 to 60 days late", value: 74 },
  { label: "61 to 90 days late", value: 31 },
  { label: "Over 90 days late", value: 22 },
];

/* Change and budget drop out of the statement when it gets narrow. */
const hide = ["", "", "hidden @lg:table-cell", "hidden @2xl:table-cell"];
const add = (at: 1 | 2 | 3, lines: Line[]) =>
  [0, 1, 2].map(i => sum(lines.map(l => l[at][i]))) as Figures;

interface RowProps {
  label: string;
  note?: number;
  figures: Figures;
  /** A sum gets a rule above it, the result also a double rule below. */
  kind?: "sum" | "result";
}

function Row({ label, note, figures: [now, before, budget], kind }: RowProps) {
  const result = kind === "result";
  return (
    <tr>
      <th scope="row" className="w-full text-left font-normal">
        <span
          className={cn(
            "flex items-baseline gap-2 py-1",
            result ? "font-display py-3 text-2xl/6" : kind ? "font-medium" : "pl-4",
          )}
        >
          <span className="whitespace-nowrap">
            {label}
            {note && <sup className="text-muted-foreground ml-0.5 text-[10px]">{note}</sup>}
          </span>
          {!kind && <span className="border-input min-w-2 flex-1 border-b border-dotted" />}
        </span>
      </th>
      {[now, before, now - before, budget].map((v, i) => (
        <td key={i} className={cn("font-figure pl-3 text-right @2xl:pl-7", hide[i])}>
          <span
            className={cn(
              "block min-w-16 py-1",
              kind && "border-foreground border-t",
              result && "border-b-[3px] border-double py-3 leading-6",
              i
                ? "text-muted-foreground"
                : result
                  ? "font-display text-2xl/6"
                  : kind && "font-medium",
            )}
          >
            {v < 0 && "("}
            {number(Math.abs(v))}
            <span className={cn(v >= 0 && "invisible")}>)</span>
          </span>
        </td>
      ))}
    </tr>
  );
}

export default function Accounting({ className, ...props }: DashboardProps) {
  const pages = useWorkspacePages({
    name: "Omar Haddad",
    email: "omar@tally.example",
    company: "Tally",
  });
  const [period, setPeriod] = React.useState<Period>("Month");
  const [signed, setSigned] = React.useState<string[]>([]);
  const [closed, setClosed] = React.useState(false);
  const waiting = approvals.length - signed.length;
  const { at, lead, now, before } = periods[period];
  const { from, opening, owed, tools, tax } = bridges[period];
  const total = add(at, income);
  const gross = add(at, [...income, ...direct]);
  const profit = add(at, [...income, ...direct, ...running]);
  const ahead = profit[0] - profit[2];
  const groups = [
    { name: "Income", lines: income, end: "Total income", figures: total },
    { name: "Cost of sales", lines: direct, end: "Gross profit", figures: gross },
    { name: "Running costs", lines: running, end: "Operating profit", figures: profit },
  ];

  return (
    <DashboardShell
      data-color="ink"
      data-font="editorial"
      data-cards="paper"
      layout="top"
      className={cn("bg-tray dark:bg-background", className)}
      mainClassName="@5xl:px-10 @5xl:pb-14"
      brand={<span className="font-display text-2xl/6">Tally</span>}
      nav={pages.nav({}, [
        {
          items: [
            { label: "Results", icon: null, active: true },
            { label: "Cash", icon: null },
            { label: "Approvals", icon: null, badge: waiting },
            { label: "Owed to us", icon: null },
            { label: "Banks", icon: null },
            { label: "Payroll", icon: null },
          ],
        },
      ])}
      {...pages.frame}
      {...props}
    >
      <div className="mx-auto max-w-[82rem]">
        <div className="flex flex-wrap-reverse items-start justify-between gap-x-4 pl-5 @2xl:pl-14">
          <Segmented
            label="Period"
            size="md"
            options={["Month", "Quarter", "Year"]}
            value={period}
            onChange={setPeriod}
            className="[&>label:not(:has(:checked))]:bg-foreground/5 relative z-10 -mb-px gap-1 rounded-none bg-transparent p-0 [&>label]:h-9 [&>label]:rounded-t-[3px] [&>label]:rounded-b-none [&>label]:px-5 [&>label]:-outline-offset-2"
          />
          <div className="flex gap-2 pb-3">
            <Button size="sm" variant="ghost" onClick={() => window.print()}>
              Print
            </Button>
            <Button size="sm" onClick={() => setClosed(!closed)}>
              {closed ? "Reopen" : "Close"} December
            </Button>
          </div>
        </div>

        <div className="grid items-start gap-7 @5xl:grid-cols-[minmax(0,1fr)_23rem]">
          <Panel className="p-5 shadow-[0_0_0_1px_var(--border),5px_5px_0_-1px_var(--card),5px_5px_0_0_var(--border),10px_10px_0_-1px_var(--card),10px_10px_0_0_var(--border),0_30px_40px_-24px_rgb(0_0_0/0.35)] @2xl:px-14 @2xl:pt-9 @2xl:pb-6">
            <div className="border-foreground flex justify-between gap-4 border-b-[3px] border-double pb-3 text-[13px]">
              <span className="font-medium">Koyo Robotics</span>
              <span className="text-muted-foreground" role="status">
                {closed ? "Final, closed on 25 December" : "Draft, closes on 5 January"}
              </span>
            </div>
            <h2 className="mt-9 text-[clamp(3rem,6cqw,5rem)] leading-[0.95] tracking-tight">
              Profit and loss
            </h2>
            <p className="font-display mt-5 max-w-[36rem] text-xl leading-snug @2xl:text-2xl">
              {lead} we took in {money(total[0] * 1000)} and kept {money(profit[0] * 1000)}. That is{" "}
              {Math.round((profit[0] / total[0]) * 100)} cents of every dollar, and{" "}
              {money(Math.abs(ahead) * 1000)} {ahead < 0 ? "less" : "more"} than planned.
            </p>

            <table className="mt-9 w-full text-sm">
              <caption className="sr-only">Profit and loss, {now}</caption>
              <thead>
                <tr className="text-muted-foreground text-xs">
                  <th className="pb-1 text-left font-normal">$ thousands</th>
                  {[now, before, "Change", "Budget"].map((name, i) => (
                    <th
                      key={name}
                      scope="col"
                      className={cn(
                        "pb-1 pl-3 text-right font-normal whitespace-nowrap @2xl:pl-7",
                        !i && "text-foreground font-medium",
                        hide[i],
                      )}
                    >
                      {name}
                    </th>
                  ))}
                </tr>
              </thead>
              {groups.map(g => (
                <tbody key={g.name}>
                  <tr>
                    <th
                      colSpan={5}
                      scope="rowgroup"
                      className="font-display pt-4 pb-1 text-left text-lg font-normal"
                    >
                      {g.name}
                    </th>
                  </tr>
                  {g.lines.map(l => (
                    <Row key={l[0]} label={l[0]} note={l[4]} figures={l[at]} />
                  ))}
                  <Row
                    label={g.end}
                    figures={g.figures}
                    kind={g.figures === profit ? "result" : "sum"}
                  />
                </tbody>
              ))}
            </table>

            <ol className="text-muted-foreground mt-10 grid gap-x-8 gap-y-3 text-xs @2xl:grid-cols-3">
              {notes.map((note, i) => (
                <li key={note} className="flex gap-2">
                  <span className="text-foreground">{i + 1}</span>
                  {note}
                </li>
              ))}
            </ol>
            <div className="text-muted-foreground mt-8 flex justify-between border-t pt-3 text-xs">
              <span>Prepared by Omar Haddad, 25 December 2026</span>
              <span>1 of 4</span>
            </div>
          </Panel>

          <div className="grid gap-7 @2xl:grid-cols-2 @5xl:grid-cols-1 [&_h3]:text-xl">
            <Panel
              title="From profit to cash"
              style={
                {
                  "--chart-1": "color-mix(in oklab, var(--foreground) 55%, var(--card))",
                  "--chart-2": "color-mix(in oklab, var(--foreground) 28%, var(--card))",
                } as React.CSSProperties
              }
            >
              <WaterfallChart
                label={`Cash from ${from} to today`}
                height={282}
                format={moneyShort}
                data={[
                  { label: from, value: opening * 1000, total: true },
                  { label: "Profit", value: profit[0] * 1000 },
                  { label: "Owed", value: owed * 1000 },
                  { label: "Tools", value: tools * 1000 },
                  { label: "Tax", value: tax * 1000 },
                  {
                    label: "Today",
                    value: (opening + profit[0] + owed + tools + tax) * 1000,
                    total: true,
                  },
                ]}
              />
            </Panel>

            <Panel
              title="For your signature"
              hint={waiting ? `${waiting} left` : "All signed"}
              bodyClassName="space-y-5"
            >
              {approvals.map(({ what, who, amount }) => {
                const done = signed.includes(what);
                return (
                  <div key={what} className="text-[13px]">
                    <div className="flex items-baseline justify-between gap-3">
                      <span className="font-medium">{what}</span>
                      <span className="font-display text-xl leading-none">{money(amount)}</span>
                    </div>
                    <button
                      type="button"
                      aria-pressed={done}
                      aria-label={`Sign for ${what}`}
                      onClick={() =>
                        setSigned(done ? signed.filter(s => s !== what) : [...signed, what])
                      }
                      className="group border-foreground relative mt-1 flex h-10 w-full items-end border-b pb-1"
                    >
                      <span className="text-muted-foreground text-xs">×</span>
                      <svg
                        viewBox="0 0 150 36"
                        className={cn("ml-3 h-9 w-36", !done && "opacity-0")}
                        aria-hidden
                      >
                        <path
                          d="M6 25C9 9 19 4 21 12S12 31 8 23 24 6 31 14s-3 13 4 10 5-12 9-10-2 13 4 10 7-14 11-12-2 11 4 11 20-20 29-21c-7 4-15 17-11 19s11-9 15-9-2 9 4 9 17-5 45-9"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth={1.5}
                          strokeLinecap="round"
                          pathLength={1}
                          strokeDasharray={1}
                          strokeDashoffset={done ? 0 : 1}
                          className="transition-[stroke-dashoffset] duration-700 motion-reduce:transition-none"
                        />
                      </svg>
                      {!done && (
                        <span className="text-muted-foreground group-hover:text-foreground ml-auto text-xs">
                          Sign here
                        </span>
                      )}
                    </button>
                    <div className="text-muted-foreground mt-1 flex justify-between text-xs">
                      <span>Asked for by {who}</span>
                      {done && <span>25 December 2026</span>}
                    </div>
                  </div>
                );
              })}
            </Panel>

            <Panel
              title="Unpaid invoices"
              hint={moneyShort(sum(unpaid.map(u => u.value)) * 1000)}
              action={
                <Lamp status="critical" className="text-xs">
                  $22K very late
                </Lamp>
              }
              className="@2xl:col-span-2 @5xl:col-span-1"
            >
              <BarList
                items={unpaid}
                color="var(--foreground)"
                format={v => moneyShort(v * 1000)}
              />
            </Panel>
          </div>
        </div>
      </div>
    </DashboardShell>
  );
}
