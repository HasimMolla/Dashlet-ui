"use client";

import * as React from "react";
import { PikaIcon } from "@pikaicons/react";
import {
  AwardMedalIcon,
  BriefcaseJobIcon,
  CalendarIcon,
  GridDashboard02Icon,
  Settings01Icon,
  UserIcon,
  UserPlusIcon,
  WalletIcon,
} from "@pikaicons/core-free";
import { MONTHS } from "@/lib/demo";
import { moneyShort, percent, sum } from "@/lib/dashlet";
import { Avatar } from "@/components/dashlet/avatar";
import { Badge } from "@/components/dashlet/badge";
import { BarChart } from "@/components/dashlet/bar-chart";
import { Button } from "@/components/dashlet/button";
import { DashboardShell, type DashboardProps } from "@/components/dashlet/dashboard-shell";
import { Lamp } from "@/components/dashlet/lamp";
import { Panel } from "@/components/dashlet/panel";
import { Progress } from "@/components/dashlet/progress";
import { TimelineChart } from "@/components/dashlet/timeline-chart";
import { useWorkspacePages } from "@/components/dashlet/workspace-pages";

/* People who joined and left in each month of 2026. The year began with 134. */
const START = 134;
const joined = [2, 3, 1, 4, 2, 3, 1, 2, 5, 3, 3, 2];
const left = [1, 0, 2, 1, 1, 3, 2, 1, 1, 2, 1, 2];
const headcount = START + sum(joined) - sum(left);

/* Teams: people, reviews written, yearly pay from lowest to highest with the middle, and the middle elsewhere. */
// prettier-ignore
const teams = [
  { name: "Engineering", people: 52, reviewed: 41, low: 62_000, mid: 88_000, high: 134_000, market: 91_000 },
  { name: "Sales", people: 31, reviewed: 30, low: 44_000, mid: 67_000, high: 118_000, market: 64_000 },
  { name: "Support", people: 27, reviewed: 12, low: 36_000, mid: 45_000, high: 63_000, market: 49_000 },
  { name: "Operations", people: 22, reviewed: 19, low: 38_000, mid: 54_000, high: 86_000, market: 53_000 },
  { name: "Finance and people", people: 16, reviewed: 16, low: 47_000, mid: 69_000, high: 112_000, market: 68_000 },
];
const TOP = 140_000;

/* Time off in days counted from Monday 21 December. */
const DAYS = 21;
// prettier-ignore
const away = [
  { who: "Asha Rao", why: "Holiday", from: 0, to: 12 },
  { who: "Bo Chen", why: "Parental leave", from: 0, to: 21 },
  { who: "Lucia Vega", why: "Holiday", from: 2, to: 9 },
  { who: "Eli Stone", why: "Sick", from: 3, to: 5 },
  { who: "Sana Malik", why: "Holiday", from: 7, to: 14 },
];
// prettier-ignore
const asked = [
  { id: "r1", who: "Ken Ito", team: "Support", why: "Holiday", from: 7, to: 12, days: "28 Dec to 1 Jan", balance: "9 days left", clash: "Two of six in Support are away then" },
  { id: "r2", who: "Omar Haddad", team: "Sales", why: "Holiday", from: 14, to: 19, days: "4 to 8 Jan", balance: "14 days left", clash: "" },
  { id: "r3", who: "Ines Duarte", team: "Engineering", why: "Moving house", from: 8, to: 9, days: "29 Dec", balance: "Does not count", clash: "" },
];

/* Candidates: name, job, stage as a position in the list below, days since someone last wrote. */
const stages = ["Applied", "Call", "Interview", "Offer", "Hired"];
const people = [
  { name: "Amira Haddad", job: "Support lead", stage: 3, quiet: 1 },
  { name: "Jonas Beck", job: "Backend engineer", stage: 2, quiet: 6 },
  { name: "Linh Tran", job: "Backend engineer", stage: 2, quiet: 2 },
  { name: "Clara Nunes", job: "Account manager", stage: 2, quiet: 3 },
  { name: "Yusuf Demir", job: "Support lead", stage: 1, quiet: 8 },
  { name: "Greta Voss", job: "Data analyst", stage: 1, quiet: 1 },
  { name: "Paul Mensah", job: "Account manager", stage: 1, quiet: 4 },
  { name: "Rosa Klein", job: "Data analyst", stage: 0, quiet: 2 },
  { name: "Emil Holm", job: "Backend engineer", stage: 0, quiet: 1 },
  { name: "Noor Rahman", job: "Data analyst", stage: 0, quiet: 7 },
  { name: "Hugo Martin", job: "Payroll specialist", stage: 4, quiet: 0 },
];
const dates = [
  { who: "Maya Osei", what: "10 years at Fernway", when: "Mon 28 Dec" },
  { who: "Raj Patel", what: "5 years at Fernway", when: "Fri 1 Jan" },
  { who: "Nora Quinn", what: "First day, Finance and people", when: "Mon 4 Jan" },
];

const date = (d: number) => {
  const day = new Date(Date.UTC(2026, 11, 21 + Math.floor(d)));
  return `${day.getUTCDate()} ${MONTHS[day.getUTCMonth()]}`;
};
const Figure = ({
  label,
  value,
  note,
}: {
  label: string;
  value: React.ReactNode;
  note: string;
}) => (
  <div>
    <dt className="text-muted-foreground text-xs">{label}</dt>
    <dd className="font-display mt-1 text-2xl leading-none font-medium tracking-tight tabular-nums">
      {value}
    </dd>
    <dd className="text-muted-foreground mt-1.5 text-xs">{note}</dd>
  </div>
);

export default function People(props: DashboardProps) {
  const pages = useWorkspacePages({
    name: "Lena Fox",
    email: "lena@fernway.example",
    company: "Fernway",
    detail: "People team",
  });
  const [answers, setAnswers] = React.useState<Record<string, "Approved" | "Declined" | undefined>>(
    {},
  );
  const [list, setList] = React.useState(people);
  const [stage, setStage] = React.useState(2);
  const open = asked.filter(r => !answers[r.id]).length;
  const today = away.filter(a => a.from <= 4 && a.to > 4).length;
  const shown = list.filter(p => p.stage === stage).sort((a, b) => b.quiet - a.quiet);
  const missing = sum(teams.map(t => t.people - t.reviewed));
  const rows = [
    ...away.map(a => ({ ...a, color: undefined })),
    ...asked
      .filter(r => answers[r.id] !== "Declined")
      .map(r => ({
        ...r,
        why: answers[r.id] ? r.why : "Asked",
        color: answers[r.id] ? undefined : "var(--muted-foreground)",
      })),
  ];

  return (
    <DashboardShell
      data-color="violet"
      data-font="funnel"
      data-cards="line"
      navLook="card"
      mark="bar"
      spacing="roomy"
      brand={
        <>
          <span className="bg-primary text-primary-foreground grid size-6 shrink-0 place-items-center rounded-full text-xs font-semibold">
            F
          </span>
          Fernway
        </>
      }
      nav={pages.nav({ Settings: "settings" }, [
        {
          items: (
            [
              ["Overview", GridDashboard02Icon, 0],
              ["People", UserIcon, 0],
              ["Time off", CalendarIcon, open],
              ["Hiring", BriefcaseJobIcon, 0],
              ["Reviews", AwardMedalIcon, missing],
              ["Pay", WalletIcon, 0],
              ["Settings", Settings01Icon, 0],
            ] as const
          ).map(([label, icon, badge]) => ({
            label,
            badge,
            icon: <PikaIcon icon={icon} />,
            active: label === "Overview",
          })),
        },
      ])}
      {...pages.frame}
      title="People"
      description="Friday 25 December 2026"
      {...props}
    >
      <div className="grid gap-(--gap) @4xl:grid-cols-12">
        <Panel
          title="Who is away"
          hint={`${today} people today`}
          className="@4xl:col-span-7"
          footer="Grey bars wait for an answer"
        >
          <div className="overflow-x-auto pb-1">
            <TimelineChart
              className="min-w-[32rem]"
              label="Time off from 21 December to 10 January"
              rows={rows.map(r => ({
                label: r.who,
                items: [{ label: r.why, start: r.from, end: r.to, color: r.color }],
              }))}
              domain={[0, DAYS]}
              now={4.6}
              marks={[0, 7, 14, 21].map(at => ({ at, label: date(at) }))}
              format={date}
            />
          </div>
        </Panel>
        <Panel
          title="Time off to answer"
          hint={open ? `${open} open` : "All answered"}
          className="@4xl:col-span-5"
        >
          <ul className="-my-1 divide-y text-[13px]">
            {asked.map(r => (
              <li key={r.id} className="py-3.5 first:pt-1">
                <div className="flex items-start gap-3">
                  <Avatar name={r.who} />
                  <div className="min-w-0 flex-1">
                    <p className="font-medium">
                      {r.who} <span className="text-muted-foreground font-normal">{r.team}</span>
                    </p>
                    <p className="text-muted-foreground text-xs">
                      {r.why}, {r.days}. {r.balance}
                    </p>
                  </div>
                  {answers[r.id] && (
                    <Badge tone={answers[r.id] === "Approved" ? "good" : "neutral"}>
                      {answers[r.id]}
                    </Badge>
                  )}
                </div>
                <div className="mt-2.5 flex flex-wrap items-center gap-2 pl-11">
                  {answers[r.id] ? (
                    <Button
                      size="sm"
                      variant="ghost"
                      className="-ml-2.5"
                      onClick={() => setAnswers({ ...answers, [r.id]: undefined })}
                    >
                      Undo
                    </Button>
                  ) : (
                    <>
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => setAnswers({ ...answers, [r.id]: "Approved" })}
                      >
                        Approve
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => setAnswers({ ...answers, [r.id]: "Declined" })}
                      >
                        Decline
                      </Button>
                      {r.clash && (
                        <Lamp status="warn" className="text-xs">
                          {r.clash}
                        </Lamp>
                      )}
                    </>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </Panel>

        <Panel title="Joined and left" hint="2026" className="@4xl:col-span-5">
          <dl className="mb-5 grid grid-cols-3 gap-4">
            <Figure label="People" value={headcount} note={`${START} in January`} />
            <Figure label="Joined" value={sum(joined)} note={`${joined[11]} this month`} />
            <Figure
              label="Left"
              value={sum(left)}
              note={`${percent((sum(left) / ((START + headcount) / 2)) * 100, 1)} of the team`}
            />
          </dl>
          <BarChart
            label="People who joined and left, month by month"
            data={MONTHS.map((month, i) => ({ month, joined: joined[i], left: -left[i] }))}
            x="month"
            series={[
              { key: "joined", label: "Joined" },
              {
                key: "left",
                label: "Left",
                color: "color-mix(in oklab, var(--muted-foreground) 55%, var(--card))",
              },
            ]}
            stacked
            format={v => String(Math.abs(v))}
            height={210}
          />
        </Panel>
        <Panel
          title="Hiring"
          hint={`${list.filter(p => p.stage < 4).length} candidates for 4 jobs`}
          className="@4xl:col-span-7"
          flush
        >
          <div role="group" aria-label="Stage" className="mt-1 grid grid-cols-5 divide-x border-y">
            {stages.map((label, i) => (
              <button
                key={label}
                type="button"
                aria-pressed={i === stage}
                onClick={() => setStage(i)}
                className="hover:bg-muted aria-pressed:bg-soft aria-pressed:text-primary-text px-2 py-2.5 text-left text-xs -outline-offset-2 @md:px-4"
              >
                <span className="font-display block text-xl leading-6 font-medium tabular-nums">
                  {list.filter(p => p.stage === i).length}
                </span>
                {label}
              </button>
            ))}
          </div>
          <ul className="divide-y text-[13px]">
            {shown.map(p => (
              <li key={p.name} className="flex items-center gap-3 px-4 py-2.5">
                <Avatar name={p.name} />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium">{p.name}</p>
                  <p className="text-muted-foreground truncate text-xs">{p.job}</p>
                </div>
                {stage < 4 && (
                  <>
                    <Lamp status={p.quiet > 5 ? "warn" : "idle"} className="text-xs @max-md:hidden">
                      {p.quiet
                        ? `Quiet for ${p.quiet} ${p.quiet === 1 ? "day" : "days"}`
                        : "Heard today"}
                    </Lamp>
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() =>
                        setList(list.map(o => (o === p ? { ...p, stage: stage + 1, quiet: 0 } : o)))
                      }
                    >
                      Move to {stages[stage + 1].toLowerCase()}
                    </Button>
                  </>
                )}
              </li>
            ))}
            {!shown.length && (
              <li className="text-muted-foreground px-4 py-8 text-center">
                Nobody is at this stage.
              </li>
            )}
          </ul>
        </Panel>

        <Panel
          title="Teams"
          hint={`${missing} reviews to write`}
          className="@4xl:col-span-12 @6xl:col-span-9"
          bodyClassName="overflow-x-auto"
          footer="Line: our middle. Diamond: middle elsewhere."
        >
          <table className="w-full min-w-[40rem] text-left text-[13px]">
            <caption className="sr-only">People, reviews and pay per team</caption>
            <thead>
              <tr className="text-muted-foreground border-b text-xs [&>th]:pr-6 [&>th]:pb-2 [&>th]:font-medium">
                <th scope="col">Team</th>
                <th scope="col" className="text-right">
                  People
                </th>
                <th scope="col">Reviews written</th>
                <th scope="col">Pay a year</th>
                <th scope="col" className="pr-0! text-right">
                  Middle
                </th>
              </tr>
            </thead>
            <tbody>
              {teams.map(t => (
                <tr
                  key={t.name}
                  className="border-b last:border-0 [&>td]:h-12 [&>td]:pr-6 [&>th]:pr-6"
                >
                  <th scope="row" className="font-medium whitespace-nowrap">
                    {t.name}
                  </th>
                  <td className="font-figure text-right">{t.people}</td>
                  <td>
                    <span className="flex items-center gap-2.5">
                      <Progress
                        aria-label={`Reviews in ${t.name}`}
                        value={t.reviewed}
                        max={t.people}
                        status={t.reviewed / t.people < 0.5 ? "warn" : undefined}
                        className="w-20"
                      />
                      <span className="font-figure text-muted-foreground text-xs whitespace-nowrap">
                        {t.reviewed === t.people ? "All done" : `${t.people - t.reviewed} to go`}
                      </span>
                    </span>
                  </td>
                  <td className="w-2/5">
                    <span
                      role="img"
                      aria-label={`From ${moneyShort(t.low)} to ${moneyShort(t.high)}, middle ${moneyShort(t.mid)}, elsewhere ${moneyShort(t.market)}`}
                      className="bg-muted relative block h-2 rounded-full"
                    >
                      <span
                        className="bg-chart-1/35 absolute inset-y-0 rounded-full"
                        style={{
                          left: `${(t.low / TOP) * 100}%`,
                          right: `${100 - (t.high / TOP) * 100}%`,
                        }}
                      />
                      <span
                        className="bg-chart-1 absolute -inset-y-1 w-1 -translate-x-1/2 rounded-full"
                        style={{ left: `${(t.mid / TOP) * 100}%` }}
                      />
                      <span
                        className="border-foreground bg-card absolute top-1/2 size-2 -translate-1/2 rotate-45 border-[1.5px]"
                        style={{ left: `${(t.market / TOP) * 100}%` }}
                      />
                    </span>
                  </td>
                  <td className="font-figure pr-0! text-right whitespace-nowrap">
                    {moneyShort(t.mid)}
                    <span className="text-muted-foreground block text-xs">
                      {t.mid < t.market
                        ? `${moneyShort(t.market - t.mid)} below`
                        : `${moneyShort(t.mid - t.market)} above`}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Panel>
        <Panel title="Coming up" look="tint" className="@4xl:col-span-12 @6xl:col-span-3">
          <ul className="space-y-4 text-[13px]">
            {dates.map((d, i) => (
              <li key={d.who} className="flex gap-3">
                <span className="bg-card shadow-raised text-primary-text grid size-8 shrink-0 place-items-center rounded-md">
                  <PikaIcon icon={i === 2 ? UserPlusIcon : AwardMedalIcon} size={16} aria-hidden />
                </span>
                <div className="min-w-0">
                  <p className="font-medium">{d.who}</p>
                  <p className="text-xs text-pretty">{d.what}</p>
                  <p className="text-muted-foreground text-xs">{d.when}</p>
                </div>
              </li>
            ))}
          </ul>
        </Panel>
      </div>
    </DashboardShell>
  );
}
