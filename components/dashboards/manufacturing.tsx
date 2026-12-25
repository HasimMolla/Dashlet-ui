"use client";

import * as React from "react";
import { PikaIcon } from "@pikaicons/react";
import {
  ClipboardCheckIcon,
  MedicalThermometerIcon,
  PencilScaleIcon,
  Settings01Icon,
  ShieldCheckIcon,
  TroubleshootIcon,
} from "@pikaicons/core-free";
import { cn } from "@/lib/utils";
import { number, sum, type Status } from "@/lib/dashlet";
import { Avatar } from "@/components/dashlet/avatar";
import { BarChart } from "@/components/dashlet/bar-chart";
import { BarList } from "@/components/dashlet/bar-list";
import { Button } from "@/components/dashlet/button";
import { DashboardShell, type DashboardProps } from "@/components/dashlet/dashboard-shell";
import { fieldStyles } from "@/components/dashlet/input";
import { Iso, project, type Box, type Vec } from "@/components/dashlet/iso";
import { Lamp } from "@/components/dashlet/lamp";
import { Panel } from "@/components/dashlet/panel";
import { UptimeStrip } from "@/components/dashlet/uptime-strip";

const tint = (color: string, share: number) =>
  `color-mix(in oklab, var(${color}) ${share}%, var(--card))`;
const states: Record<Status, { word: string; ink: string; fill: string }> = {
  good: { word: "Running", ink: "text-primary-text", fill: tint("--primary", 10) },
  warn: { word: "Slow", ink: "text-warn-text", fill: tint("--warn", 45) },
  critical: { word: "Stopped", ink: "text-critical-text", fill: tint("--critical", 45) },
  idle: { word: "Waiting", ink: "text-muted-foreground", fill: "var(--card)" },
};

/* The belt runs down one side of the hall, turns a corner and goes up the other. */
interface Station {
  name: string;
  status: Status;
  turned: boolean;
  /** Where it stands along the belt, and how much of it it covers. */
  start: number;
  length: number;
}
const stations: Station[] = [
  { name: "Press", status: "good", turned: false, start: 0.5, length: 1.5 },
  { name: "Weld", status: "critical", turned: false, start: 2.8, length: 1.8 },
  { name: "Wash", status: "idle", turned: false, start: 5.4, length: 2.2 },
  { name: "Coat", status: "warn", turned: false, start: 8.4, length: 1.7 },
  { name: "Bake", status: "good", turned: true, start: 0.6, length: 2.6 },
  { name: "Check", status: "good", turned: true, start: 4, length: 1 },
  { name: "Pack", status: "good", turned: true, start: 5.9, length: 1.6 },
];

type Block = [
  along: number,
  across: number,
  up: number,
  length: number,
  depth: number,
  height: number,
];
const shapes: Record<string, Block[]> = {
  Press: [
    [0, 0, 0, 1.5, 1.6, 0.5],
    [0, 0, 0.5, 1.5, 0.5, 0.8],
    [0, 0, 1.3, 1.5, 1.6, 0.7],
  ],
  Weld: [
    [0, 0, 0, 1.8, 1.6, 0.35],
    [0.6, 0.1, 0.35, 0.5, 0.5, 0.85],
    [0.65, 0.15, 1.2, 0.4, 1.2, 0.3],
    [0.75, 1.1, 0.75, 0.2, 0.2, 0.45],
  ],
  Wash: [
    [0, 0.1, 0, 2.2, 1.4, 1],
    [0.3, 0.4, 1, 0.7, 0.7, 0.35],
  ],
  Coat: [
    [0, 0, 0, 1.7, 1.6, 1.4],
    [0.3, 0.3, 1.4, 0.4, 0.4, 0.8],
  ],
  Bake: [
    [0, 0.1, 0, 2.6, 1.4, 0.95],
    [0.3, 0.6, 0.95, 0.35, 0.4, 0.4],
    [1.1, 0.6, 0.95, 0.35, 0.4, 0.4],
    [1.9, 0.6, 0.95, 0.35, 0.4, 0.4],
  ],
  Check: [
    [0.3, 0, 0, 0.4, 0.25, 1.3],
    [0.3, 1.35, 0, 0.4, 0.25, 1.3],
    [0.3, 0, 1.3, 0.4, 1.6, 0.35],
  ],
  Pack: [
    [0, 0, 0, 1.6, 1.6, 0.15],
    [0, 0, 0.15, 0.8, 0.8, 0.7],
    [0.8, 0, 0.15, 0.8, 0.8, 0.7],
    [0, 0.8, 0.15, 0.8, 0.8, 0.7],
    [0.8, 0.8, 0.15, 0.8, 0.8, 0.7],
    [0.4, 0.4, 0.85, 0.8, 0.8, 0.7],
  ],
};

const notes: Record<string, string> = {
  Press: "The tool was changed at 08:36. It has run well since then.",
  Weld: "The cable of robot 4 broke at 15:06. Bo Chen is fitting a new one, ready at 15:45.",
  Wash: "No parts are coming from Weld, so the pumps are off.",
  Coat: "A worn nozzle sprays too little, so the belt runs slower. A new one goes in at 16:00.",
  Bake: "Steady at 182 °C since 06:40.",
  Check: "69 parts sent back today, most of them for dents.",
  Pack: "The next truck leaves at 16:30 with 1,200 parts.",
};
const labels = ["Cycle time", "Made today", "Temperature", "Power", "Next service", "In charge"];
const facts: Record<string, string[]> = {
  Press: ["7.4 s", "3,474", "38 °C", "42 kW", "12 days", "Ken Ito"],
  Weld: ["7.8 s", "3,462", "61 °C", "0 kW", "3 days", "Lucia Vega"],
  Wash: ["7.1 s", "3,451", "44 °C", "2 kW", "27 days", "Eli Stone"],
  Coat: ["9.4 s", "3,440", "23 °C", "11 kW", "Tomorrow", "Ines Duarte"],
  Bake: ["7.2 s", "3,431", "182 °C", "88 kW", "40 days", "Ines Duarte"],
  Check: ["6.8 s", "3,419", "21 °C", "3 kW", "55 days", "Nora Quinn"],
  Pack: ["7.0 s", "3,350", "20 °C", "6 kW", "18 days", "Theo Lind"],
};

/* Everything that was not normal this shift, in hours of the day. */
const [START, NOW] = [6, 15.4];
const events: { on: string; from: number; to: number; status: Status; cause: string }[] = [
  { on: "Weld", from: 15.1, to: NOW, status: "critical", cause: "Robot cable" },
  { on: "Press", from: 11, to: 11.15, status: "critical", cause: "Jam" },
  { on: "Press", from: 8.2, to: 8.6, status: "critical", cause: "Tool change" },
  { on: "Wash", from: 15.15, to: NOW, status: "idle", cause: "No parts" },
  { on: "Coat", from: 13.2, to: NOW, status: "warn", cause: "Worn nozzle" },
];
const stops = events.filter(e => e.status === "critical");
const minutes = (e: { from: number; to: number }) => Math.round((e.to - e.from) * 60);
const time = (h: number) => new Date(h * 36e5).toISOString().slice(11, 16);

const hours = [388, 402, 240, 405, 411, 338, 396, 408, 391, 40].map((made, i) => ({
  hour: time(START + i).slice(0, 2),
  made,
  short: Math.max(0, (i === 9 ? 160 : 400) - made),
}));

/* Overall effectiveness: every step keeps a part of the minutes above it. */
const steps = [
  { label: "Shift so far", left: 564, why: "" },
  { label: "Line runs", left: 513, why: "of stops" },
  { label: "At full speed", left: 446, why: "too slow" },
  { label: "Good parts", left: 437, why: "of scrap" },
];
const share = (a: number, b: number) => `${((a / b) * 100).toFixed(1)}%`;

const [X, Y, WIDE] = [13.4, 10.9, 3];
const view = { left: -9.9, top: 1, width: 22, height: 12.4 };

/** A point along the belt, across it and up, in the drawing's own space. */
const at = (turned: boolean, along: number, across: number, up = 0): Vec =>
  turned
    ? [X - WIDE + 0.35 + across, Y - WIDE + 0.3 - along, up]
    : [along, Y - WIDE + 0.35 + across, up];
/** Lays text and lines flat on the floor, in the direction of the belt. */
const flat = (turned: boolean, along: number, across: number) =>
  `matrix(.866 ${turned ? "-.5 .866 .5" : ".5 -.866 .5"} ${project(at(turned, along, across)).join(" ")})`;

/** Each state also has its own line: crossed out, ruled or dashed. */
const outline = (w: number, h: number, status: Status) => {
  const marks = {
    good: "",
    idle: "",
    critical: `L${w} ${h}M${w} 0L0 ${h}`,
    warn: [1, 2, 3, 4, 5, 6, 7].map(i => `M${(w * i) / 8} 0V${h}`).join(""),
  };
  return (
    <path
      d={`M0 0H${w}V${h}H0Z${Math.min(w, h) >= 1 ? marks[status] : ""}`}
      fill="none"
      stroke="currentColor"
      vectorEffect="non-scaling-stroke"
      strokeDasharray={status === "idle" ? "3 3" : undefined}
      className={cn(states[status].ink, "opacity-70")}
    />
  );
};
const block = (turned: boolean, b: Block, status: Status, color = states[status].fill): Box => {
  const [along, across, up, length, depth, h] = b;
  const [w, d] = turned ? [depth, length] : [length, depth];
  return {
    at: at(turned, turned ? along + length : along, across, up),
    size: [w, d, h],
    color,
    top: outline(w, d, status),
    left: outline(w, h, status),
    right: outline(d, h, status),
  };
};

const white = "var(--background)";
const belt = (turned: boolean, from: number, to: number) =>
  block(turned, [from, 0.45, 0, to - from, 0.7, 0.4], "good", "var(--card)");
const hall: Box[] = [
  { at: [0, Y - WIDE, -0.12], size: [X, WIDE, 0.12], color: white },
  { at: [X - WIDE, 0, -0.12], size: [WIDE, Y - WIDE, 0.12], color: white },
  belt(false, 2, 2.8),
  belt(false, 4.6, 5.4),
  belt(false, 7.6, 8.4),
  belt(false, 10.1, 11.2),
  belt(false, 11.2, 11.9),
  belt(true, -0.5, 0.6),
  belt(true, 3.2, 5.9),
  block(false, [2.25, 0.62, 0.4, 0.36, 0.36, 0.26], "good", "var(--card)"),
  block(false, [10.4, 0.62, 0.4, 0.36, 0.36, 0.26], "good", "var(--chart-1)"),
  block(true, [3.5, 0.62, 0.4, 0.36, 0.36, 0.26], "good", "var(--chart-1)"),
  block(true, [5.1, 0.62, 0.4, 0.36, 0.36, 0.26], "good", "var(--chart-1)"),
];

function Line({ chosen, choose }: { chosen: Station; choose: (s: Station) => void }) {
  const tile: Block = [chosen.start - 0.2, -0.15, 0, chosen.length + 0.4, 2.65, 0];
  return (
    <div className="relative">
      <Iso
        viewBox={Object.values(view).join(" ")}
        aria-hidden
        boxes={[
          ...hall,
          block(chosen.turned, tile, "good", tint("--primary", 18)),
          ...stations.flatMap(s =>
            shapes[s.name].map(([along, ...rest]) => ({
              ...block(s.turned, [s.start + along, ...rest], s.status),
              group: { onClick: () => choose(s), className: "cursor-pointer" },
            })),
          ),
        ]}
      >
        {stations.map(s => (
          <g key={s.name} transform={flat(s.turned, s.start, 2.05)}>
            <text className="fill-foreground text-[0.44px] font-medium">{s.name}</text>
            <text y={0.4} className={cn("fill-current text-[0.32px]", states[s.status].ink)}>
              {states[s.status].word}
            </text>
          </g>
        ))}
        {[X, Y].map((length, i) => (
          <g key={i} transform={flat(!!i, i ? -2.7 : 0, 3.1)} className="text-primary-text">
            <path
              d={`M0-.2v.4M${length}-.2v.4M0 0h${length / 2 - 0.8}m1.6 0h${length / 2 - 0.8}`}
              stroke="currentColor"
              vectorEffect="non-scaling-stroke"
            />
            <text
              x={length / 2}
              y={0.12}
              textAnchor="middle"
              className="fill-current text-[0.36px]"
            >
              {Math.round(length * 1.2)} m
            </text>
          </g>
        ))}
      </Iso>
      {stations.map((s, i) => {
        const top = Math.max(...shapes[s.name].map(b => b[2] + b[5]));
        const [x, y] = project(at(s.turned, s.start + s.length / 2, 0.8, top));
        return (
          <button
            key={s.name}
            type="button"
            aria-pressed={s === chosen}
            aria-label={`${s.name}, ${states[s.status].word.toLowerCase()}`}
            onClick={() => choose(s)}
            className={cn(
              "border-primary-text after:bg-primary-text absolute grid size-6 -translate-x-1/2 -translate-y-[calc(100%+12px)] place-items-center rounded-full border text-xs font-medium transition-colors after:absolute after:top-full after:h-3 after:w-px",
              s === chosen
                ? "bg-primary text-primary-foreground"
                : "bg-background text-primary-text hover:bg-soft",
            )}
            style={{
              left: `${(((x - view.left) / view.width) * 100).toFixed(2)}%`,
              top: `${(((y - view.top) / view.height) * 100).toFixed(2)}%`,
            }}
          >
            {i + 1}
          </button>
        );
      })}
    </div>
  );
}

function Details({ station }: { station: Station }) {
  const tens = Array.from({ length: 57 }, (_, i) => {
    const from = START + i / 6;
    const event = events.find(e => e.on === station.name && e.from < from + 1 / 6 && e.to > from);
    return {
      label: time(from),
      status: event?.status ?? "good",
      note: event?.cause ?? "Running",
    } as const;
  });
  return (
    <Panel className="bg-background" bodyClassName="flex flex-col" aria-live="polite">
      <div className="flex items-center gap-3">
        <span className="bg-primary text-primary-foreground grid size-8 place-items-center rounded-full text-sm font-medium">
          {stations.indexOf(station) + 1}
        </span>
        <h3 className="text-xl font-medium tracking-tight">{station.name}</h3>
        <Lamp status={station.status} className="ml-auto">
          {states[station.status].word}
        </Lamp>
      </div>
      <p className="mt-3 min-h-10 text-[13px] leading-5 text-pretty">{notes[station.name]}</p>
      <dl className="-mx-4 my-4 grid grid-cols-2 border-t border-dashed">
        {labels.map((label, i) => (
          <div key={label} className="border-b border-dashed px-4 py-3 odd:border-r">
            <dt className="text-muted-foreground text-xs">{label}</dt>
            <dd className="mt-1 text-[17px] leading-6">{facts[station.name][i]}</dd>
          </div>
        ))}
      </dl>
      <p className="mb-2 flex justify-between text-xs">
        This shift{" "}
        <span className="text-muted-foreground">
          {time(START)} to {time(NOW)}
        </span>
      </p>
      <UptimeStrip label={`${station.name} this shift`} days={tens} />
      <div className="mt-auto flex gap-2 pt-5">
        <Button size="sm">Call maintenance</Button>
        <Button size="sm" variant="ghost">
          Open the manual
        </Button>
      </div>
    </Panel>
  );
}

function Effectiveness() {
  return (
    <div className="grid h-full gap-x-8 gap-y-6 @4xl:grid-cols-[12rem_1fr]">
      <div>
        <div className="font-display text-[52px] leading-none font-medium tracking-tighter">
          {share(steps[3].left, steps[0].left)}
        </div>
        <p className="text-muted-foreground mt-4 text-[13px] leading-5 text-pretty">
          The three shares on the right, multiplied. Slow work costs the most today.
        </p>
      </div>
      <ol className="flex flex-col justify-between gap-3 text-[13px]">
        {steps.map((s, i) => {
          const above = steps[i - 1]?.left ?? s.left;
          return (
            <li key={s.label}>
              <div className="mb-1 flex gap-4">
                <span>{s.label}</span>
                <span className="text-muted-foreground ml-auto">{s.left} min</span>
                <span className="w-14 text-right font-medium">{i ? share(s.left, above) : ""}</span>
              </div>
              <div className="flex h-6 text-xs">
                <span
                  className="border-primary-text/70 bg-primary/10 border"
                  style={{ width: share(s.left, steps[0].left) }}
                />
                {i > 0 && (
                  <>
                    <span
                      className="border-critical-text bg-hatch border border-l-0 border-dashed [--border:var(--critical-text)]"
                      style={{ width: share(above - s.left, steps[0].left) }}
                    />
                    <span className="text-critical-text self-center pl-2 whitespace-nowrap">
                      {above - s.left} min {s.why}
                    </span>
                  </>
                )}
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

function Note() {
  const [signed, setSigned] = React.useState(false);
  return (
    <div className="flex h-full flex-col gap-3">
      <textarea
        aria-label="Note for the next shift"
        rows={7}
        readOnly={signed}
        defaultValue={`Weld: robot 4 gets a new cable, ready at 15:45. Start at half speed.
Coat: change the nozzle at 16:00. The new one is on shelf C2.
Pack: truck at 16:30, 1,200 parts.`}
        className={cn(fieldStyles, "read-only:bg-soft h-auto flex-1 resize-none py-2 leading-5")}
      />
      <div className="flex items-center gap-3 text-[13px]">
        <Button
          size="sm"
          variant={signed ? "secondary" : "primary"}
          onClick={() => setSigned(!signed)}
        >
          {signed ? "Change it" : "Sign off"}
        </Button>
        <span role="status" className="text-muted-foreground">
          {signed ? "Signed by Raj Patel, 15:24" : "Not signed yet"}
        </span>
      </div>
    </div>
  );
}

export default function Manufacturing(props: DashboardProps) {
  const [chosen, choose] = React.useState(stations[1]);

  return (
    <DashboardShell
      data-color="blue"
      data-font="mono"
      data-cards="dashed"
      layout="top"
      mainClassName="bg-squares [--good:var(--primary)] [--border:color-mix(in_oklab,var(--primary)_13%,var(--background))] [--input:color-mix(in_oklab,var(--primary)_38%,var(--background))]"
      brand={
        <>
          <PikaIcon icon={PencilScaleIcon} className="text-primary-text size-5" /> Shopfloor
        </>
      }
      nav={[
        {
          items: [
            { label: "Line", icon: <PikaIcon icon={Settings01Icon} />, active: true },
            { label: "Repairs", icon: <PikaIcon icon={TroubleshootIcon} />, badge: 1 },
            { label: "Quality", icon: <PikaIcon icon={ClipboardCheckIcon} /> },
            { label: "Climate", icon: <PikaIcon icon={MedicalThermometerIcon} /> },
            { label: "Safety", icon: <PikaIcon icon={ShieldCheckIcon} /> },
          ],
        },
      ]}
      account={<Avatar name="Raj Patel" size="sm" />}
      title="Line 2, morning shift"
      description="Friday, 25 December, 15:24. 34 people until 16:00"
      actions={
        <>
          <span className="text-muted-foreground px-2 text-[13px]">
            214 days without an accident
          </span>
          <Button size="sm" variant="danger">
            Stop the line
          </Button>
        </>
      }
      {...props}
    >
      <div className="grid pr-px pb-px *:-mr-px *:-mb-px @5xl:grid-cols-[2fr_1fr]">
        <Panel flush>
          <Line chosen={chosen} choose={choose} />
          <p className="text-muted-foreground px-4 pb-4 text-[13px] @3xl:absolute @3xl:top-4 @3xl:right-4 @3xl:p-0 @3xl:text-right">
            <span className="text-foreground font-display block text-4xl font-medium tracking-tighter">
              {number(sum(hours.map(h => h.made)))}
            </span>
            parts made, 341 behind plan
          </p>
          <ul className="flex flex-wrap gap-x-5 gap-y-2 px-4 pb-4 text-xs @3xl:absolute @3xl:bottom-0 @3xl:left-0 @3xl:flex-col">
            {(["good", "warn", "critical", "idle"] as const).map(status => (
              <li key={status} className="flex items-center gap-2">
                <svg viewBox="0 0 2 1" className="h-3.5 w-7 overflow-visible" aria-hidden>
                  <rect width={2} height={1} fill={states[status].fill} />
                  {outline(2, 1, status)}
                </svg>
                {states[status].word}
                <span className="text-muted-foreground">
                  {stations.filter(s => s.status === status).length}
                </span>
              </li>
            ))}
          </ul>
        </Panel>
        <Details station={chosen} />

        <Panel className="bg-background" title="Overall effectiveness" hint="Goal 85%">
          <Effectiveness />
        </Panel>
        <Panel
          className="bg-background"
          title="Stops today"
          hint={`${sum(stops.map(minutes))} minutes`}
        >
          <ul className="-mx-2">
            {stops.map(e => (
              <li key={e.from}>
                <button
                  type="button"
                  onClick={() => choose(stations.find(s => s.name === e.on)!)}
                  className="hover:bg-accent flex h-8 w-full items-center gap-3 px-2 text-left text-[13px]"
                >
                  <span className="text-muted-foreground text-xs">{time(e.from)}</span>
                  {e.cause}
                  <span className="text-muted-foreground">{e.on}</span>
                  <span className="ml-auto text-xs">{minutes(e)} min</span>
                </button>
              </li>
            ))}
          </ul>
          <p className="text-muted-foreground mt-4 mb-2.5 text-xs">Minutes lost this week</p>
          <BarList
            items={[
              { label: "Robot faults", value: 142 },
              { label: "No parts", value: 96 },
              { label: "Tool change", value: 71 },
              { label: "Jams", value: 38 },
            ]}
          />
        </Panel>

        <Panel className="bg-background" title="Parts per hour">
          <BarChart
            label="Parts per hour"
            data={hours}
            x="hour"
            stacked
            height={220}
            domain={[0, 450]}
            series={[
              { key: "made", label: "Made" },
              { key: "short", label: "Short of the plan", color: "var(--input)" },
            ]}
            reference={{ value: 400, label: "Plan" }}
          />
        </Panel>
        <Panel className="bg-background" title="Note for the next shift" hint="To Sana Malik">
          <Note />
        </Panel>
      </div>
    </DashboardShell>
  );
}
