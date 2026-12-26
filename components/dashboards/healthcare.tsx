"use client";

import * as React from "react";
import { PikaIcon } from "@pikaicons/react";
import {
  CalendarIcon,
  CheckTickCircleIcon,
  GraphBarLineIcon,
  MedicalCrossIcon,
  MedicinePillCapsuleIcon,
  PhoneIcon,
  StethoscopeIcon,
  UserIcon,
} from "@pikaicons/core-free";
import { cn } from "@/lib/utils";
import type { Status } from "@/lib/dashlet";
import { ActivityFeed } from "@/components/dashlet/activity-feed";
import { Badge } from "@/components/dashlet/badge";
import { Button } from "@/components/dashlet/button";
import { Checklist } from "@/components/dashlet/checklist";
import { DashboardShell, type DashboardProps } from "@/components/dashlet/dashboard-shell";
import { Lamp } from "@/components/dashlet/lamp";
import { PageBar } from "@/components/dashlet/page-bar";
import { Panel } from "@/components/dashlet/panel";
import { Progress } from "@/components/dashlet/progress";
import { Segmented } from "@/components/dashlet/segmented";
import { Sparkline } from "@/components/dashlet/sparkline";
import { TimelineChart } from "@/components/dashlet/timeline-chart";
import { useWorkspacePages } from "@/components/dashlet/workspace-pages";

/* One row per bed: number, patient, age, state, why they are here, then pulse, oxygen and
   temperature as [eight hours ago, now], blood pressure and the next medicine. Null is a free bed. */
type Bed = [
  number,
  string,
  number,
  Status,
  string,
  [number, number],
  [number, number],
  [number, number],
  string,
  string,
];
// prettier-ignore
const beds: (Bed | [number, null])[] = [
  [1, "Rosa Klein", 81, "critical", "Pneumonia, breathing faster since noon", [92, 118], [95, 89], [37.9, 38.8], "98/60", "Antibiotic, 14:30"],
  [2, "Jonas Beck", 47, "good", "Knee operation, second day", [74, 72], [97, 98], [36.8, 36.7], "128/80", "Painkiller, 16:00"],
  [3, "Emil Holm", 66, "good", "Hernia operation, goes home today", [70, 71], [97, 97], [36.6, 36.6], "134/82", "None"],
  [4, "Aiko Mori", 58, "good", "Heart rhythm, watched for a day", [81, 76], [96, 97], [36.7, 36.8], "122/78", "Beta blocker, 18:00"],
  [5, null], [6, "Paul Mensah", 72, "warn", "Hip operation, dizzy when standing", [78, 97], [96, 95], [36.9, 37.2], "102/64", "Fluids, running"],
  [7, "Greta Voss", 69, "good", "Kidney stones", [77, 74], [97, 97], [37.1, 36.9], "130/84", "Painkiller, 15:30"],
  [8, "Karim Farah", 35, "good", "Appendix, goes home today", [68, 66], [99, 99], [36.8, 36.6], "118/74", "None"],
  [9, "Clara Nunes", 77, "good", "Broken wrist, lives alone", [73, 75], [96, 96], [36.5, 36.6], "138/80", "Painkiller, 17:00"],
  [10, "Yusuf Demir", 54, "warn", "Diabetes, sugar still high", [84, 88], [97, 97], [36.8, 37.0], "142/90", "Insulin, 14:45"],
  [11, "Marta Silva", 62, "good", "Gall bladder, first day", [80, 78], [96, 97], [37.0, 36.9], "126/78", "Painkiller, 16:30"],
  [12, "Oscar Blom", 88, "good", "Fall at home, tests are clear", [69, 70], [95, 96], [36.4, 36.5], "140/76", "None"],
  [13, "Linh Tran", 41, "critical", "After bowel surgery, fever and pain", [88, 112], [97, 94], [37.4, 39.1], "106/62", "Antibiotic, late by 20 min"],
  [14, "Hugo Martin", 59, "good", "Back operation, third day", [72, 71], [98, 98], [36.7, 36.7], "124/80", "Painkiller, 15:00"],
  [15, null], [16, "Edda Jonsson", 70, "good", "Heart failure, less water in the legs", [86, 79], [93, 96], [36.6, 36.6], "118/70", "Diuretic, 18:00"],
  [17, "Samir Aziz", 29, "good", "Broken leg, goes home today", [75, 72], [99, 99], [36.7, 36.6], "120/76", "None"],
  [18, "Nadia Roth", 83, "warn", "Infection, confused at night", [79, 90], [96, 94], [37.2, 37.7], "116/68", "Antibiotic, 16:00"],
  [19, "Viktor Hahn", 64, "good", "Stomach ulcer", [82, 77], [97, 97], [36.8, 36.7], "128/78", "Acid blocker, 18:00"],
  [20, "Isla Byrne", 52, "good", "Thyroid operation, first day", [76, 74], [98, 98], [36.9, 36.8], "122/74", "Painkiller, 17:30"],
];
const nurses = ["Maya Osei", "Ken Ito", "Lucia Vega", "Bo Chen"]; // five beds each
const nurseOf = (bed: number) => nurses[Math.floor((bed - 1) / 5)];
const words: Record<Status, string> = {
  critical: "Urgent",
  warn: "Watch",
  good: "Stable",
  idle: "Free",
};
/* Readings between two known values, one per hour. */
const wobble = [0, 0.2, 0.1, 0.35, 0.3, 0.6, 0.75, 1];
const line = ([from, to]: [number, number]) => wobble.map(w => from + (to - from) * w);

// prettier-ignore
const arrivals = [
  { id: "a1", label: "Peter Okoye, 61, from emergency", hint: "14:20" },
  { id: "a2", label: "Ingrid Solberg, 74, from surgery", hint: "15:00" },
  { id: "a3", label: "Luca Moretti, 38, from emergency", hint: "15:45" },
  { id: "a4", label: "Amira Haddad, 55, planned", hint: "17:00" },
];
const leaving = [3, 8, 17];
/* Minutes people wait at this moment, and the longest they should. */
const waits = [
  { label: "Emergency to ward", value: 74, limit: 60 },
  { label: "X-ray", value: 35, limit: 45 },
  { label: "Blood results", value: 52, limit: 60 },
  { label: "Medicines to take home", value: 96, limit: 90 },
];
/* Shifts today in hours. */
const shifts = [
  { label: "Maya Osei", items: [{ label: "Beds 1 to 5", start: 7, end: 15.5 }] },
  { label: "Ken Ito", items: [{ label: "Beds 6 to 10", start: 7, end: 15.5 }] },
  { label: "Lucia Vega", items: [{ label: "Beds 11 to 15", start: 9, end: 17.5 }] },
  { label: "Bo Chen", items: [{ label: "Beds 16 to 20", start: 13, end: 21.5 }] },
  { label: "Sana Malik", items: [{ label: "Beds 1 to 10", start: 15, end: 23 }] },
  { label: "Dr. Raj Patel", items: [{ label: "Doctor on call", start: 8, end: 20 }] },
];
const clock = (h: number) => `${String(Math.floor(h)).padStart(2, "0")}:${h % 1 ? "30" : "00"}`;

export default function Healthcare(props: DashboardProps) {
  const pages = useWorkspacePages({
    name: "Maya Osei",
    email: "maya@brannoc.example",
    company: "Brannoc Hospital",
  });
  const [id, setId] = React.useState(1);
  const [show, setShow] = React.useState<"All beds" | "Mine">("All beds");
  const [called, setCalled] = React.useState<number[]>([]);
  const [checked, setChecked] = React.useState<number[]>([]);
  const [gone, setGone] = React.useState<number[]>([]);

  const ward = beds.map(b => (gone.includes(b[0]) ? ([b[0], null] as [number, null]) : b));
  const taken = ward.filter((b): b is Bed => b[1] !== null);
  const urgent = taken
    .filter(b => b[3] !== "good" && !checked.includes(b[0]))
    .sort((a, b) => (a[3] === b[3] ? a[0] - b[0] : a[3] === "critical" ? -1 : 1));
  const open = taken.find(b => b[0] === id) ?? urgent[0] ?? taken[0];
  const [bed, name, age, state, why, pulse, oxygen, heat, pressure, medicine] = open;
  const readings = [
    { label: "Pulse", unit: "a minute", pair: pulse, off: pulse[1] > 100 },
    { label: "Oxygen", unit: "%", pair: oxygen, off: oxygen[1] < 94 },
    { label: "Temperature", unit: "°C", pair: heat, off: heat[1] > 38 },
  ];

  return (
    <DashboardShell
      data-color="teal"
      data-font="onest"
      data-cards="cell"
      layout="rail"
      navLook="dark"
      mark="soft"
      mainClassName="p-0 @5xl:p-0"
      brand={
        <>
          <PikaIcon icon={MedicalCrossIcon} className="text-primary-text size-6" />
          <span>Brannoc</span>
        </>
      }
      nav={pages.nav({}, [
        {
          items: (
            [
              ["Ward", StethoscopeIcon],
              ["Patients", UserIcon],
              ["Medicines", MedicinePillCapsuleIcon],
              ["Rota", CalendarIcon],
              ["Reports", GraphBarLineIcon],
            ] as const
          ).map(([label, icon]) => ({
            label,
            icon: <PikaIcon icon={icon} />,
            active: label === "Ward",
            badge: label === "Medicines" ? 1 : 0,
          })),
        },
      ])}
      {...pages.frame}
      bar={
        <PageBar
          path={[
            { label: "Brannoc Hospital", href: "#" },
            { label: "Surgery", href: "#" },
            { label: "Ward 4B" },
          ]}
          className="w-full"
        />
      }
      {...props}
    >
      <header className="flex flex-wrap items-end justify-between gap-x-8 gap-y-3 px-4 py-4 @5xl:px-5">
        <div>
          <h2 className="text-[22px] leading-tight font-medium tracking-tight">Ward 4B</h2>
          <p className="text-muted-foreground mt-0.5 text-[13px]">
            Friday 25 December, 14:12. Handover at 15:00.
          </p>
        </div>
        <dl className="flex flex-wrap gap-x-8 gap-y-2">
          {(["critical", "warn", "good", "idle"] as const).map(s => (
            <div key={s}>
              <dt>
                <Lamp status={s} className="text-muted-foreground text-xs">
                  {words[s]}
                </Lamp>
              </dt>
              <dd className="font-display text-xl leading-7 font-medium tabular-nums">
                {s === "idle" ? beds.length - taken.length : taken.filter(b => b[3] === s).length}
              </dd>
            </div>
          ))}
        </dl>
      </header>
      <div className="grid gap-px border-y @4xl:grid-cols-12">
        <Panel
          title="Who needs someone first"
          hint={`${urgent.length} patients`}
          className="@4xl:col-span-8"
          flush
        >
          <ul className="divide-y text-[13px]">
            {urgent.map(b => (
              <li key={b[0]} className={cn("flex items-center", b === open && "bg-soft")}>
                <button
                  type="button"
                  aria-pressed={b === open}
                  onClick={() => setId(b[0])}
                  className="hover:bg-muted/60 flex min-w-0 flex-1 items-center gap-4 px-3 py-2.5 text-left -outline-offset-2"
                >
                  <span className="font-figure w-6 text-center text-[15px] font-medium">
                    {b[0]}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center gap-2 font-medium">
                      <span className="truncate">{b[1]}</span>
                      <Badge tone={b[3] === "critical" ? "critical" : "warn"}>{words[b[3]]}</Badge>
                    </span>
                    <span className="text-muted-foreground block text-xs text-pretty">{b[4]}</span>
                  </span>
                  {(["Pulse", "Oxygen"] as const).map((label, i) => {
                    const pair = i ? b[6] : b[5];
                    return (
                      <span key={label} className="hidden w-34 items-center gap-2 @xl:flex">
                        <Sparkline
                          values={line(pair)}
                          className="h-6 w-14"
                          color="var(--foreground)"
                        />
                        <span className="text-muted-foreground text-[11px] leading-4">
                          {label}
                          <b className="font-figure text-foreground block text-[13px] font-medium">
                            {pair[1]}
                            {i === 1 && "%"}
                          </b>
                        </span>
                      </span>
                    );
                  })}
                </button>
              </li>
            ))}
            {!urgent.length && (
              <li className="text-muted-foreground flex items-center gap-2 px-4 py-8">
                <PikaIcon icon={CheckTickCircleIcon} size={18} className="text-good-text" />
                Everyone has been seen.
                <Button size="sm" variant="ghost" onClick={() => setChecked([])}>
                  Start again
                </Button>
              </li>
            )}
          </ul>
        </Panel>

        <Panel
          title={`Bed ${bed}`}
          hint={`Nurse ${nurseOf(bed)}`}
          className="@4xl:col-span-4 @4xl:row-span-2"
          bodyClassName="flex flex-col text-[13px]"
        >
          <div className="flex items-start justify-between gap-3">
            <p className="text-lg leading-6 font-medium">
              {name}, <span className="text-muted-foreground font-normal">{age}</span>
            </p>
            <Lamp status={state}>{words[state]}</Lamp>
          </div>
          <p className="text-muted-foreground mt-1 text-pretty">{why}</p>
          <ul className="my-4 divide-y border-y">
            {readings.map(r => (
              <li key={r.label} className="flex items-center gap-3 py-2.5">
                <span className="w-24">{r.label}</span>
                <Sparkline
                  values={line(r.pair)}
                  className="h-7 min-w-0 flex-1"
                  color={r.off ? "var(--critical)" : undefined}
                />
                <span className="w-26 text-right">
                  <b
                    className={cn(
                      "font-figure text-[17px] font-medium",
                      r.off && "text-critical-text",
                    )}
                  >
                    {r.pair[1]}
                  </b>{" "}
                  <span className="text-muted-foreground text-xs">{r.unit}</span>
                </span>
              </li>
            ))}
            <li className="flex justify-between py-2.5">
              Blood pressure <b className="font-figure text-[17px] font-medium">{pressure}</b>
            </li>
            <li className="flex justify-between gap-3 py-2.5">
              Next medicine <span className="text-right">{medicine}</span>
            </li>
          </ul>
          <ActivityFeed
            className="mb-4"
            items={[
              ...(checked.includes(bed)
                ? [{ time: "14:12", title: "Seen by Maya Osei", status: "good" as const }]
                : []),
              ...(called.includes(bed)
                ? [
                    {
                      time: "14:12",
                      title: "Dr. Raj Patel called to the bed",
                      status: "good" as const,
                    },
                  ]
                : []),
              { time: "14:00", title: `Readings taken by ${nurseOf(bed)}` },
              { time: "09:30", title: "Seen on the round by Dr. Raj Patel" },
            ]}
          />
          <div className="mt-auto grid gap-2">
            <Button disabled={called.includes(bed)} onClick={() => setCalled([...called, bed])}>
              <PikaIcon icon={PhoneIcon} />
              {called.includes(bed) ? "Dr. Patel is on the way" : "Call Dr. Patel"}
            </Button>
            {state !== "good" && (
              <Button
                variant="secondary"
                aria-pressed={checked.includes(bed)}
                onClick={() =>
                  setChecked(
                    checked.includes(bed) ? checked.filter(c => c !== bed) : [...checked, bed],
                  )
                }
              >
                {checked.includes(bed) ? "Put back on the list" : "I have seen this patient"}
              </Button>
            )}
          </div>
        </Panel>

        <Panel
          title="Beds"
          hint={`${taken.length} of ${beds.length} taken`}
          className="@4xl:col-span-8"
          action={
            <Segmented
              label="Which beds"
              options={["All beds", "Mine"]}
              value={show}
              onChange={setShow}
            />
          }
        >
          <ul className="grid grid-cols-2 gap-1.5 @lg:grid-cols-3 @5xl:grid-cols-5">
            {ward
              .filter(b => show === "All beds" || nurseOf(b[0]) === nurses[0])
              .map(b => (
                <li key={b[0]}>
                  <button
                    type="button"
                    disabled={b[1] === null}
                    aria-pressed={b === open}
                    onClick={() => setId(b[0])}
                    className={cn(
                      "aria-pressed:outline-primary block h-full w-full rounded-md px-2.5 py-2 text-left text-xs aria-pressed:outline-2",
                      b[1] === null
                        ? "text-muted-foreground border border-dashed"
                        : "bg-tray hover:bg-accent ring-foreground/6 ring-1 ring-inset",
                      b[3] === "critical" && "bg-critical/10",
                      b[3] === "warn" && "bg-warn/14",
                    )}
                  >
                    <span className="flex items-center justify-between">
                      <span className="font-figure text-[13px] font-medium">{b[0]}</span>
                      <Lamp status={b[3] ?? "idle"} className="text-[11px]">
                        {words[b[3] ?? "idle"]}
                      </Lamp>
                    </span>
                    <span className="mt-1 block truncate font-medium">{b[1] ?? "Ready"}</span>
                    <span className="text-muted-foreground block truncate text-[11px]">
                      {nurseOf(b[0])}
                    </span>
                  </button>
                </li>
              ))}
          </ul>
        </Panel>

        <Checklist label="Arrivals today" className="@4xl:col-span-4" tasks={arrivals} />
        <Checklist
          label="Going home today"
          className="@4xl:col-span-4"
          tasks={leaving.map(n => ({
            id: String(n),
            label: beds[n - 1][1],
            hint: `Bed ${n}`,
            done: gone.includes(n),
          }))}
          onChange={list => setGone(list.filter(t => t.done).map(t => Number(t.id)))}
        />
        <Panel
          title="Waiting times now"
          hint="Against the longest allowed"
          className="@4xl:col-span-4"
        >
          <ul className="space-y-4">
            {waits.map(w => (
              <li key={w.label}>
                <Progress
                  label={w.label}
                  value={w.value}
                  max={120}
                  status={w.value > w.limit ? "warn" : "idle"}
                  format={v => `${v} of ${w.limit} min${v > w.limit ? ", over" : ""}`}
                />
              </li>
            ))}
          </ul>
        </Panel>
        <Panel title="On shift" hint="07:00 to 23:00" className="@4xl:col-span-12">
          <div className="overflow-x-auto pb-1">
            <TimelineChart
              className="min-w-[36rem]"
              label="Shifts today"
              rows={shifts}
              domain={[7, 23]}
              now={14.2}
              marks={[7, 9, 11, 13, 15, 17, 19, 21, 23].map(at => ({ at, label: clock(at) }))}
              format={clock}
            />
          </div>
        </Panel>
      </div>
    </DashboardShell>
  );
}
