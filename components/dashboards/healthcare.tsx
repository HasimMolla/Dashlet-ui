"use client";

import * as React from "react";
import { PikaIcon } from "@pikaicons/react";
import {
  AlarmIcon,
  GridDashboard02Icon,
  MedicalCrossDuoSolidIcon,
  MedicalFileIcon,
  MedicinePillCapsuleIcon,
  StethoscopeIcon,
  UserIcon,
} from "@pikaicons/core-free";
import { HOURS } from "@/lib/demo";
import { linePath, type Point, type Status } from "@/lib/dashlet";
import { cn } from "@/lib/utils";
import { Avatar } from "@/components/dashlet/avatar";
import { Button } from "@/components/dashlet/button";
import { DashboardShell, type DashboardProps } from "@/components/dashlet/dashboard-shell";
import { Delta } from "@/components/dashlet/delta";
import { Lamp } from "@/components/dashlet/lamp";
import { LineChart } from "@/components/dashlet/line-chart";
import { Modal } from "@/components/dashlet/modal";
import { Panel } from "@/components/dashlet/panel";
import { PersonCard } from "@/components/dashlet/person-card";
import { SlotGrid, type Slot } from "@/components/dashlet/slot-grid";
import { TickMeter } from "@/components/dashlet/tick-meter";
import { TimelineChart } from "@/components/dashlet/timeline-chart";
import { heartbeat } from "@/components/dashlet/vitals-card";
import { useTick } from "@/components/dashboards/use-tick";

const wards = [
  { code: "C", name: "Cardiac care", beds: 9, nurse: "Asha Rao" },
  { code: "G", name: "General medicine", beds: 18, nurse: "Ken Ito" },
  { code: "K", name: "Children", beds: 9, nurse: "Sana Malik" },
  { code: "M", name: "Maternity", beds: 9, nurse: "Lucia Vega" },
];
const reasons: Record<string, string[]> = {
  C: ["Chest pain", "Heart failure", "After a bypass", "Irregular heartbeat"],
  G: ["Pneumonia", "After a fall", "Kidney infection", "New to insulin", "Dehydration"],
  K: ["Asthma", "Broken arm", "High fever"],
  M: ["Waiting for the baby", "Mother and baby well", "Twins, both well"],
};
const words = { critical: "Needs a nurse", warn: "Check due", good: "Settled", idle: "Empty" };
const empty: Record<string, string> = {
  ...{ C5: "Free", C6: "Cleaning", G2: "Free", G7: "Free", G8: "Cleaning", G12: "Free" },
  ...{ G16: "Closed", G17: "Free", K4: "Free", K9: "Free", M3: "Cleaning", M8: "Free" },
};
const emptyText: Record<string, string> = {
  Free: "Clean and ready for a new patient.",
  Cleaning: "Being cleaned. Ready again at 17:30.",
  Closed: "Closed until Monday, the oxygen line is being repaired.",
};
const count = (note: string) => Object.values(empty).filter(n => n === note).length;
const names =
  "R. Iyer,B. Wood,T. Lind,M. Osei,J. Park,S. Haas,D. Brown,A. Khan,P. Costa,H. Sato,B. Okoro,N. Weiss,F. Amin,G. Rossi,E. Holm,C. Diaz,V. Nair,W. Cole,Y. Tan,I. Petrov,Z. Ali,K. Mbeki,O. Reyes,U. Fahey,Q. Lam,X. Roy,A. Berg,L. Moreau,F. Silva,R. Novak,E. Adeyemi,M. Kaur,S. Bauer".split(
    ",",
  );
let next = 0;
const groups = wards.map(w => ({
  label: w.name,
  slots: Array.from({ length: w.beds }, (_, i): Slot => {
    const id = `${w.code}${i + 1}`;
    const status = empty[id] ? "idle" : ["C4", "G5", "G14", "K6"].includes(id) ? "warn" : "good";
    return { id, label: id, status, note: empty[id] ?? names[next++] };
  }),
}));

const watched = [
  { bed: "C7", name: "J. Park", beat: 32, vitals: [131, 88, "94/58", 38.4], bad: [0, 1] },
  { bed: "C4", name: "M. Osei", beat: 44, vitals: [96, 95, "152/96", 37.1], bad: [2] },
  { bed: "C1", name: "R. Iyer", beat: 58, vitals: [74, 98, "118/76", 36.8], bad: [] },
];

const waiting: [label: string, minutes: number, limit: number][] = [
  ["Very urgent", 6, 10],
  ["Urgent", 47, 60],
  ["Standard", 84, 120],
  ["Not urgent", 130, 240],
];
const arrivals = HOURS.map((hour, h) => {
  const usual = Math.round(
    4 + Math.exp(-((h - 11) ** 2) / 14) * 11 + Math.exp(-((h - 19) ** 2) / 8) * 14,
  );
  return { hour, usual, today: h <= 17 ? Math.round(usual * 1.12 + ((h * 7) % 5) - 1) : undefined };
});

const quiet = "color-mix(in oklab, var(--muted-foreground) 50%, transparent)";

const time = (v: number) =>
  `${String(Math.floor(v)).padStart(2, "0")}:${String(Math.round((v % 1) * 60)).padStart(2, "0")}`;
const theatres = [
  {
    label: "Theatre 1",
    items: [
      { label: "Hip", start: 8.5, end: 11, done: 1 },
      { label: "Knee", start: 11.5, end: 14, done: 1 },
      { label: "Shoulder", start: 15, end: 18, done: 0.7 },
    ],
  },
  {
    label: "Theatre 2",
    items: [
      { label: "Heart bypass", start: 9, end: 14.5, done: 1 },
      { label: "Heart valve", start: 15.5, end: 19.5, done: 0.4 },
    ],
  },
  {
    label: "Theatre 3",
    items: [
      { label: "Cataract", start: 8, end: 9.5, done: 1 },
      { label: "Cataract", start: 10, end: 11.5, done: 1 },
      { label: "Retina", start: 17.5, end: 19.5, done: 0 },
    ],
  },
  {
    label: "Theatre 4",
    items: [
      { label: "Kept free for emergencies", start: 8, end: 20, color: "var(--muted-foreground)" },
    ],
  },
];

const shift = [
  ["Nora Quinn", "Nurse in charge", "All wards"],
  ["Omar Haddad", "Heart specialist", "On call"],
  ["Asha Rao", "Nurse", "Cardiac care"],
  ["Ken Ito", "Nurse", "Break until 17:20"],
  ["Sana Malik", "Nurse", "Children"],
  ["Lucia Vega", "Midwife", "Maternity"],
];

const kinds = ["Pulse", "Oxygen", "Pressure", "Temp"];
const units = ["", "%", "", "°C"];

function Figure({ value, children }: { value: number; children: React.ReactNode }) {
  return (
    <p className="text-[40px]/11 font-medium tracking-tight">
      {value}{" "}
      <span className="text-muted-foreground text-base font-normal tracking-normal">
        {children}
      </span>
    </p>
  );
}

/** One patient on the wall. An alarm fills the card with red until somebody takes it over. */
function Monitor({
  patient,
  status,
  className,
  children,
}: {
  patient: (typeof watched)[number];
  status: Exclude<Status, "idle">;
  className?: string;
  children?: React.ReactNode;
}) {
  const tick = useTick(120);
  const alarm = status === "critical";
  const trace = Array.from({ length: 240 }, (_, i): Point => {
    return [i, 60 - heartbeat((i + tick * 3) / patient.beat) * 0.58];
  });
  const red = {
    "--primary": "oklch(from var(--critical) 0.48 0.185 h)",
    "--panel-round": "calc(var(--radius) * 1.7)",
    "--panel-head": "0.75rem 0.875rem 0 1.25rem",
    "--panel-pad": "0.875rem 1.25rem 1.25rem",
  } as React.CSSProperties;
  return (
    <Panel
      title={patient.name}
      hint={`Bed ${patient.bed}`}
      action={
        <Lamp
          status={status}
          live={alarm}
          className={cn("pr-1.5 text-xs", alarm && "[&_path]:fill-current")}
        >
          {words[status]}
        </Lamp>
      }
      look={alarm ? "solid" : undefined}
      style={alarm ? red : undefined}
      className={className}
    >
      <svg
        viewBox="0 0 240 60"
        preserveAspectRatio="none"
        aria-hidden
        className="text-primary-text block h-12 w-full mask-l-from-60%"
      >
        <path
          d={linePath(trace, "linear")}
          className="fill-none stroke-current stroke-2"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
      <dl className="mt-3 grid grid-cols-[1.3fr_1.3fr_1fr_1fr] items-baseline-last gap-2">
        {kinds.map((k, i) => (
          <div key={k}>
            <dt className="text-muted-foreground flex items-center gap-1 text-xs">
              {!alarm && patient.bad.includes(i) && (
                <Lamp status="warn" className="[&_svg]:size-2.5" />
              )}
              {k}
            </dt>
            <dd className={cn("font-medium tracking-tight", i < 2 ? "text-[40px]/11" : "text-xl")}>
              {i ? patient.vitals[i] : Number(patient.vitals[0]) + (Math.floor(tick / 9) % 3)}
              <span className="text-muted-foreground ml-0.5 text-xs font-normal">{units[i]}</span>
            </dd>
          </div>
        ))}
      </dl>
      {children}
    </Panel>
  );
}

export default function Healthcare(props: DashboardProps) {
  const [bed, setBed] = React.useState(groups[0].slots[0]);
  const [open, setOpen] = React.useState(false);
  const [taken, setTaken] = React.useState(false);
  const alarm = taken ? "warn" : "critical";
  const live = groups.map(g => ({
    ...g,
    slots: g.slots.map((s): Slot => (s.id === "C7" ? { ...s, status: alarm } : s)),
  }));
  const ward = wards.find(w => bed.id.startsWith(w.code))!;
  const why = reasons[ward.code];
  const no = Number(bed.id.slice(1));
  return (
    <DashboardShell
      data-color="teal"
      data-font="onest"
      data-cards="tint"
      layout="rail"
      brand={<PikaIcon icon={MedicalCrossDuoSolidIcon} className="text-primary-text size-6" />}
      nav={[
        {
          items: [
            { label: "Ward board", icon: <PikaIcon icon={GridDashboard02Icon} />, active: true },
            { label: "Patients", icon: <PikaIcon icon={MedicalFileIcon} /> },
            { label: "Emergency room", icon: <PikaIcon icon={AlarmIcon} /> },
            { label: "Theatres", icon: <PikaIcon icon={StethoscopeIcon} /> },
            { label: "Medicines", icon: <PikaIcon icon={MedicinePillCapsuleIcon} /> },
            { label: "Staff", icon: <PikaIcon icon={UserIcon} /> },
          ],
        },
      ]}
      account={<Avatar name="Nora Quinn" shape="circle" />}
      title="St. Anne's Hospital"
      description="Friday 25 December, day shift until 19:00"
      actions={
        <>
          <span className="pr-3 text-2xl tracking-tight">17:06</span>
          <Button>Admit patient</Button>
        </>
      }
      {...props}
    >
      <div className="grid gap-x-6 gap-y-5 [--good:var(--chart-1)] @5xl:grid-cols-12">
        <div className="flex min-w-0 flex-col gap-5 @5xl:col-span-8">
          <section aria-label="Beds" className="flex-1">
            <Figure value={count("Free")}>
              of 45 beds free, {count("Cleaning")} more being cleaned
            </Figure>
            <SlotGrid
              groups={live}
              words={words}
              onSelect={slot => {
                setBed(slot);
                setOpen(true);
              }}
              className="mt-3 [&_button]:rounded-lg [&_button]:px-2.5 [&_button]:py-2 [&_section>div]:grid-cols-3 @2xl:[&_section>div]:grid-cols-9"
            />
          </section>
          <Panel title="Theatres" hint="Today">
            <TimelineChart
              label="Theatre schedule"
              rows={theatres}
              domain={[8, 20]}
              now={17.1}
              marks={[8, 11, 14, 17, 20].map(at => ({ at, label: time(at) }))}
              format={time}
              className="[--critical:var(--foreground)]"
            />
          </Panel>
        </div>

        <div className="order-first grid gap-4 @2xl:grid-cols-2 @5xl:order-none @5xl:col-span-4 @5xl:grid-cols-1">
          <Monitor patient={watched[0]} status={alarm} className="@2xl:col-span-2 @5xl:col-span-1">
            <div className="mt-4 flex items-center gap-4 border-t pt-4 text-[13px]">
              <p role="alert" className="flex-1 text-pretty">
                {taken
                  ? "You took this over at 17:06. Dr. Haddad is on the way."
                  : "Oxygen has been below 90% for 4 minutes. Dr. Haddad is paged."}
              </p>
              <Button
                variant="secondary"
                className={taken ? undefined : "bg-primary-foreground text-primary"}
                onClick={() => setTaken(!taken)}
              >
                {taken ? "Hand back" : "I am on it"}
              </Button>
            </div>
          </Monitor>
          <Monitor patient={watched[1]} status="warn" />
          <Monitor patient={watched[2]} status="good" />
        </div>

        <Panel title="Emergency room" hint="18 people waiting" className="@5xl:col-span-8">
          <div className="grid gap-x-10 gap-y-6 @3xl:grid-cols-2">
            <div className="flex flex-col justify-between gap-4">
              <div>
                <Figure value={47}>min to see a doctor</Figure>
                <p className="text-muted-foreground mt-2 flex items-center gap-1.5 text-xs">
                  <Delta value={-6} good="down" suffix=" min" digits={0} /> vs last Friday
                </p>
              </div>
              <ul className="space-y-4 text-[13px]">
                {waiting.map(([label, minutes, limit]) => (
                  <li key={label} className="grid grid-cols-[5rem_1fr_6rem] items-center gap-3">
                    {label}
                    <TickMeter
                      label={`${label}: wait against the limit`}
                      value={minutes}
                      max={limit}
                      warnAt={limit * 0.9}
                      criticalAt={limit}
                      valueText={`${minutes} of ${limit} minutes`}
                    />
                    <span className="text-muted-foreground text-right text-xs">
                      {minutes} of {limit} min
                    </span>
                  </li>
                ))}
              </ul>
            </div>
            <LineChart
              label="Emergency arrivals per hour"
              data={arrivals}
              x="hour"
              series={[
                { key: "today", label: "Arrivals today" },
                { key: "usual", label: "Usual Friday", color: quiet },
              ]}
              height={236}
            />
          </div>
        </Panel>

        <section className="flex flex-col @5xl:col-span-4 @5xl:pt-4 @5xl:pb-3">
          <h3 className="text-[13px] font-medium">On shift</h3>
          <ul className="mt-4 grid flex-1 content-between gap-x-8 gap-y-3 text-[13px] @2xl:grid-cols-2 @5xl:grid-cols-1">
            {shift.map(([name, role, place]) => (
              <li key={name} className="flex items-center gap-3">
                <Avatar name={name} shape="circle" />
                <div className="min-w-0">
                  <div className="truncate font-medium">{name}</div>
                  <div className="text-muted-foreground truncate text-xs">{role}</div>
                </div>
                <span className="text-muted-foreground ml-auto text-xs">{place}</span>
              </li>
            ))}
          </ul>
        </section>
        <Modal
          open={open}
          onClose={() => setOpen(false)}
          size="sm"
          title={`Bed ${bed.label}`}
          description={ward.name}
          footer={<Button onClick={() => setOpen(false)}>Close</Button>}
        >
          {bed.status === "idle" ? (
            emptyText[bed.note!]
          ) : (
            <PersonCard
              name={bed.note!}
              role={why[no % why.length]}
              status={bed.status}
              facts={[
                { label: "Nurse", value: ward.nurse },
                {
                  label: "Next check",
                  value: bed.status === "good" ? time(17.5 + (no % 5) / 2) : "Now",
                },
                { label: "In since", value: ["Monday", "Tuesday", "Thursday", "Today"][no % 4] },
                { label: "Goes home", value: ["Saturday", "Sunday", "Not yet", "Not yet"][no % 4] },
              ]}
            />
          )}
        </Modal>
      </div>
    </DashboardShell>
  );
}
