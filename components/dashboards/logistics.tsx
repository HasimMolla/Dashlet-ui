"use client";

import * as React from "react";
import { PikaIcon } from "@pikaicons/react";
import {
  CalendarIcon,
  ClipboardCheckIcon,
  FileIcon,
  GraphBarLineIcon,
  LayerTwoIcon,
  Package01Icon,
  TruckIcon,
  UserIcon,
} from "@pikaicons/core-free";
import { cn } from "@/lib/utils";
import { number, percent, sum, type Status } from "@/lib/dashlet";
import { ActivityFeed } from "@/components/dashlet/activity-feed";
import { BarList } from "@/components/dashlet/bar-list";
import { Button } from "@/components/dashlet/button";
import { DashboardShell, type DashboardProps } from "@/components/dashlet/dashboard-shell";
import { DataTable, type Column } from "@/components/dashlet/data-table";
import { Lamp } from "@/components/dashlet/lamp";
import { LineChart } from "@/components/dashlet/line-chart";
import { Panel } from "@/components/dashlet/panel";
import { RouteCard } from "@/components/dashlet/route-card";
import { Segmented } from "@/components/dashlet/segmented";
import { TimelineChart } from "@/components/dashlet/timeline-chart";
import { useWorkspacePages } from "@/components/dashlet/workspace-pages";

/* Times are hours from midnight today, so 11 is 11:00 and 32 is 08:00 tomorrow. */
const NOW = 10.5;
const DAYS = ["Tue 22", "Wed 23", "Thu 24", "Fri 25", "Sat 26", "Sun 27", "Mon 28"];
const clock = (h: number) => {
  const rest = ((h % 24) + 24) % 24;
  return `${String(Math.floor(rest)).padStart(2, "0")}:${rest % 1 ? "30" : "00"}`;
};
const moment = (h: number) => `${DAYS[Math.floor(h / 24) + 3]}, ${clock(h)}`;

const STAGES = ["Collected", "Export cleared", "Under way", "At customs", "Out for delivery"];

/* One row per shipment: customer, load, from, to, carrier. */
const loads = [
  ["Harbor Foods", "Frozen fish, 18 pallets", "Bergen", "Antwerp", "Halden Road"],
  ["Koyo Robotics", "Servo motors, 6 crates", "Nagoya", "Antwerp", "Tamar Air"],
  ["Mint Clinic", "Vaccines, 4 pallets", "Basel", "Antwerp", "Kestrel Haulage"],
  ["Quarry & Sons", "Stone slabs, 11 crates", "Porto", "Lyon", "Halden Road"],
  ["Oakline Homes", "Oak flooring, 22 pallets", "Gdańsk", "Antwerp", "Nordvik Line"],
  ["Volt Garage", "Battery packs, class 9", "Turin", "Cologne", "Kestrel Haulage"],
  ["North Dairy", "Cheese, 14 pallets", "Aarhus", "Antwerp", "Halden Road"],
  ["Fable Studio", "Printed books, 9 pallets", "Leeds", "Antwerp", "Blue Strait"],
  ["Orbit Travel", "Suitcases, 320 pieces", "Milan", "Hamburg", "Kestrel Haulage"],
  ["Harbor Foods", "Olive oil, 16 pallets", "Bari", "Antwerp", "Nordvik Line"],
  ["Pinecrest Hotels", "Bed linen, 12 pallets", "Izmir", "Vienna", "Nordvik Line"],
  ["Lumen Schools", "Tablets, 40 boxes", "Shenzhen", "Antwerp", "Tamar Air"],
];
/* In the same rows: number, stage, left, due, hours late, then our dock, its slot, and the slot that is free later. */
const plan: [number, number, number, number, number, number?, number?, number?][] = [
  [4471, 2, -27, 11, 9, 2, 11, 20],
  [4458, 3, -44, 9, 7, 4, 9, 16],
  [4480, 2, 1, 10, 5, 1, 10, 15],
  [4466, 2, -14, 32, 4],
  [4475, 2, -30, 13, 2, 3, 13, 15],
  [4483, 2, 3, 18, 1],
  [4462, 4, -10, 14, 0, 2, 14],
  [4469, 3, -16, 16.5, 0, 3, 16.5],
  [4485, 2, 5, 22, 0],
  [4488, 2, -20, 31.5, 0],
  [4472, 3, -52, 33, 0],
  [4477, 1, 6, 60, 0],
];
/* In the same rows: the last thing that happened and the one before. */
const events = [
  ["08:10", "Boarded the 08:00 ferry at Kristiansand", "Thu", "Night ferry cancelled, storm"],
  ["09:20", "Licence sent, answer by 13:00", "07:45", "Customs asks for the export licence"],
  ["07:30", "On a second truck, 4 °C throughout", "05:15", "Cooling unit failed near Metz"],
  ["06:00", "Driver rests at Burgos, hours used up", "Thu", "Left two hours after plan"],
  ["09:40", "Slow traffic on the ring of Bremen", "Thu", "Left the terminal at Gdynia"],
  ["10:05", "Waited 50 minutes at the Gotthard tunnel", "03:00", "Left Turin"],
  ["09:55", "Passed Utrecht, 3.5 °C", "Thu", "Left Aarhus"],
  ["09:10", "Papers accepted at Zeebrugge", "04:30", "Off the ferry"],
  ["05:00", "Left Milan", "Thu", "Loaded and sealed"],
  ["08:00", "Passed Bologna", "Thu", "Left Bari"],
  ["10:00", "At the border, third in the queue", "Thu", "Passed Sofia"],
  ["10:15", "Cleared for export", "06:00", "Collected from the maker"],
];
const shipments = loads.map(([customer, goods, from, to, carrier], i) => {
  const [no, stage, left, due, delay, dock, start = 0, later = start] = plan[i];
  const [time, title, time2, title2] = events[i];
  const happened = [
    { time, title },
    { time: time2, title: title2 },
  ];
  const trip = { id: `CF-${no}`, customer, goods, from, to, carrier, stage, left, due, delay };
  return { ...trip, dock, start, later, happened };
});
type Shipment = (typeof shipments)[number];

/* Trucks we load ourselves today: dock, from, to, where they go. */
const loading: [number, number, number, string][] = [
  [1, 6.5, 8, "Lyon"],
  [1, 12, 13.5, "Madrid"],
  [1, 17, 18.5, "Hamburg"],
  [2, 7, 8.5, "Paris"],
  [2, 16.5, 18.5, "Turin"],
  [3, 8, 10, "Zurich"],
  [3, 18.5, 20, "Leeds"],
  [4, 11, 13, "Vienna"],
  [4, 18, 20, "Porto"],
];

/* The last 30 days: carrier, loads, loads on time. */
const carriers: [string, number, number][] = [
  ["Halden Road", 214, 203],
  ["Nordvik Line", 186, 169],
  ["Kestrel Haulage", 142, 134],
  ["Tamar Air", 97, 81],
  ["Blue Strait", 61, 57],
];
const TARGET = 93;
const reasons = [
  { label: "Customs and papers", value: 41 },
  { label: "Weather", value: 27 },
  { label: "Drivers out of hours", value: 18 },
  { label: "Breakdowns", value: 14 },
  { label: "Waiting to be loaded", value: 9 },
];
const weeks = [94.1, 93.6, 94.4, 93.2, 92.8, 93.9, 94.6, 93.8, 92.1, 92.6, 91.7, 91.4].map(
  (share, i) => ({ week: `W${41 + i}`, share }),
);

const statusOf = (s: Shipment): Status => (s.delay >= 4 ? "critical" : s.delay ? "warn" : "good");
const behind = (s: Shipment) => (s.delay ? `${s.delay} h late` : "On time");
const filters = { Late: (s: Shipment) => s.delay > 0, "On time": (s: Shipment) => !s.delay };
type Filter = keyof typeof filters | "All";

function Stage({ at }: { at: number }) {
  return (
    <span className="block w-28">
      <span className="mb-1 flex gap-0.5" aria-hidden>
        {STAGES.map((s, i) => (
          <span
            key={s}
            className={cn("h-1 flex-1 rounded-full", i <= at ? "bg-chart-1" : "bg-foreground/10")}
          />
        ))}
      </span>
      <span className="text-muted-foreground block text-xs leading-4">{STAGES[at]}</span>
    </span>
  );
}

export default function Logistics(props: DashboardProps) {
  const pages = useWorkspacePages({
    name: "Ines Duarte",
    email: "ines@corvane.example",
    company: "Corvane Freight",
    detail: "Antwerp hub",
  });
  const [filter, setFilter] = React.useState<Filter>("All");
  const [id, setId] = React.useState(shipments[0].id);
  const [told, setTold] = React.useState<string[]>([]);
  const [moved, setMoved] = React.useState<string[]>([]);
  const detail = React.useRef<HTMLDivElement>(null);

  const open = shipments.find(s => s.id === id)!;
  const late = shipments.filter(filters.Late);
  const untold = late.filter(s => !told.includes(s.id)).length;
  const missed = late.filter(s => s.dock && !moved.includes(s.id)).length;
  const [isMoved, isTold] = [moved.includes(id), told.includes(id)];
  const done = (title: string) => ({ time: "10:30", title, status: "good" as const });
  const toggle = (list: string[], on: boolean) => (on ? [...list, id] : list.filter(x => x !== id));

  const columns: Column<Shipment>[] = [
    {
      key: "id",
      label: "Shipment",
      format: (v: string, s) => `${v} ${s.customer}`,
      cell: s => (
        <span data-open={s.id === id || undefined} className="block py-2 leading-4">
          <span className="font-figure block">{s.id}</span>
          <span className="text-muted-foreground text-xs font-normal">{s.customer}</span>
        </span>
      ),
    },
    { key: "goods", label: "Load", hideBelow: "lg", cell: s => s.goods.split(",")[0] },
    { key: "from", label: "Route", hideBelow: "sm", cell: s => `${s.from} to ${s.to}` },
    { key: "stage", label: "Milestone", hideBelow: "md", cell: s => <Stage at={s.stage} /> },
    { key: "due", label: "Due", align: "right", hideBelow: "sm", format: moment },
    {
      key: "delay",
      label: "Delay",
      cell: s => <Lamp status={statusOf(s)}>{behind(s)}</Lamp>,
    },
  ];

  const docks = [1, 2, 3, 4].map(dock => ({
    label: `Dock ${dock}`,
    items: [
      ...shipments.flatMap(s => {
        if (s.dock !== dock) return [];
        const at = moved.includes(s.id) ? s.later : s.start;
        const color = s.delay && !moved.includes(s.id) ? "var(--critical)" : "var(--chart-1)";
        return [{ label: s.id, start: at, end: at + 1.5, color }];
      }),
      ...loading
        .filter(l => l[0] === dock)
        .map(([, start, end, to]) => ({
          ...{ label: to, start, end, color: "var(--muted-foreground)" },
        })),
    ],
  }));
  const [all, onTime] = [sum(carriers.map(c => c[1])), sum(carriers.map(c => c[2]))];

  return (
    <DashboardShell
      data-color="blue"
      data-font="geist"
      data-cards="line"
      navLook="dark"
      mark="soft"
      brand={
        <>
          <span className="bg-primary text-primary-foreground grid size-6 shrink-0 place-items-center rounded-sm">
            <PikaIcon icon={TruckIcon} size={14} aria-hidden />
          </span>
          Corvane Freight
        </>
      }
      nav={pages.nav({}, [
        {
          items: [
            { label: "Control tower", icon: <PikaIcon icon={LayerTwoIcon} />, active: true },
            { label: "Bookings", icon: <PikaIcon icon={Package01Icon} />, badge: 7 },
            { label: "Dock plan", icon: <PikaIcon icon={CalendarIcon} />, badge: missed },
            { label: "Customs", icon: <PikaIcon icon={ClipboardCheckIcon} />, badge: 2 },
          ],
        },
        {
          label: "Office",
          items: [
            { label: "Customers", icon: <PikaIcon icon={UserIcon} /> },
            { label: "Freight bills", icon: <PikaIcon icon={FileIcon} /> },
            { label: "Reports", icon: <PikaIcon icon={GraphBarLineIcon} /> },
          ],
        },
      ])}
      {...pages.frame}
      title="Control tower"
      description={`Friday 25 December, 10:30. ${late.length} of ${shipments.length} shipments are late${untold ? `, ${untold} ${untold > 1 ? "customers do" : "customer does"} not know yet` : " and every customer knows"}.`}
      actions={
        <Segmented
          label="Shipments to show"
          size="md"
          value={filter}
          onChange={setFilter}
          options={(["All", "Late", "On time"] as const).map(value => ({
            value,
            label: (
              <>
                {value}
                <span className="text-muted-foreground font-figure text-xs">
                  {value === "All" ? shipments.length : shipments.filter(filters[value]).length}
                </span>
              </>
            ),
          }))}
        />
      }
      {...props}
    >
      <div className="grid grid-cols-[minmax(0,1fr)] gap-(--gap) @5xl:grid-cols-[minmax(0,1fr)_21rem]">
        <Panel title="Shipments" hint="Longest delay first" flush>
          <DataTable
            label="Shipments"
            search="Shipment, customer or place"
            rows={filter === "All" ? shipments : shipments.filter(filters[filter])}
            columns={columns}
            pageSize={8}
            sort={{ key: "delay", down: true }}
            onRowClick={s => {
              setId(s.id);
              detail.current?.scrollIntoView({ block: "nearest", behavior: "smooth" });
            }}
            className="[&_tr:has([data-open])]:bg-soft"
          />
        </Panel>

        <div ref={detail} className="flex min-w-0 scroll-my-4">
          <Panel
            title={open.customer}
            hint={open.carrier}
            className="flex flex-1 flex-col"
            bodyClassName="flex flex-1 flex-col gap-5"
          >
            <RouteCard
              code={open.id}
              from={{ place: open.from, time: moment(open.left) }}
              to={{ place: open.to, time: moment(open.due + open.delay) }}
              progress={(NOW - open.left) / (open.due + open.delay - open.left)}
              status={statusOf(open)}
              statusText={behind(open)}
            />
            <dl className="[&_dt]:text-muted-foreground grid grid-cols-[5rem_minmax(0,1fr)] gap-y-2 border-t pt-4 text-[13px]">
              <dt>Load</dt>
              <dd>{open.goods}</dd>
              <dt>Milestone</dt>
              <dd>
                {STAGES[open.stage]}, {open.stage + 1} of {STAGES.length}
              </dd>
              <dt>Promised</dt>
              <dd>{moment(open.due)}</dd>
              <dt>Dock</dt>
              <dd>
                {open.dock
                  ? `Dock ${open.dock}, ${clock(isMoved ? open.later : open.start)}`
                  : `Not booked, goes to ${open.to}`}
              </dd>
            </dl>
            <ActivityFeed
              className="border-t pt-4"
              items={[
                ...(isMoved ? [done(`Slot moved to ${clock(open.later)}`)] : []),
                ...(isTold ? [done(`New time sent to ${open.customer}`)] : []),
                ...open.happened.map((e, i) => ({
                  ...e,
                  status: i ? ("idle" as const) : statusOf(open),
                })),
              ]}
            />
            {open.delay > 0 && (
              <div className="mt-auto grid gap-2">
                {open.dock && (
                  <Button
                    variant={isMoved ? "secondary" : "primary"}
                    onClick={() => setMoved(toggle(moved, !isMoved))}
                  >
                    {isMoved
                      ? `Back to ${clock(open.start)}`
                      : `Move dock slot to ${clock(open.later)}`}
                  </Button>
                )}
                <Button
                  variant={open.dock || isTold ? "secondary" : "primary"}
                  disabled={isTold}
                  onClick={() => setTold(toggle(told, true))}
                >
                  {isTold ? "Customer told" : "Send customer the new time"}
                </Button>
              </div>
            )}
          </Panel>
        </div>

        <Panel
          title="Docks today"
          hint={
            missed
              ? `${missed} ${missed > 1 ? "trucks" : "truck"} will miss the slot`
              : "Every truck has a slot"
          }
          bodyClassName="overflow-x-auto"
          footer={
            <span className="flex flex-wrap gap-x-5 gap-y-1">
              {[
                ["bg-chart-1", "Arriving"],
                ["bg-muted-foreground", "We load"],
                ["bg-critical", "Will miss its slot"],
              ].map(([color, word]) => (
                <span key={word} className="flex items-center gap-1.5">
                  <span className={cn("size-2 rounded-[2px]", color)} aria-hidden /> {word}
                </span>
              ))}
            </span>
          }
        >
          <TimelineChart
            label="Docks at the Antwerp hub"
            className="min-w-[42rem]"
            rows={docks}
            domain={[6, 22]}
            marks={[6, 8, 10, 12, 14, 16, 18, 20, 22].map(at => ({ at, label: clock(at) }))}
            now={NOW}
            format={clock}
          />
        </Panel>
        <Panel
          title="Hours lost this week"
          hint="By reason"
          footer={`${sum(reasons.map(r => r.value))} hours on 31 shipments`}
        >
          <BarList items={reasons} format={v => `${v} h`} />
        </Panel>

        <Panel title="Carriers" hint="Last 30 days" flush>
          <table className="w-full text-[13px]">
            <caption className="sr-only">On-time share of each carrier</caption>
            <thead className="text-muted-foreground border-b text-xs *:*:h-9 *:*:px-4 *:*:font-medium">
              <tr>
                <th scope="col" className="text-left">
                  Carrier
                </th>
                <th scope="col" className="text-right">
                  Loads
                </th>
                <th scope="col" className="hidden w-2/5 text-left @2xl:table-cell">
                  Against {TARGET}%
                </th>
                <th scope="col" className="text-right">
                  On time
                </th>
              </tr>
            </thead>
            <tbody className="divide-y border-b *:*:h-10.5 *:*:px-4">
              {carriers.map(([name, count, good]) => {
                const share = (good / count) * 100;
                return (
                  <tr key={name}>
                    <th scope="row" className="text-left font-medium">
                      {name}
                    </th>
                    <td className="font-figure text-right text-xs">{count}</td>
                    <td className="hidden @2xl:table-cell">
                      {/* The bar starts at 70%, so small gaps can be seen. */}
                      <span className="bg-foreground/8 relative block h-1.5 rounded-full">
                        <span
                          className={cn(
                            "absolute inset-y-0 left-0 rounded-full",
                            share < TARGET ? "bg-muted-foreground/60" : "bg-chart-1",
                          )}
                          style={{ width: `${((share - 70) / 30) * 100}%` }}
                        />
                        <span
                          className="bg-foreground absolute -inset-y-1 w-0.5"
                          style={{ left: `${((TARGET - 70) / 30) * 100}%` }}
                        />
                      </span>
                    </td>
                    <td className="text-right">
                      <span className="font-figure text-xs">{percent(share, 1)}</span>
                      <Lamp status={share < TARGET ? "warn" : "good"} className="ml-2">
                        <span className="sr-only">{share < TARGET ? "Below" : "On"} target</span>
                      </Lamp>
                    </td>
                  </tr>
                );
              })}
            </tbody>
            <tfoot className="*:*:h-10.5 *:*:px-4">
              <tr>
                <th scope="row" className="text-muted-foreground text-left font-normal">
                  All carriers
                </th>
                <td className="font-figure text-right text-xs">{number(all)}</td>
                <td className="hidden @2xl:table-cell" />
                <td className="font-figure pr-9! text-right text-xs">
                  {percent((onTime / all) * 100, 1)}
                </td>
              </tr>
            </tfoot>
          </table>
        </Panel>
        <Panel title="On time by week" hint="All carriers">
          <LineChart
            label="Share of shipments on time by week"
            data={weeks}
            x="week"
            series={[{ key: "share", label: "On time" }]}
            domain={[88, 98]}
            reference={{ value: TARGET, label: "Target" }}
            format={v => percent(v, 1)}
            axisFormat={v => percent(v)}
            height={232}
          />
        </Panel>
      </div>
    </DashboardShell>
  );
}
