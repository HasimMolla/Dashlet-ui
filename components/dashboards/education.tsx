"use client";

import * as React from "react";
import { PikaIcon } from "@pikaicons/react";
import { EnvelopeIcon } from "@pikaicons/core-free";
import { MONTHS } from "@/lib/demo";
import { number, percent, sum, type Status } from "@/lib/dashlet";
import { Badge } from "@/components/dashlet/badge";
import { BarChart } from "@/components/dashlet/bar-chart";
import { Button } from "@/components/dashlet/button";
import { DashboardShell, type DashboardProps } from "@/components/dashlet/dashboard-shell";
import { DataTable } from "@/components/dashlet/data-table";
import { Heatmap } from "@/components/dashlet/heatmap";
import { Lamp } from "@/components/dashlet/lamp";
import { LineChart } from "@/components/dashlet/line-chart";
import { Panel } from "@/components/dashlet/panel";
import { Progress } from "@/components/dashlet/progress";
import { Segmented } from "@/components/dashlet/segmented";
import { Select } from "@/components/dashlet/select";
import { useWorkspacePages } from "@/components/dashlet/workspace-pages";

/* Each class: pupils, how many are away today, usual attendance. */
// prettier-ignore
const classes = [
  { id: "7A", pupils: 28, away: 1, usual: 97 }, { id: "7B", pupils: 27, away: 2, usual: 95 },
  { id: "8A", pupils: 29, away: 2, usual: 95 }, { id: "8B", pupils: 28, away: 4, usual: 92 },
  { id: "9A", pupils: 30, away: 2, usual: 94 }, { id: "9B", pupils: 29, away: 6, usual: 89 },
  { id: "10A", pupils: 27, away: 1, usual: 96 }, { id: "10B", pupils: 28, away: 3, usual: 93 },
];
/* How each of the 16 weeks since 7 September differed from usual, in points. */
const weeks = [2, 2, 1.5, 1, 1, 0.5, 0, -1, 1, 0.5, -1.5, -3, -4, -2.5, -1, 0];
const names = weeks.map((_, i) => {
  const monday = new Date(Date.UTC(2026, 8, 7 + i * 7));
  return `${monday.getUTCDate()} ${MONTHS[monday.getUTCMonth()]}`;
});
const attendance = (usual: number, seed: number) =>
  weeks.map((w, i) =>
    Math.min(100, Math.round(usual + w * (1 + seed / 6) + (((i * 7 + seed * 5) % 5) - 2) / 2)),
  );

/* Pupils someone should talk to: attendance, marks in September and now, the reason in one line. */
// prettier-ignore
const pupils = [
  { id: "p1", name: "Milo Hartmann", class: "9B", here: 71, marks: [64, 48], reason: "Away eleven Mondays", status: "critical", owner: "Omar Haddad", drop: 24 },
  { id: "p2", name: "Aylin Kaya", class: "8B", here: 94, marks: [78, 55], reason: "Marks fell in three subjects", status: "critical", owner: "Nora Quinn", drop: 3 },
  { id: "p3", name: "Jonah Meyer", class: "10B", here: 88, marks: [59, 54], reason: "No homework since November", status: "warn", owner: "Ken Ito", drop: 8 },
  { id: "p4", name: "Sade Bello", class: "9B", here: 82, marks: [71, 69], reason: "Late nine times this month", status: "warn", owner: "Omar Haddad", drop: 13 },
  { id: "p5", name: "Finn Larsen", class: "7B", here: 90, marks: [66, 60], reason: "New here, sits alone at lunch", status: "warn", owner: "Lucia Vega", drop: 5 },
  { id: "p6", name: "Ela Novak", class: "8A", here: 86, marks: [73, 72], reason: "Long illness, needs the notes", status: "warn", owner: "Nora Quinn", drop: 16 },
];
/* Marks of the December tests: pupils per band, lowest first. Each subject adds up to every pupil. */
const bands = ["0–39", "40–49", "50–59", "60–69", "70–79", "80–89", "90–100"];
const tests = {
  Maths: [14, 24, 39, 55, 48, 32, 14],
  English: [6, 15, 34, 62, 61, 36, 12],
  Science: [10, 21, 41, 58, 53, 31, 12],
};
/* Lessons of today that are not over yet. An empty teacher needs cover. */
// prettier-ignore
const lessons = [
  { time: "10:50", what: "Maths", class: "9B", room: "Room 204", who: "Omar Haddad", now: true },
  { time: "10:50", what: "Chemistry", class: "10A", room: "Lab 1", who: "Sana Malik", now: true },
  { time: "11:45", what: "English", class: "8B", room: "Room 112", who: "", now: false },
  { time: "11:45", what: "History", class: "7A", room: "Room 108", who: "Eli Stone", now: false },
  { time: "13:30", what: "Sport", class: "9A", room: "Gym", who: "", now: false },
  { time: "13:30", what: "Physics", class: "10B", room: "Lab 2", who: "Ken Ito", now: false },
];
const free = ["Choose cover", "Lucia Vega", "Raj Patel", "Ines Duarte"];
/* Homework due today. */
const homework = [
  { what: "Fractions, sheet 12", class: "7B", in: 24 },
  { what: "Essay: a place I know", class: "8A", in: 25 },
  { what: "Map of trade routes", class: "9A", in: 21 },
  { what: "Lab report, acids", class: "10B", in: 13 },
];
const years = ["All", "7", "8", "9", "10"];
const yearOf = (id: string) => id.replace(/\D/g, "");

export default function Education(props: DashboardProps) {
  const pages = useWorkspacePages({
    name: "Nora Quinn",
    email: "nora@lindenfield.example",
    company: "Lindenfield School",
  });
  const [year, setYear] = React.useState("All");
  const [id, setId] = React.useState("p1");
  const [steps, setSteps] = React.useState<Record<string, string>>({});
  const [cover, setCover] = React.useState<Record<string, string>>({});
  const [subject, setSubject] = React.useState<keyof typeof tests>("Maths");

  const inYear = (c: string) => year === "All" || yearOf(c) === year;
  const shown = classes.filter(c => inYear(c.id));
  const all = sum(shown.map(c => c.pupils));
  const away = sum(shown.map(c => c.away));
  const list = pupils.filter(p => inYear(p.class));
  const open = list.find(p => p.id === id) ?? list[0];
  const missing = lessons.filter(l => !l.who && !cover[l.class]).length;
  const marks = tests[subject];
  const passed = (sum(marks.slice(2)) / sum(marks)) * 100;

  return (
    <DashboardShell
      data-color="blue"
      data-font="figtree"
      data-cards="tray"
      layout="top"
      navLook="solid"
      mark="soft"
      mainClassName="mx-auto w-full max-w-[1440px]"
      brand={
        <>
          <span className="bg-foreground grid size-6 shrink-0 place-items-center rounded-sm text-xs font-semibold text-(--primary)">
            L
          </span>
          Lindenfield School
        </>
      }
      nav={pages.nav({}, [
        {
          items: ["Today", "Pupils", "Timetable", "Marks", "Messages"].map(label => ({
            label,
            icon: null,
            active: label === "Today",
            badge: label === "Timetable" ? missing : 0,
          })),
        },
      ])}
      {...pages.frame}
      title="Last day of term"
      description="Friday 25 December 2026, 11:20"
      actions={
        <Segmented
          label="Year"
          size="md"
          options={years.map(value => ({
            value,
            label: value === "All" ? "Whole school" : `Year ${value}`,
          }))}
          value={year}
          onChange={setYear}
        />
      }
      {...props}
    >
      <div className="grid gap-(--gap) @4xl:grid-cols-12">
        <Panel title="Who is here" hint="Percent per week" className="@4xl:col-span-12">
          <div className="grid gap-x-8 gap-y-5 @3xl:grid-cols-[13rem_minmax(0,1fr)]">
            <div>
              <div className="font-display text-[28px] leading-none font-medium tracking-tight tabular-nums">
                {percent(((all - away) / all) * 100, 1)}
              </div>
              <p className="text-muted-foreground mt-2 text-[13px]">
                {number(all - away)} of {number(all)} pupils are here today
              </p>
              <ul className="mt-4 divide-y border-t text-[13px]">
                {[...shown]
                  .sort((a, b) => b.away / b.pupils - a.away / a.pupils)
                  .slice(0, 3)
                  .map(c => (
                    <li key={c.id} className="flex justify-between py-2">
                      {c.id}
                      <span className="text-muted-foreground">{c.away} away</span>
                    </li>
                  ))}
              </ul>
            </div>
            <div className="overflow-x-auto">
              <Heatmap
                className="min-w-[36rem]"
                label="Attendance per class and week, in percent"
                rows={shown.map(c => c.id)}
                columns={names}
                values={shown.map(c => attendance(c.usual, classes.indexOf(c)))}
                format={v => `${v}`}
                rowHeight={24}
                print
              />
            </div>
          </div>
        </Panel>

        <Panel
          title="Pupils who need attention"
          hint={`${list.length} pupils`}
          className="@4xl:col-span-8"
          flush
        >
          <DataTable
            label="Pupils who need attention"
            rows={list}
            onRowClick={p => setId(p.id)}
            columns={[
              { key: "name", label: "Pupil" },
              { key: "class", label: "Class", hideBelow: "sm" },
              {
                key: "reason",
                label: "Reason",
                cell: p => <Lamp status={p.status as Status}>{p.reason}</Lamp>,
              },
              {
                key: "here",
                label: "Here",
                align: "right",
                format: (v: number) => percent(v),
                hideBelow: "md",
              },
              {
                key: "owner",
                label: "Next step",
                hideBelow: "sm",
                cell: p =>
                  steps[p.id] ? (
                    <Badge tone="good">{steps[p.id]}</Badge>
                  ) : (
                    <span className="text-muted-foreground">Open</span>
                  ),
              },
            ]}
          />
        </Panel>
        <Panel
          title={open?.name ?? "Nobody"}
          hint={open && `Class ${open.class}`}
          className="@4xl:col-span-4"
          bodyClassName="flex flex-col text-[13px]"
        >
          {open ? (
            <>
              <LineChart
                key={open.id}
                label={`Attendance of ${open.name} per week`}
                data={weeks.map((w, i) => ({
                  week: names[i],
                  here: Math.max(
                    20,
                    Math.min(100, Math.round((open.here + open.drop * (0.9 - i / 8) + w) / 5) * 5),
                  ),
                }))}
                x="week"
                series={[{ key: "here", label: "Attendance" }]}
                domain={[0, 100]}
                format={v => percent(v)}
                height={128}
              />
              <dl className="my-3 divide-y border-y [&>div]:flex [&>div]:justify-between [&>div]:gap-3 [&>div]:py-2">
                <div>
                  <dt className="text-muted-foreground">Marks since September</dt>
                  <dd className="font-figure">
                    {open.marks[0]} to {open.marks[1]}
                  </dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Class teacher</dt>
                  <dd>{open.owner}</dd>
                </div>
              </dl>
              {steps[open.id] ? (
                <div className="mt-auto flex items-center justify-between gap-3">
                  <Lamp status="good">{steps[open.id]} today</Lamp>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => setSteps({ ...steps, [open.id]: "" })}
                  >
                    Undo
                  </Button>
                </div>
              ) : (
                <div className="mt-auto flex flex-wrap gap-2">
                  <Button
                    size="sm"
                    onClick={() => setSteps({ ...steps, [open.id]: "Family written to" })}
                  >
                    <PikaIcon icon={EnvelopeIcon} /> Write to the family
                  </Button>
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => setSteps({ ...steps, [open.id]: "Talk planned" })}
                  >
                    Plan a talk
                  </Button>
                </div>
              )}
            </>
          ) : (
            <p className="text-muted-foreground m-auto py-10">
              No pupil in this year needs attention.
            </p>
          )}
        </Panel>

        <Panel
          title="Lessons today"
          hint={missing ? `${missing} without a teacher` : "All covered"}
          className="@4xl:col-span-5"
        >
          <ul className="-my-1.5 divide-y text-[13px]">
            {lessons.map(l => (
              <li key={l.class} className="flex min-h-12 items-center gap-3 py-1.5">
                <span className="font-figure text-muted-foreground w-10 text-xs">{l.time}</span>
                <span className="min-w-0 flex-1">
                  <span className="font-medium">
                    {l.what}, {l.class}
                  </span>
                  <span className="text-muted-foreground flex flex-wrap gap-x-2 text-xs">
                    {`${l.now ? "Now, " : ""}${l.room}`}
                    {!l.who && (
                      <Lamp status={cover[l.class] ? "good" : "warn"} className="text-xs">
                        {cover[l.class] ? "Covered" : "No teacher"}
                      </Lamp>
                    )}
                  </span>
                </span>
                {l.who ? (
                  <span className="text-muted-foreground">{l.who}</span>
                ) : (
                  <Select
                    inline
                    size="sm"
                    label={`Cover for ${l.what}, ${l.class}`}
                    options={free}
                    value={cover[l.class] || free[0]}
                    onChange={e =>
                      setCover({
                        ...cover,
                        [l.class]: e.target.value === free[0] ? "" : e.target.value,
                      })
                    }
                  />
                )}
              </li>
            ))}
          </ul>
        </Panel>
        <Panel
          title="December tests"
          className="@4xl:col-span-4"
          action={
            <Segmented
              label="Subject"
              options={Object.keys(tests) as (keyof typeof tests)[]}
              value={subject}
              onChange={setSubject}
            />
          }
          footer={`${percent(passed)} of ${sum(marks)} pupils have 50 or more`}
        >
          <BarChart
            label={`Pupils per mark in ${subject}`}
            data={bands.map((band, i) => ({ band, pupils: marks[i] }))}
            x="band"
            series={[{ key: "pupils", label: "Pupils" }]}
            highlight={(_, i) => i > 1}
            axis={false}
            labels
            height={232}
          />
        </Panel>
        <Panel title="Homework due today" className="@4xl:col-span-3">
          <ul className="space-y-5">
            {homework.map(h => {
              const size = classes.find(c => c.id === h.class)!.pupils;
              return (
                <li key={h.what}>
                  <Progress
                    label={h.what}
                    value={h.in}
                    max={size}
                    format={v => `${v} of ${size}`}
                    hint={`Class ${h.class}`}
                  />
                </li>
              );
            })}
          </ul>
        </Panel>
      </div>
    </DashboardShell>
  );
}
