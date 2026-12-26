"use client";

import * as React from "react";
import { PikaIcon } from "@pikaicons/react";
import {
  BuildingApartmentTwoIcon,
  CalendarIcon,
  CreditCardIcon,
  GraphBarLineIcon,
  KeyLeftIcon,
  Settings01Icon,
  UserIcon,
} from "@pikaicons/core-free";
import { money, percent, sum, type Status } from "@/lib/dashlet";
import { Badge } from "@/components/dashlet/badge";
import { BarChart } from "@/components/dashlet/bar-chart";
import { BarList } from "@/components/dashlet/bar-list";
import { Checkbox } from "@/components/dashlet/checkbox";
import { DashboardShell, type DashboardProps } from "@/components/dashlet/dashboard-shell";
import { Panel } from "@/components/dashlet/panel";
import { Segmented } from "@/components/dashlet/segmented";
import { SlotGrid } from "@/components/dashlet/slot-grid";
import { TimelineChart } from "@/components/dashlet/timeline-chart";
import { useWorkspacePages } from "@/components/dashlet/workspace-pages";

/* Every booking from Wednesday 23 December: room, guest, first night, day of departure, rate, where it was made.
   Days count from 23 December, so today is 2. */
const TODAY = 2;
// prettier-ignore
const bookings: [room: number, guest: string, from: number, to: number, rate: number, by: string][] = [
  [101, "Lena Fox", 0, 2, 148, "Own website"], [101, "Tomás Rivera", 2, 5, 156, "Travel sites"], [101, "Ingrid Solberg", 6, 9, 172, "Own website"],
  [102, "Kwame Mensah", 1, 4, 148, "Travel sites"], [102, "Aiko Mori", 5, 9, 168, "Travel sites"],
  [103, "Priya Nair", 0, 6, 139, "Companies"], [103, "Jonas Beck", 7, 9, 189, "Travel sites"],
  [104, "Hannah Weiss", 2, 4, 152, "Own website"], [104, "Rosa Klein", 5, 8, 164, "Phone"],
  [105, "Daniel Park", 0, 2, 145, "Travel sites"], [105, "Amira Haddad", 3, 8, 159, "Own website"],
  [106, "Luca Moretti", 1, 7, 151, "Travel sites"],
  [107, "Sofia Lindqvist", 2, 6, 154, "Phone"], [107, "Peter Okoye", 6, 9, 176, "Own website"],
  [108, "Yusuf Demir", 0, 3, 142, "Companies"], [108, "Clara Nunes", 4, 9, 166, "Travel sites"],
  [201, "Greta Voss", 0, 5, 178, "Own website"], [201, "Ben Adler", 6, 9, 198, "Travel sites"],
  [202, "Linh Tran", 1, 2, 174, "Travel sites"], [202, "Paul Mensah", 2, 7, 182, "Own website"],
  [203, "Noor Rahman", 0, 4, 176, "Travel sites"], [203, "Emil Holm", 5, 9, 196, "Phone"],
  [204, "Marta Silva", 3, 9, 188, "Travel sites"],
  [205, "Theo Lind", 0, 2, 169, "Companies"], [205, "Elena Popova", 2, 9, 184, "Own website"],
  [206, "Oscar Blom", 1, 6, 179, "Travel sites"], [206, "Yara Costa", 7, 9, 205, "Own website"],
  [208, "Ravi Menon", 2, 3, 185, "Travel sites"], [208, "Julia Hart", 4, 9, 192, "Travel sites"],
  [301, "Anton Reis", 0, 7, 236, "Own website"],
  [302, "Mei Wong", 1, 3, 241, "Travel sites"], [302, "Samir Aziz", 5, 9, 268, "Own website"],
  [303, "Nadia Roth", 0, 2, 232, "Phone"], [303, "Viktor Hahn", 3, 9, 254, "Travel sites"],
  [304, "Isla Byrne", 2, 9, 249, "Own website"],
  [305, "Hugo Martin", 0, 4, 238, "Travel sites"], [305, "Zoe Laurent", 6, 9, 275, "Travel sites"],
  [306, "Karim Farah", 1, 5, 244, "Companies"],
  [307, "Edda Jonsson", 2, 5, 246, "Travel sites"], [307, "Ivan Petrov", 7, 9, 279, "Phone"],
  [308, "Carmen Ortiz", 0, 9, 310, "Own website"],
];
const CLOSED = 207; // a new shower goes in until 4 January
const NOT_CLEAN = [107, 304]; // free since yesterday, not cleaned yet
const times = ["13:30", "14:00", "14:45", "15:00", "15:30", "16:00", "17:15", "18:30", "21:00"];

const floors = ["First floor", "Second floor", "Third floor"];
const rooms = floors.map((_, f) => Array.from({ length: 8 }, (_, i) => (f + 1) * 100 + i + 1));
const COUNT = rooms.flat().length;
const night = (d: number) => bookings.filter(b => b[2] <= d && b[3] > d);
const arrivals = bookings.filter(b => b[2] === TODAY).map((b, i) => ({ room: b[0], guest: b[1], nights: b[3] - b[2], at: times[i] })); // prettier-ignore
const departures = bookings.filter(b => b[3] === TODAY).map(b => ({ room: b[0], guest: b[1], nights: b[3] - b[2], due: b[0] === 202 ? 48 : 0 })); // prettier-ignore
const tonight = night(TODAY);
const income = sum(tonight.map(b => b[4]));
const origins = [...new Set(bookings.map(b => b[5]))].map(label => ({
  label,
  value: bookings.filter(b => b[5] === label).length,
}));
const date = (d: number) =>
  new Date(Date.UTC(2026, 11, 23 + Math.floor(d))).toLocaleDateString("en-GB", {
    weekday: "short",
    day: "numeric",
    timeZone: "UTC",
  });
const words: Partial<Record<Status, string>> = {
  good: "Ready",
  warn: "To clean",
  idle: "In use",
  critical: "Closed",
};

function Guests({
  rows,
  done,
  onTick,
}: {
  rows: { room: number; guest: string; note: string; hold?: string }[];
  done: number[];
  onTick: (room: number) => void;
}) {
  return (
    <ul className="divide-y text-[13px]">
      {rows.map(r => (
        <li key={r.room} className="flex min-h-12 items-center gap-3 px-4 py-1.5">
          <Checkbox
            className="min-w-0 flex-1"
            checked={done.includes(r.room)}
            disabled={!!r.hold && !done.includes(r.room)}
            onChange={() => onTick(r.room)}
            label={
              <span className={done.includes(r.room) ? "text-muted-foreground" : undefined}>
                {r.guest}
                <span className="text-muted-foreground block text-xs">{r.note}</span>
              </span>
            }
          />
          {r.hold && !done.includes(r.room) && <Badge tone="warn">{r.hold}</Badge>}
          <span className="font-figure w-8 text-right font-medium">{r.room}</span>
        </li>
      ))}
    </ul>
  );
}

export default function Hotel(props: DashboardProps) {
  const pages = useWorkspacePages({
    name: "Ines Duarte",
    email: "ines@marenne.example",
    company: "Hotel Marenne",
    detail: "Front desk, until 22:00",
  });
  const [floor, setFloor] = React.useState(floors[0]);
  const [arrived, setArrived] = React.useState([104]);
  const [left, setLeft] = React.useState([101, 105]);
  const [cleaned, setCleaned] = React.useState([101]);
  const toggle = (list: number[], room: number) =>
    list.includes(room) ? list.filter(r => r !== room) : [...list, room];

  const stateOf = (room: number): Status => {
    if (room === CLOSED) return "critical";
    const leaving = departures.some(d => d.room === room);
    const coming = arrivals.some(a => a.room === room);
    const stays = bookings.some(b => b[0] === room && b[2] < TODAY && b[3] > TODAY);
    if (stays || (leaving && !left.includes(room)) || (coming && arrived.includes(room)))
      return "idle";
    return (leaving || NOT_CLEAN.includes(room)) && !cleaned.includes(room) ? "warn" : "good";
  };
  const guestOf = (room: number) =>
    bookings.find(
      b =>
        b[0] === room && b[2] <= TODAY && b[3] > TODAY && (b[2] < TODAY || arrived.includes(room)),
    ) ?? bookings.find(b => b[0] === room && b[3] === TODAY);
  const toClean = rooms.flat().filter(r => stateOf(r) === "warn").length;
  const figures = [
    [
      "Rooms sold tonight",
      percent((tonight.length / COUNT) * 100),
      `${tonight.length} of ${COUNT}`,
    ],
    ["Average rate", money(income / tonight.length), "per room sold"],
    ["Income per room", money(income / COUNT), "all rooms, tonight"],
    ["Still to arrive", String(arrivals.length - arrived.length), `of ${arrivals.length} today`],
  ];

  return (
    <DashboardShell
      data-color="green"
      data-font="figtree"
      data-cards="line"
      navLook="dark"
      navClassName="border-r"
      mark="soft"
      brand={
        <>
          <span className="bg-primary text-primary-foreground grid size-6 shrink-0 place-items-center rounded-sm">
            <PikaIcon icon={KeyLeftIcon} size={14} aria-hidden />
          </span>
          Hotel Marenne
        </>
      }
      nav={pages.nav({ Settings: "settings" }, [
        {
          items: (
            [
              ["Front desk", BuildingApartmentTwoIcon],
              ["Bookings", CalendarIcon],
              ["Guests", UserIcon],
              ["Payments", CreditCardIcon],
              ["Reports", GraphBarLineIcon],
              ["Settings", Settings01Icon],
            ] as const
          ).map(([label, icon]) => ({
            label,
            icon: <PikaIcon icon={icon} />,
            active: label === "Front desk",
            badge:
              label === "Payments"
                ? departures.filter(d => d.due && !left.includes(d.room)).length
                : 0,
          })),
        },
      ])}
      {...pages.frame}
      title="Front desk"
      description="Friday 25 December, 14:12"
      {...props}
    >
      <dl className="mb-(--gap) grid grid-cols-2 gap-y-4 border-y py-4 @2xl:grid-cols-4 @2xl:divide-x">
        {figures.map(([label, value, note]) => (
          <div key={label} className="@2xl:px-5 @2xl:first:pl-0">
            <dt className="text-muted-foreground text-xs">{label}</dt>
            <dd className="mt-1 flex items-baseline gap-2">
              <span className="font-display text-2xl leading-none font-medium tracking-tight tabular-nums">
                {value}
              </span>
              <span className="text-muted-foreground text-xs">{note}</span>
            </dd>
          </div>
        ))}
      </dl>
      <div className="grid gap-(--gap) @4xl:grid-cols-6">
        <Panel
          title="Rooms"
          className="@4xl:col-span-6"
          action={
            <Segmented
              label="Floor"
              options={floors.map(f => ({ value: f, label: f.split(" ")[0] }))}
              value={floor}
              onChange={setFloor}
            />
          }
          footer="Colour: here now. Grey: before or after today."
        >
          <div className="overflow-x-auto pb-1">
            <TimelineChart
              className="min-w-[46rem]"
              label={`Bookings by room, ${floor.toLowerCase()}`}
              rows={rooms[floors.indexOf(floor)].map(room => ({
                label: String(room),
                items:
                  room === CLOSED
                    ? [{ label: "Closed, new shower", start: 0, end: 9, color: "var(--critical)" }]
                    : bookings
                        .filter(b => b[0] === room)
                        .map(b => {
                          const here =
                            b[2] <= TODAY &&
                            b[3] >= TODAY &&
                            (b[2] < TODAY || arrived.includes(room)) &&
                            !(b[3] === TODAY && left.includes(room));
                          return {
                            label: b[1],
                            start: b[2] + 0.6,
                            end: Math.min(9, b[3] + 0.45),
                            color: here ? "var(--chart-1)" : "var(--muted-foreground)",
                          };
                        }),
              }))}
              domain={[0, 9]}
              now={2.59}
              marks={Array.from({ length: 9 }, (_, at) => ({ at, label: date(at) }))}
              format={date}
            />
          </div>
        </Panel>

        <div className="flex flex-col gap-(--gap) @4xl:col-span-3 @6xl:col-span-2">
          <Panel title="Arrivals" hint={`${arrived.length} of ${arrivals.length} here`} flush>
            <Guests
              rows={arrivals.map(a => ({
                ...a,
                note: `${a.at}, ${a.nights} ${a.nights === 1 ? "night" : "nights"}`,
                hold: stateOf(a.room) === "good" ? undefined : "Not ready",
              }))}
              done={arrived}
              onTick={room => setArrived(toggle(arrived, room))}
            />
          </Panel>
          <Panel className="flex-1" title="Rooms sold" hint="Next seven nights">
            <BarChart
              label="Rooms sold in the next seven nights"
              data={Array.from({ length: 7 }, (_, i) => ({
                day: date(TODAY + i),
                sold: night(TODAY + i).length,
              }))}
              x="day"
              series={[{ key: "sold", label: "Rooms sold" }]}
              highlight={(_, i) => i === 0}
              domain={[0, COUNT]}
              axis={false}
              labels
              height={150}
            />
          </Panel>
        </div>
        <div className="flex flex-col gap-(--gap) @4xl:col-span-3 @6xl:col-span-2">
          <Panel title="Departures" hint={`${left.length} of ${departures.length} left`} flush>
            <Guests
              rows={departures.map(d => ({
                ...d,
                note: d.due ? `${money(d.due)} to pay for the bar` : "Paid",
              }))}
              done={left}
              onTick={room => {
                setLeft(toggle(left, room));
                setArrived(arrived.filter(r => r !== room));
                setCleaned(cleaned.filter(r => r !== room));
              }}
            />
          </Panel>
          <Panel
            className="flex-1"
            title="Where bookings come from"
            hint={`${bookings.length} bookings`}
          >
            <BarList items={origins.sort((a, b) => b.value - a.value)} share />
          </Panel>
        </div>
        <Panel
          className="@4xl:col-span-6 @6xl:col-span-2"
          title="Housekeeping"
          hint={toClean ? "Click a room once it is clean" : "All clean"}
        >
          <SlotGrid
            words={words}
            groups={floors.map((label, f) => ({
              label,
              slots: rooms[f].map(room => {
                const status = stateOf(room);
                return {
                  id: String(room),
                  label: String(room),
                  status,
                  note: status === "idle" ? guestOf(room)?.[1].split(" ").pop() : undefined,
                };
              }),
            }))}
            onSelect={s => s.status === "warn" && setCleaned([...cleaned, Number(s.id)])}
          />
        </Panel>
      </div>
    </DashboardShell>
  );
}
