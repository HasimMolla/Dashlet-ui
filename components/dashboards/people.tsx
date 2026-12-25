"use client";

import * as React from "react";
import { PikaIcon } from "@pikaicons/react";
import {
  BookmarkIcon,
  BriefcaseJobIcon,
  CalendarIcon,
  CheckTickCircleIcon,
  UserCircleIcon,
  UserLoveHeartIcon,
  WalletIcon,
} from "@pikaicons/core-free";
import { cn } from "@/lib/utils";
import { moneyShort, number, percent, sum } from "@/lib/dashlet";
import { Avatar } from "@/components/dashlet/avatar";
import { BulletChart } from "@/components/dashlet/bullet-chart";
import { Button } from "@/components/dashlet/button";
import { DashboardShell, type DashboardProps } from "@/components/dashlet/dashboard-shell";
import { DotChart } from "@/components/dashlet/dot-chart";
import { OrgChart, type OrgNode } from "@/components/dashlet/org-chart";
import { Panel } from "@/components/dashlet/panel";
import { Segmented } from "@/components/dashlet/segmented";

type Team = "all" | "design" | "engineering" | "care";

/* `modes` counts people in the office, mixed and remote. The office team only shows under "all". */
const teams = [
  { id: "design", modes: [6, 6, 2], stay: 3.1, left: 1 },
  { id: "engineering", modes: [6, 9, 13], stay: 2.8, left: 2 },
  { id: "care", modes: [11, 5, 1], stay: 4.2, left: 2 },
  { id: "office", modes: [3, 2, 0], stay: 6, left: 0 },
];

const node = (name: string, role: string, note?: number, reports?: OrgNode[]): OrgNode => ({
  name,
  role,
  note,
  reports,
});
const open = (name: string, days: number, reports?: OrgNode[]): OrgNode => ({
  name,
  role: `Open for ${days} days`,
  vacant: true,
  reports,
});
const charts: Record<Team, OrgNode> = {
  all: node("Helena Costa", "Director", 64, [
    node("Theo Lind", "Design", 14, [
      node("Sana Malik", "Product", 8),
      node("Kofi Mensah", "Brand", 5),
    ]),
    node("Maya Osei", "Engineering", 28, [
      node("Ken Ito", "Web and data", 17),
      open("Mobile lead", 41),
    ]),
    node("Omar Haddad", "Care", 17, [node("Lucia Vega", "Days", 11), open("Night lead", 23)]),
    node("Ines Duarte", "Office", 4),
  ]),
  design: node("Theo Lind", "Design", 14, [
    node("Sana Malik", "Product", 8, [
      node("Asha Rao", "Research", 3),
      node("Jonas Weber", "Interface", 4),
    ]),
    node("Kofi Mensah", "Brand", 5, [
      node("Nora Quinn", "Writing", 2),
      node("Leila Amari", "Pictures", 2),
      open("Motion designer", 12),
    ]),
  ]),
  engineering: node("Maya Osei", "Engineering", 28, [
    node("Ken Ito", "Web and data", 17, [
      node("Raj Patel", "Web", 9),
      node("Yuki Tanaka", "Data", 7),
    ]),
    open("Mobile lead", 41, [node("Bo Chen", "App", 6), node("Eli Stone", "Devices", 4)]),
  ]),
  care: node("Omar Haddad", "Care", 17, [
    node("Lucia Vega", "Days", 11, [
      node("Priya Nair", "Phones", 6),
      node("Tomás Rivera", "Chat", 4),
    ]),
    open("Night lead", 23, [node("Ingrid Solberg", "Phones", 3), node("Sam Eze", "Chat", 2)]),
  ]),
};

const stages = ["Applied", "Call", "Interview", "Offer"];
const jobs = [
  { role: "Mobile lead", team: "engineering", next: "Ravi Menon has an offer", at: [62, 14, 4, 1] },
  { role: "Night lead", team: "care", next: "Three interviews left", at: [27, 9, 3, 0] },
  { role: "Motion designer", team: "design", next: "Calls until Tuesday", at: [38, 6, 0, 0] },
];

/* Days count from 1 December, so 32 is 1 January. */
const today = 25;
const days = Array.from({ length: 14 }, (_, i) => today + i);
const weekend = (day: number) => [1, 2].includes((day - today) % 7);
const date = (day: number) => (day > 31 ? `${day - 31} January` : `${day} December`);
const kinds: Record<string, string> = {
  Holiday: "var(--chart-1)",
  "Parental leave": "var(--chart-5)",
  Moving: "var(--chart-3)",
  Course: "var(--chart-4)",
};
const timeOff = [
  { name: "Sana Malik", team: "design", kind: "Holiday", from: 23, to: 29 },
  { name: "Yuki Tanaka", team: "engineering", kind: "Parental leave", from: 2, to: 60 },
  { name: "Priya Nair", team: "care", kind: "Holiday", from: 24, to: 28 },
  { name: "Kofi Mensah", team: "design", kind: "Moving", from: 28, to: 30 },
  { name: "Raj Patel", team: "engineering", kind: "Holiday", from: 28, to: 34 },
  { name: "Ines Duarte", team: "office", kind: "Holiday", from: 30, to: 32 },
  { name: "Tomás Rivera", team: "care", kind: "Holiday", from: 31, to: 36 },
  { name: "Eli Stone", team: "engineering", kind: "Course", from: 36, to: 38 },
];

/* Average pay, the market middle, and the two ends of our band, in thousands of dollars. */
type Pay = [label: string, average: number, market: number, low: number, high: number];
const pay: Record<Team, Pay[]> = {
  all: [
    ["Design", 76, 74, 52, 104],
    ["Engineering", 94, 98, 64, 132],
    ["Care", 53, 50, 40, 72],
    ["Office", 71, 69, 48, 98],
  ],
  design: [
    ["Junior", 56, 54, 52, 62],
    ["Designer", 72, 71, 64, 80],
    ["Senior", 91, 88, 82, 98],
    ["Lead", 102, 104, 96, 114],
  ],
  engineering: [
    ["Junior", 68, 66, 64, 76],
    ["Engineer", 88, 92, 80, 100],
    ["Senior", 112, 118, 104, 126],
    ["Lead", 130, 128, 122, 142],
  ],
  care: [
    ["Agent", 46, 44, 40, 52],
    ["Senior agent", 56, 53, 50, 62],
    ["Night agent", 58, 60, 52, 66],
    ["Lead", 70, 68, 64, 78],
  ],
};

const newcomers = [
  {
    name: "Mei Santos",
    role: "Interface designer",
    start: "Since 14 December",
    from: "Manila",
    buddy: "Jonas",
    ask: "Film cameras",
    ground: "var(--chart-3)",
    shirt: "var(--chart-1)",
    skin: "color-mix(in oklab, var(--chart-6) 38%, white)",
    hair: "color-mix(in oklab, var(--chart-5) 30%, black)",
    back: "M62 74c0-60 76-60 76 0v34c0 8-76 8-76 0z",
    front: "M66 72c0-46 68-46 68 0-2-8-5-12-9-15-18 2-34-1-41-8-3 8-9 15-18 23z",
  },
  {
    name: "Tariq Aziz",
    role: "Data engineer",
    start: "From 4 January",
    from: "Amman",
    buddy: "Yuki",
    ask: "Long bike rides",
    ground: "var(--chart-4)",
    shirt: "var(--chart-3)",
    skin: "color-mix(in oklab, var(--chart-6) 62%, white)",
    hair: "color-mix(in oklab, var(--chart-6) 22%, black)",
    back: "M69 78h62c0 48-62 48-62 0z",
    front: "M67 70c-6-46 72-50 66 0-4-12-10-16-18-17-16 3-30 1-36-2-6 4-10 9-12 19z",
  },
  {
    name: "Freya Olsen",
    role: "Care agent",
    start: "From 4 January",
    from: "Bergen",
    buddy: "Priya",
    ask: "Sourdough",
    ground: "var(--chart-1)",
    shirt: "var(--chart-5)",
    skin: "color-mix(in oklab, var(--chart-6) 24%, white)",
    hair: "color-mix(in oklab, var(--chart-3) 78%, var(--chart-6))",
    back: "M100 8a16 16 0 1 1 0 32 16 16 0 0 1 0-32zM67 74c0-52 66-52 66 0z",
    front: "M66 76c-2-58 70-58 68 0-5-20-18-27-34-27s-29 7-34 27z",
  },
];

const parties = [
  { name: "Nora Quinn", what: "Birthday", day: "Sat 26 Dec", candles: 1 },
  { name: "Ken Ito", what: "5 years here", day: "Tue 29 Dec", candles: 5 },
  { name: "Asha Rao", what: "Birthday", day: "Thu 31 Dec", candles: 1 },
  { name: "Bo Chen", what: "3 years here", day: "Mon 4 Jan", candles: 3 },
  { name: "Lucia Vega", what: "7 years here", day: "Wed 6 Jan", candles: 7 },
];

/** Wide charts open on the person at the top instead of on the left edge. */
const center = (el: HTMLDivElement | null) => {
  if (el) el.scrollLeft = (el.scrollWidth - el.clientWidth) / 2;
};

function Portrait({ person }: { person: (typeof newcomers)[number] }) {
  const beard = person.name === "Tariq Aziz";
  return (
    <svg viewBox="0 0 200 140" className="block w-full rounded-t-[inherit]" aria-hidden>
      <rect
        width="200"
        height="140"
        fill={`color-mix(in oklab, ${person.ground} 34%, var(--card))`}
      />
      <circle cx="100" cy="82" r="62" fill={person.ground} opacity="0.45" />
      {!beard && <path d={person.back} fill={person.hair} />}
      <path d="M36 142c2-30 28-36 64-36s62 6 64 36z" fill={person.shirt} />
      <path d="M88 92h24v16c0 12-24 12-24 0z" fill={person.skin} />
      <path d="M69 68c0-38 62-38 62 0 0 44-62 44-62 0z" fill={person.skin} />
      {beard && <path d={person.back} fill={person.hair} />}
      <path d={person.front} fill={person.hair} />
      <g fill="none" stroke="black" strokeWidth="2.4" strokeLinecap="round">
        <path d="M87 71v2.5M113 71v2.5" strokeWidth="4" />
        <path d="M93 84c4 5 10 5 14 0" stroke={beard ? "white" : "black"} />
        {beard && (
          <path d="M96 72a9 9 0 1 0-18 0 9 9 0 0 0 18 0zM122 72a9 9 0 1 0-18 0 9 9 0 0 0 18 0zM96 71h8" />
        )}
      </g>
    </svg>
  );
}

function Cake({ candles }: { candles: number }) {
  return (
    <svg viewBox="0 0 56 44" className="w-14 shrink-0" aria-hidden>
      {Array.from({ length: candles }, (_, i) => {
        const x = 28 + (i - (candles - 1) / 2) * 5.5;
        return (
          <g key={i}>
            <path d={`M${x} 11v10`} className="stroke-chart-2 stroke-2" />
            <path d={`M${x} 3c3 4 2 6 0 6s-3-2 0-6z`} className="fill-chart-3" />
          </g>
        );
      })}
      <rect x="7" y="20" width="42" height="20" rx="4" className="fill-chart-1" />
      <path
        d="M7 26v-2a4 4 0 0 1 4-4h34a4 4 0 0 1 4 4v2c0 5-7 5-7 0 0 7-7 7-7 0 0 4-7 4-7 0 0 7-7 7-7 0 0 4-7 4-7 0 0 5-7 5-7 0z"
        className="fill-white"
      />
      <path d="M2 41h52" className="stroke-foreground stroke-2" strokeLinecap="round" />
    </svg>
  );
}

export default function People(props: DashboardProps) {
  const [team, setTeam] = React.useState<Team>("all");
  const [greeted, setGreeted] = React.useState<string[]>([]);
  const mine = <T extends { team: string }>(list: T[]) =>
    list.filter(item => team === "all" || item.team === team);

  const picked = teams.filter(t => team === "all" || t.id === team);
  const modes = [0, 1, 2].map(i => sum(picked.map(t => t.modes[i])));
  const people = sum(modes);
  const left = sum(picked.map(t => t.left));
  const stay = sum(picked.map(t => t.stay * sum(t.modes))) / people;
  const roles = mine(jobs);
  const off = mine(timeOff);
  const away = days.map(day => off.filter(o => o.from <= day && o.to >= day).length);

  const figures = [
    { label: "Away today", value: away[0], note: `${Math.max(...away)} on the busiest day` },
    { label: "Applications", value: sum(roles.map(r => r.at[0])), note: "in the last six weeks" },
    { label: "Average stay", value: `${number(stay, 1)} years`, note: "of everyone here now" },
    { label: "Left this year", value: left, note: `${percent((left / people) * 100)} of the team` },
  ];

  return (
    <DashboardShell
      data-color="rose"
      data-font="figtree"
      data-cards="tray"
      layout="top"
      brand={
        <>
          <PikaIcon icon={UserLoveHeartIcon} className="text-primary-text size-5" /> Staffroom
        </>
      }
      nav={[
        {
          items: [
            { label: "People", icon: <PikaIcon icon={UserCircleIcon} />, active: true },
            { label: "Hiring", icon: <PikaIcon icon={BriefcaseJobIcon} /> },
            { label: "Time off", icon: <PikaIcon icon={CalendarIcon} /> },
            { label: "Pay", icon: <PikaIcon icon={WalletIcon} /> },
            { label: "Handbook", icon: <PikaIcon icon={BookmarkIcon} /> },
          ],
        },
      ]}
      account={<Avatar name="Ines Duarte" size="sm" shape="circle" />}
      {...props}
    >
      <header className="flex flex-col items-center gap-5 pt-4 pb-6 text-center @5xl:pt-6">
        <h2 className="text-[30px] leading-[1.1] font-semibold tracking-tight text-balance @3xl:text-[44px]">
          {people} people {team === "all" ? "work here" : `in ${team}`},{" "}
          <span className="text-primary-text">
            {roles.length} {roles.length === 1 ? "chair is" : "chairs are"} empty
          </span>
        </h2>
        <Segmented
          label="Team"
          size="md"
          value={team}
          onChange={setTeam}
          options={[
            { value: "all", label: "Everyone" },
            { value: "design", label: "Design" },
            { value: "engineering", label: "Engineering" },
            { value: "care", label: "Care" },
          ]}
        />
      </header>

      <div className="grid gap-4 @5xl:grid-cols-12">
        <Panel flush className="@5xl:col-span-12" aria-label="Who works with whom">
          <div className="bg-soft bg-dots">
            <OrgChart
              key={team}
              ref={center}
              label="Who works with whom"
              root={charts[team]}
              className="[&_div.border-dashed]:border-primary [&_div.border-dashed]:bg-card px-3 py-8"
            />
            <p className="text-muted-foreground px-4 pb-3 text-center text-xs">
              The number is the size of the team. A dashed card is an open position.
            </p>
          </div>
          <dl className="bg-border grid grid-cols-2 gap-px border-t @3xl:grid-cols-4">
            {figures.map(f => (
              <div key={f.label} className="bg-card px-4 py-3.5 @3xl:px-5">
                <dt className="text-muted-foreground text-[13px]">{f.label}</dt>
                <dd className="font-figure mt-0.5 text-2xl font-semibold tracking-tight">
                  {f.value}
                </dd>
                <dd className="text-muted-foreground text-xs">{f.note}</dd>
              </div>
            ))}
          </dl>
        </Panel>

        <Panel title="Time off" hint="Next two weeks" className="@5xl:col-span-7">
          <div className="h-full overflow-x-auto" tabIndex={0} role="group" aria-label="Time off">
            <div className="relative flex h-full min-w-[580px] flex-col text-[13px] [--days:104px_repeat(14,minmax(0,1fr))]">
              <div aria-hidden className="absolute inset-0 grid grid-cols-(--days)">
                <span />
                {days.map(day => (
                  <span
                    key={day}
                    className={cn(
                      "rounded-md",
                      weekend(day) && "bg-hatch",
                      day === today && "bg-soft",
                    )}
                  />
                ))}
              </div>
              <div className="relative grid grid-cols-(--days) py-1.5 text-center" aria-hidden>
                <span />
                {days.map(day => (
                  <span
                    key={day}
                    className={cn(day === today && "text-primary-text font-semibold")}
                  >
                    <span className="text-muted-foreground block text-[11px] font-normal">
                      {"FSSMTWT"[(day - today) % 7]}
                    </span>
                    {day > 31 ? day - 31 : day}
                  </span>
                ))}
              </div>
              <ul className="relative">
                {off.map(o => (
                  <li key={o.name} className="grid h-9 grid-cols-(--days) items-center">
                    <span className="bg-card sticky left-0 z-1 truncate py-1.5 pr-2">{o.name}</span>
                    <span
                      className={cn(
                        "row-start-1 flex h-7 min-w-0 items-center gap-1.5 p-0.5 text-xs font-medium",
                        o.from >= today && "rounded-l-full",
                        o.to <= days[13] && "rounded-r-full",
                      )}
                      style={{
                        gridColumn: `${Math.max(o.from, today) - today + 2} / ${Math.min(o.to, days[13]) - today + 3}`,
                        background: `color-mix(in oklab, ${kinds[o.kind]} 26%, var(--card))`,
                      }}
                    >
                      <Avatar name={o.name} size="sm" shape="circle" aria-hidden />
                      <span className="truncate">{o.kind}</span>
                      <span className="sr-only">
                        , {date(o.from)} to {date(o.to)}
                      </span>
                    </span>
                  </li>
                ))}
              </ul>
              <div className="relative mt-auto grid grid-cols-(--days) border-t py-2 text-center">
                <span className="text-muted-foreground bg-card sticky left-0 z-1 text-left">
                  Away
                </span>
                {away.map((n, i) => (
                  <span
                    key={i}
                    className={cn("font-figure", n ? "font-medium" : "text-muted-foreground")}
                  >
                    <span className="sr-only">{date(days[i])}: </span>
                    {n}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </Panel>

        <Panel title="Hiring" hint="People at each stage" className="@5xl:col-span-5">
          <div className="@container flex h-full flex-col">
            <div className="text-muted-foreground grid grid-cols-4 text-center text-xs @md:grid-cols-[minmax(0,1fr)_repeat(4,68px)]">
              <span className="hidden text-left @md:block">Position</span>
              {stages.map(s => (
                <span key={s}>{s}</span>
              ))}
            </div>
            <ul className="flex flex-1 flex-col justify-around">
              {roles.map(job => (
                <li
                  key={job.role}
                  className="grid grid-cols-4 items-center gap-y-1 py-3 @md:grid-cols-[minmax(0,1fr)_repeat(4,68px)]"
                >
                  <div className="col-span-4 min-w-0 pr-2 text-[13px] @md:col-span-1">
                    <div className="text-[15px] font-medium">{job.role}</div>
                    <div className="text-muted-foreground">{job.next}</div>
                  </div>
                  {job.at.map((n, i) => (
                    <div key={i} className="relative text-center">
                      <span
                        aria-hidden
                        className={cn(
                          "bg-input absolute top-[31px] h-px",
                          i ? "left-0" : "left-1/2",
                          i < 3 ? "right-0" : "right-1/2",
                        )}
                      />
                      <span className="relative grid h-[62px] place-items-center" aria-hidden>
                        <span
                          className={cn(
                            "aspect-square rounded-full",
                            n
                              ? i === 3
                                ? "bg-good"
                                : "bg-chart-1"
                              : "bg-card border-input border",
                          )}
                          style={{ width: n ? Math.round(Math.sqrt(n / 62) * 60) : 8 }}
                        />
                      </span>
                      <span className="font-figure text-[13px] font-medium">
                        {n}
                        <span className="sr-only"> {stages[i]}</span>
                      </span>
                    </div>
                  ))}
                </li>
              ))}
            </ul>
          </div>
        </Panel>

        <section className="pt-5 @5xl:col-span-8">
          <h3 className="text-xl font-semibold tracking-tight">New colleagues</h3>
          <p className="text-muted-foreground mb-3 text-[13px]">
            Say hello before their first week is over
          </p>
          <ul className="grid gap-4 @2xl:grid-cols-3">
            {newcomers.map(p => {
              const done = greeted.includes(p.name);
              return (
                <li key={p.name} className="bg-card shadow-raised flex flex-col rounded-2xl">
                  <Portrait person={p} />
                  <div className="flex flex-1 flex-col p-4 text-[13px]">
                    <div className="text-[17px] font-semibold tracking-tight">{p.name}</div>
                    <div className="text-muted-foreground">{p.role}</div>
                    <dl className="my-4 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5">
                      {[
                        ["Here", p.start],
                        ["Home", p.from],
                        ["Buddy", p.buddy],
                        ["Ask about", p.ask],
                      ].map(([label, value]) => (
                        <React.Fragment key={label}>
                          <dt className="text-muted-foreground">{label}</dt>
                          <dd>{value}</dd>
                        </React.Fragment>
                      ))}
                    </dl>
                    <Button
                      variant={done ? "ghost" : "soft"}
                      className="mt-auto w-full"
                      aria-pressed={done}
                      onClick={() =>
                        setGreeted(g => (done ? g.filter(n => n !== p.name) : [...g, p.name]))
                      }
                    >
                      {done && <PikaIcon icon={CheckTickCircleIcon} />}
                      {done ? "Hello sent" : "Say hello"}
                    </Button>
                  </div>
                </li>
              );
            })}
          </ul>
        </section>

        <Panel
          look="tint"
          title="Cakes to order"
          hint="Birthdays and anniversaries"
          className="@5xl:col-span-4 @5xl:mt-5"
        >
          <ul className="flex h-full flex-col justify-around gap-3">
            {parties.map(p => (
              <li key={p.name} className="flex items-center gap-3 text-[13px]">
                <Cake candles={p.candles} />
                <div className="min-w-0">
                  <div className="truncate text-[15px] font-medium">{p.name}</div>
                  <div className="text-muted-foreground">{p.what}</div>
                </div>
                <span className="font-figure ml-auto shrink-0">{p.day}</span>
              </li>
            ))}
          </ul>
        </Panel>

        <Panel
          title="How people work"
          hint="One dot is one person"
          className="@5xl:col-span-5"
          bodyClassName="flex flex-col justify-center gap-4"
        >
          <p className="text-[15px]">
            <span className="font-figure text-2xl font-semibold tracking-tight">
              {percent(((people - modes[2]) / people) * 100)}
            </span>{" "}
            come in for at least part of the week
          </p>
          <DotChart
            label="How people work"
            data={["Office", "Mixed", "Remote"].map((label, i) => ({ label, value: modes[i] }))}
            dots={people}
            across={{ all: 16, design: 10, engineering: 14, care: 10 }[team]}
            className="[&_.flex-col]:flex-col! [&_.flex-col]:items-stretch! [&_.max-w-44]:max-w-xl"
          />
        </Panel>

        <Panel
          title="Pay"
          hint="Our average / market middle"
          className="@5xl:col-span-7"
          footer="Middle shade: our pay band. Blue: below market."
        >
          <BulletChart
            format={v => moneyShort(v * 1000)}
            items={pay[team].map(([label, value, target, low, high]) => ({
              label,
              value,
              target,
              ranges: [low, high],
              max: 150,
            }))}
          />
        </Panel>
      </div>
    </DashboardShell>
  );
}
