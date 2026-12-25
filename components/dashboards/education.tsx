"use client";

import * as React from "react";
import { PikaIcon } from "@pikaicons/react";
import {
  AwardMedalIcon,
  BallFootballIcon,
  CalendarIcon,
  ChatIcon,
  CheckTickCircleIcon,
  ClipboardCheckIcon,
  MusicBeamNoteIcon,
  PaintBrushIcon,
  PencilScaleDuoSolidIcon,
  PhoneIcon,
  UserIcon,
} from "@pikaicons/core-free";
import { noise } from "@/lib/demo";
import { percent, sum } from "@/lib/dashlet";
import { cn } from "@/lib/utils";
import { Avatar } from "@/components/dashlet/avatar";
import { Button } from "@/components/dashlet/button";
import { CalendarHeatmap } from "@/components/dashlet/calendar-heatmap";
import { Checklist, type Task } from "@/components/dashlet/checklist";
import { DashboardShell, type DashboardProps } from "@/components/dashlet/dashboard-shell";
import { Delta } from "@/components/dashlet/delta";
import { Mascot } from "@/components/dashlet/mascot";
import { Panel } from "@/components/dashlet/panel";
import { PersonCard } from "@/components/dashlet/person-card";
import { Segmented } from "@/components/dashlet/segmented";

/* One letter per hour from 08:00. The same letter twice is a double lesson. */
const subjects: Record<string, { name: string; room: string; color: string }> = {
  S: { name: "Science", room: "Lab 2", color: "var(--chart-1)" },
  M: { name: "Maths", room: "Room 4", color: "var(--chart-5)" },
  E: { name: "English", room: "Room 11", color: "var(--chart-4)" },
  H: { name: "History", room: "Room 7", color: "var(--chart-6)" },
  A: { name: "Art", room: "Studio", color: "var(--chart-3)" },
  P: { name: "Sport", room: "Gym", color: "var(--chart-2)" },
};
const classes = {
  "8A": {
    week: ["MMEH AA", "SSME PP", "EHMM SA", "HESS ME", "PPEM SH"],
    marks: { S: [71, 68], M: [66, 70], E: [74, 70], H: [78, 72], A: [84, 88], P: [81, 77] },
  },
  "8B": {
    week: ["ESSM HP", "MMHE SS", "PPEM AA", "SEHM EM", "HMES AA"],
    marks: { S: [76, 68], M: [73, 69], E: [70, 74], H: [65, 60], A: [88, 82], P: [79, 75] },
  },
  "8C": {
    week: ["PPMS EE", "HEEM AS", "SSHE MM", "MMAA HE", "ESMH PP"],
    marks: { S: [62, 67], M: [61, 57], E: [77, 70], H: [71, 75], A: [80, 74], P: [90, 86] },
  },
};
type ClassName = keyof typeof classes;
const days = ["Mon 21", "Tue 22", "Wed 23", "Thu 24", "Fri 25"];
const clubs = [
  { name: "Choir", day: 1, icon: MusicBeamNoteIcon },
  { name: "Painting", day: 2, icon: PaintBrushIcon },
  { name: "Football", day: 3, icon: BallFootballIcon },
];

/* Pupils away on each day from 1 September, a Tuesday. Nobody is in at weekends or on the autumn break. */
const pupils = 28;
const closed = (i: number) => (i + 1) % 7 > 4 || (i > 54 && i < 60);
const away = (seed: number) => {
  const random = noise(seed);
  return Array.from({ length: 116 }, (_, i) => {
    const r = random();
    return closed(i) ? 0 : Math.floor(r * r * 4 + (i > 69 && i < 84 ? 3 : 0));
  });
};
const absent = { "8A": away(11), "8B": away(5), "8C": away(8) };

const calls = [
  {
    name: "Leo Marchetti",
    group: "8B",
    away: 6,
    last: "12 Nov",
    why: "No note since Tuesday.",
    who: "his father",
  },
  {
    name: "Amina Yusuf",
    group: "8A",
    away: 1,
    last: "Never",
    why: "Maths fell from 81 to 58.",
    who: "her mother",
  },
  {
    name: "Jan Nowak",
    group: "8C",
    away: 4,
    last: "3 Dec",
    why: "Five homeworks missing.",
    who: "his mother",
  },
];

const marking: Task[] = [
  { id: "1", label: "Lab reports, 8B", hint: "28 for Monday" },
  { id: "2", label: "Quiz on cells, 8A", hint: "26 for Monday", done: true },
  { id: "3", label: "Volcano models, 8C", hint: "9 for Tuesday" },
  { id: "4", label: "Reading notes, 8A", hint: "26 for Thursday" },
];

/** Monday to Friday by the hour. It is Friday, a quarter to eleven. */
function Timetable({ week }: { week: string[] }) {
  return (
    <div className="grid h-full grid-cols-[2.25rem_repeat(4,minmax(0,1fr))_minmax(0,1.2fr)] grid-rows-[2.75rem_repeat(4,minmax(4rem,1fr))_2.25rem_repeat(2,minmax(4rem,1fr))_3.25rem] gap-x-1 text-xs @2xl:grid-cols-[3rem_repeat(4,minmax(0,1fr))_minmax(0,1.2fr)] @2xl:gap-x-2 @2xl:text-[13px]">
      <div className="bg-soft border-primary/45 col-start-6 row-span-full rounded-2xl border-2 border-dotted" />
      {days.map((d, i) => (
        <div key={d} style={{ gridArea: `1 / ${i + 2}` }} className="relative m-auto">
          <span
            className={cn(i === 4 && "bg-primary text-primary-foreground rounded-full px-2.5 py-1")}
          >
            {d}
          </span>
        </div>
      ))}
      {Array.from({ length: 8 }, (_, i) => (
        <div
          key={i}
          style={{ gridArea: `${i + 2} / 1 / auto / -1` }}
          className="border-input text-muted-foreground relative border-t-2 border-dotted pt-1 text-[11px]"
        >
          {String(i + 8).padStart(2, "0")}:00
          {i === 4 && (
            <span className="absolute top-1.5 left-9 px-2.5 text-xs @2xl:left-14">Lunch</span>
          )}
        </div>
      ))}
      {week.flatMap((day, d) =>
        [...day.matchAll(/(\w)\1*/g)].map(m => {
          const s = subjects[m[1]];
          const next = d === 4 && m.index === 3 && m[1] === "S";
          return (
            <div
              key={`${d}${m.index}`}
              style={{
                gridArea: `${m.index + 2} / ${d + 2} / span ${m[0].length}`,
                background: next
                  ? "var(--primary)"
                  : `color-mix(in oklab, ${s.color} 16%, var(--card))`,
              }}
              className={cn(
                "relative my-[3px] rounded-lg p-1.5 leading-tight @2xl:px-2.5 @2xl:py-2",
                d === 4 && "mx-1 @2xl:mx-1.5",
                next && "text-primary-foreground",
              )}
            >
              <div className="font-medium">
                <span className="sr-only">
                  {days[d]}, {m.index + 8}:00:{" "}
                </span>
                {s.name}
              </div>
              <div
                className={cn("mt-0.5 text-[11px] @2xl:text-xs", !next && "text-muted-foreground")}
              >
                {s.room}
                {next && ", you are next"}
              </div>
            </div>
          );
        }),
      )}
      <div style={{ gridArea: "4 / 6" }} className="relative">
        <span className="border-primary absolute inset-x-0 top-3/4 border-t-2" />
        <span className="bg-primary absolute top-3/4 left-0 size-2.5 -translate-x-1/2 translate-y-[-4px] rounded-full" />
        <span className="sr-only">Now 10:45</span>
      </div>
      {clubs.map(c => (
        <div
          key={c.name}
          style={{ gridArea: `9 / ${c.day + 2}` }}
          className="border-input my-[3px] flex items-center gap-2 rounded-lg border-2 border-dotted px-1.5 @2xl:px-2.5"
        >
          <PikaIcon icon={c.icon} className="hidden size-4 @2xl:block" />
          {c.name}
        </div>
      ))}
    </div>
  );
}

/** Each subject on one scale: a ring for last term, a full dot for this one. */
function Marks({ marks }: { marks: Record<string, number[]> }) {
  const at = (v: number) => `${(v - 50) * 2}%`;
  const row = "grid grid-cols-[3.25rem_1fr_3.75rem] items-center gap-3";
  const move = "absolute top-1/2 transition-all duration-500 motion-reduce:transition-none";
  return (
    <>
      <div className="text-muted-foreground mb-3.5 flex items-center gap-1.5 text-xs">
        <span className="size-2.5 rounded-full border-2 border-current" /> Last term
        <span className="ml-3 size-2.5 rounded-full bg-current" /> This term
      </div>
      <ul className="space-y-3 text-[13px]">
        {Object.entries(marks).map(([key, [now, last]]) => (
          <li key={key} className={row}>
            {subjects[key].name}
            <span className="relative h-4" style={{ color: subjects[key].color }}>
              <span className="border-input absolute inset-x-0 top-1/2 -translate-y-1/2 border-t-2 border-dotted" />
              <span
                className={cn(move, "h-[3px] -translate-y-1/2 bg-current")}
                style={{ left: at(Math.min(now, last)), width: at(50 + Math.abs(now - last)) }}
              />
              <span
                className={cn(
                  move,
                  "bg-card size-3 -translate-1/2 rounded-full border-2 border-current",
                )}
                style={{ left: at(last) }}
              />
              <span
                className={cn(
                  move,
                  "ring-card size-3.5 -translate-1/2 rounded-full bg-current ring-2",
                )}
                style={{ left: at(now) }}
              />
            </span>
            <span className="flex justify-between">
              <span className="font-medium">
                {now}
                <span className="sr-only">, last term {last}</span>
              </span>
              <Delta value={now - last} digits={0} suffix="" />
            </span>
          </li>
        ))}
      </ul>
      <div className={cn(row, "text-muted-foreground mt-1.5 text-[11px]")} aria-hidden>
        <span className="col-start-2 flex justify-between">
          <span>50</span>
          <span>100</span>
        </span>
      </div>
    </>
  );
}

export default function Education(props: DashboardProps) {
  const [name, setName] = React.useState<ClassName>("8B");
  const [tasks, setTasks] = React.useState(marking);
  const [called, setCalled] = React.useState<string[]>([]);
  const { week, marks } = classes[name];
  const list = absent[name];
  const open = list.filter((_, i) => !closed(i)).length;
  return (
    <DashboardShell
      data-color="violet"
      data-font="bricolage"
      data-cards="dotted"
      layout="sidebar"
      brand={
        <>
          <PikaIcon icon={PencilScaleDuoSolidIcon} className="text-primary-text size-5" /> Maple Row
          School
        </>
      }
      nav={[
        {
          items: [
            { label: "This week", icon: <PikaIcon icon={CalendarIcon} />, active: true },
            { label: "Classes", icon: <PikaIcon icon={UserIcon} /> },
            {
              label: "Marking",
              icon: <PikaIcon icon={ClipboardCheckIcon} />,
              badge: tasks.filter(t => !t.done).length,
            },
            { label: "Marks", icon: <PikaIcon icon={AwardMedalIcon} /> },
            { label: "Attendance", icon: <PikaIcon icon={CheckTickCircleIcon} /> },
            { label: "Messages", icon: <PikaIcon icon={ChatIcon} /> },
          ],
        },
        {
          label: "Clubs",
          items: clubs.map(c => ({ label: c.name, icon: <PikaIcon icon={c.icon} /> })),
        },
      ]}
      account={
        <div className="flex items-center gap-2.5 px-1.5 text-[13px]">
          <Avatar name="Ines Duarte" shape="circle" />
          <div className="hidden @3xl:block">
            <div className="font-medium">Ines Duarte</div>
            <div className="text-muted-foreground text-xs">Head of year 8</div>
          </div>
        </div>
      }
      {...props}
    >
      <header className="mb-6 flex flex-wrap items-center justify-between gap-x-6 gap-y-4 pt-3">
        <div className="flex min-w-0 items-end gap-3.5">
          <Mascot
            outfit="grad"
            className="w-12 shrink-0 dark:drop-shadow-[0_0_1px_var(--muted-foreground)]"
          />
          <h2 className="border-input rounded-2xl rounded-bl-none border-2 border-dotted px-4 py-2.5 text-lg/6 font-medium tracking-tight text-balance">
            Good morning, Ines. Science with 8B starts in 15 minutes, in lab 2.
          </h2>
        </div>
        <div className="text-muted-foreground flex items-center gap-3 text-[13px]">
          Class
          <Segmented
            label="Class"
            size="md"
            options={["8A", "8B", "8C"]}
            value={name}
            onChange={setName}
          />
        </div>
      </header>
      <div className="grid gap-5 @6xl:grid-cols-12">
        <section aria-label={`Timetable of ${name}`} className="@6xl:col-span-8">
          <Timetable week={week} />
        </section>
        <div className="grid gap-5 @2xl:grid-cols-2 @6xl:col-span-4 @6xl:grid-cols-1">
          <Panel title="Marks" hint={`Average of ${name}, out of 100`}>
            <Marks marks={marks} />
          </Panel>
          <Checklist label="Marking to do" tasks={tasks} onChange={setTasks} />
        </div>
        <Panel title="Attendance" hint={`${name}, since 1 September`} className="@6xl:col-span-4">
          <div className="mb-3 flex items-center gap-3">
            <span className="font-display text-[28px] leading-none font-medium tracking-tight">
              {percent(100 - (sum(list) / (open * pupils)) * 100, 1)}
            </span>
            <span className="text-muted-foreground text-xs leading-snug">
              Bigger dots, more pupils away.
              <br /> A cold went round in November.
            </span>
          </div>
          <CalendarHeatmap
            label={`Pupils of ${name} away per day`}
            start="2026-09-01"
            values={list}
            format={v => `${v} away`}
          />
        </Panel>
        <section className="flex flex-col @6xl:col-span-8">
          <h3 className="font-display pb-3 text-lg font-medium tracking-tight">
            Pupils who need a call
          </h3>
          <div className="grid flex-1 gap-4 @2xl:grid-cols-3">
            {calls.map(c => {
              const done = called.includes(c.name);
              return (
                <PersonCard
                  key={c.name}
                  name={c.name}
                  role={`Class ${c.group}`}
                  facts={[
                    { label: "Days away", value: c.away },
                    { label: "Last call", value: done ? "Today" : c.last },
                  ]}
                >
                  <p className="w-full pb-1 text-[13px]">{c.why}</p>
                  <Button
                    size="sm"
                    variant={done ? "ghost" : "soft"}
                    aria-pressed={done}
                    onClick={() =>
                      setCalled(done ? called.filter(n => n !== c.name) : [...called, c.name])
                    }
                  >
                    <PikaIcon icon={done ? CheckTickCircleIcon : PhoneIcon} />
                    {done ? "Called just now" : `Call ${c.who}`}
                  </Button>
                </PersonCard>
              );
            })}
          </div>
        </section>
      </div>
    </DashboardShell>
  );
}
