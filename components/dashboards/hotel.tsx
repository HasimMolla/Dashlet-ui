"use client";

import * as React from "react";
import { PikaIcon } from "@pikaicons/react";
import {
  CheckTickCircleIcon,
  KeyLeftIcon,
  MultipleCrossCancelIcon,
  SparkleAi01Icon,
} from "@pikaicons/core-free";
import { MONTHS, WEEKDAYS, change, noise } from "@/lib/demo";
import { money, sum } from "@/lib/dashlet";
import { cn } from "@/lib/utils";
import { Avatar } from "@/components/dashlet/avatar";
import { Button } from "@/components/dashlet/button";
import { Checklist, type Task } from "@/components/dashlet/checklist";
import { DashboardShell, type DashboardProps } from "@/components/dashlet/dashboard-shell";
import { Delta } from "@/components/dashlet/delta";
import { Heatmap } from "@/components/dashlet/heatmap";
import { LineChart } from "@/components/dashlet/line-chart";
import { Panel } from "@/components/dashlet/panel";

const words = {
  taken: "Taken",
  arriving: "Guest on the way",
  free: "Free",
  cleaning: "Being cleaned",
  out: "Out of order",
};
type State = keyof typeof words;
const states = Object.keys(words) as State[];
const pages = ["Tonight", "Bookings", "Guests", "Rates", "Staff"].map((label, i) => ({
  label,
  icon: null,
  active: i === 0,
}));

/* From the roof down. Each window is the first letter of its state. */
const floors = [
  { floor: 4, kind: "Attic room", name: "Under the roof", rate: 210, windows: "tatfa" },
  { floor: 3, kind: "Double room", name: "Third floor", rate: 250, windows: "ttcttat" },
  { floor: 2, kind: "Large double", name: "Second floor", rate: 290, windows: "tattott" },
  { floor: 1, kind: "Balcony room", name: "First floor", rate: 340, windows: "tatactf" },
];
const people = `Clara Weiss, Vienna; Mateo Ruiz, Seville; Aiko Tanaka, Osaka; Samir Nasser, Beirut;
Ingrid Dahl, Bergen; Paul Okafor, Lagos; Elena Popescu, Cluj; Luca Ferri, Bologna; Hana Novak, Brno;
Omar Said, Cairo; Julie Martin, Lyon; Tom Becker, Cologne; Lucia Prado, Bilbao; Priya Nair, Kochi;
Diego Salas, Quito; Mei Lin, Taipei; Adam Kowal, Krakow; Nadia Khoury, Amman; Rui Moreira, Porto;
Grace Mensah, Accra; Erik Jonsson, Uppsala; Leila Aziz, Rabat; Ben Carter, Leeds; Yuna Park, Busan;
Marta Silva, Braga; Noah Visser, Utrecht; Anna Keller, Basel; Pedro Alves, Recife; Kaito Mori, Kyoto;
Freya Holm, Aarhus; Ravi Menon, Pune; Lena Vogel, Leipzig; Amir Rahimi, Shiraz; Chloe Dubois, Nantes;
Viktor Horvat, Zagreb; Zoe Pappas, Patras; Jonas Berg, Oslo; Carmen Ortiz, Cadiz; Ola Nowicka, Gdansk;
Finn Byrne, Cork; Tara Singh, Jaipur; Hugo Lopes, Faro; Rosa Pinto, Evora`
  .split(/;\s/)
  .map(line => line.split(", "));
const notes: Record<number, string> = {
  102: "Breakfast in the room at 08:00.",
  104: "Comes straight from the airport. Supper is kept warm.",
  203: "Allergic to feathers. Wool blankets are on the bed.",
  205: "The shower is being repaired until Monday.",
  306: "Would like a quiet table for two at 20:00.",
  403: "Travels with a small dog called Pepe.",
};
const chores: Task[] = [
  { id: "303", label: "Clean room 303", hint: "Ana, by 18:00" },
  { id: "105", label: "Clean room 105", hint: "Milo, by 18:30" },
  { id: "bed", label: "Extra bed in 202", hint: "Milo, by 20:00" },
  { id: "flowers", label: "Flowers in 104", hint: "Ana, by 22:00" },
  { id: "towels", label: "Towels to the sauna", hint: "Ana", done: true },
];
const breakfast = {
  "Eggs, any style": 12,
  "Bread and cheese": 8,
  "Porridge with pears": 7,
  "Fruit and yoghurt": 4,
  "Vegan plate": 4,
  "Tray in the room": 3,
};
const weeks = ["28 Dec", "4 Jan", "11 Jan", "18 Jan", "25 Jan", "1 Feb"];
const booked = [
  [22, 24, 26, 26, 26, 25, 19],
  [14, 13, 15, 16, 22, 23, 17],
  [11, 12, 12, 15, 21, 22, 13],
  [10, 9, 11, 14, 19, 20, 12],
  [8, 9, 12, 13, 18, 21, 10],
  [7, 8, 8, 10, 17, 19, 9],
];
const lastYear = [176, 181, 198, 214, 230, 248, 259, 268, 247, 226, 199, 254];
const rates = [188, 194, 206, 229, 246, 262, 281, 288, 254, 231, 204, 277].map((now, i) => ({
  month: MONTHS[i],
  now,
  before: lastYear[i],
}));
const years = [
  { key: "now", label: "This year" },
  {
    key: "before",
    label: "Last year",
    color: "color-mix(in oklab, var(--muted-foreground) 60%, var(--card))",
  },
];

/* Nights are counted from tonight: 0 is Friday 25 December, 7 is Friday 1 January. */
const date = (n: number) => (n < 7 ? 25 + n : n - 6);
const day = (n: number) => `${WEEKDAYS[(n + 11) % 7]} ${date(n)}`;
const random = noise(29);
const pick = (from: number, to: number) => from + Math.floor(random() * (to - from + 1));
const rooms = floors
  .flatMap(f => [...f.windows].map((letter, i) => ({ ...f, letter, no: f.floor * 100 + i + 1 })))
  .map((room, i) => {
    const state = states.find(s => s[0] === room.letter)!;
    const taken = state === "taken" || state === "arriving";
    const from = state === "arriving" ? 0 : -pick(1, 4);
    const to = taken ? pick(1, 6) : state === "out" ? 3 : 1;
    const start = to + pick(0, 3);
    const next = people[26 + ((i * 3) % 26)];
    return {
      ...room,
      state,
      heads: [2, 1, 2, 2, 1, 2, 3][i % 7],
      guest: taken ? { name: people[i][0], city: people[i][1], from, to } : undefined,
      next: next && { name: next[0], city: next[1], from: start, to: start + pick(2, 5) },
    };
  });
type Room = (typeof rooms)[number];
type Stay = NonNullable<Room["guest"]>;
const taken = rooms.filter(r => r.guest);
const times = ["17:45", "15:25", "18:30", "20:15", "14:10", "22:40"];
const arrivals = rooms
  .filter(r => r.state === "arriving")
  .map((r, i) => ({ ...r, time: times[i] }))
  .sort((a, b) => a.time.localeCompare(b.time));

const slats = "bg-[repeating-linear-gradient(0deg,var(--input)_0_1px,transparent_1px_4px)]";
const looks: Record<State, string> = {
  taken: "bg-(--lit) text-foreground dark:text-background dark:shadow-[0_0_22px_-6px_var(--lit)]",
  arriving: "bg-(--dim)",
  free: "bg-foreground/85 text-card dark:bg-background dark:text-foreground",
  cleaning: "bg-card bg-hatch",
  out: cn("bg-card", slats),
};
const marks = { arriving: KeyLeftIcon, cleaning: SparkleAi01Icon, out: MultipleCrossCancelIcon };

/** The glass and what is behind it: light, a key, nobody, a cleaner, or closed shutters. */
function Pane({ state, className }: { state: State; className?: string }) {
  const icon = state === "taken" || state === "free" ? null : marks[state];
  return (
    <span
      className={cn(
        "border-foreground/60 relative grid size-full place-items-center overflow-hidden border transition-colors duration-500",
        looks[state],
        className,
      )}
    >
      {icon ? (
        <PikaIcon icon={icon} className="size-3 @3xl:size-4" />
      ) : (
        <>
          <span className="absolute inset-y-0 left-1/2 w-px bg-current opacity-30" />
          <span className="absolute inset-x-0 top-[30%] h-px bg-current opacity-30" />
        </>
      )}
    </span>
  );
}

const ink = "border-foreground/50";
const Shutter = () => <span className={cn("w-2 border @3xl:w-4", ink, slats)} />;
/** Restaurant, front door and bar. */
const Street = () => (
  <svg
    viewBox="0 0 800 122"
    className="stroke-foreground/50 fill-card block w-full *:[vector-effect:non-scaling-stroke] [&_path]:[vector-effect:non-scaling-stroke]"
    aria-hidden
  >
    {["Restaurant", "Bar"].map((name, i) => (
      <g key={name} transform={`translate(${i ? 479 : 31})`}>
        <path d="M10 40V121H280V40M72 40V110M218 40V110M10 110H280" fill="none" />
        {Array.from({ length: 21 }, (_, k) => (
          <path
            key={k}
            d={`M${k * 13.8} 14h13.8v26a6.9 6.9 0 0 1-13.8 0z`}
            className={k % 2 ? "dark:fill-tray" : "fill-foreground"}
          />
        ))}
        <text
          x={145}
          y={85}
          textAnchor="middle"
          className="font-display fill-foreground stroke-none text-[23px]"
        >
          {name}
        </text>
      </g>
    ))}
    {[353, 447].map(x => (
      <g key={x} transform={`translate(${x})`}>
        <path d="M0 80V104" />
        <circle cy={70} r={12} className="fill-tray" />
        <path d="M-8 103H8L5 122H-5Z" className="fill-foreground/85" />
      </g>
    ))}
    <path
      d="M371 122V54a29 29 0 0 1 58 0V122Z"
      className="fill-foreground/85 dark:fill-background"
    />
    <path d="M371 64H429M400 64V122" className="stroke-card/40 dark:stroke-foreground/40" />
  </svg>
);

interface WindowProps extends React.ComponentProps<"button"> {
  room: Room;
  state: State;
}
function Window({ room: { no, floor }, state, ...props }: WindowProps) {
  const shutters = floor < 4 && state !== "out";
  return (
    <button
      type="button"
      aria-label={`Room ${no}, ${words[state]}`}
      className="group relative flex flex-col items-center justify-end gap-1 pb-0.5 @3xl:gap-1.5 @3xl:pb-1.5"
      {...props}
    >
      <span className="group-aria-pressed:outline-foreground relative flex h-10 outline-offset-2 group-aria-pressed:outline-2 @3xl:h-17 @3xl:outline-offset-4">
        {shutters && <Shutter />}
        <span className="w-5 @3xl:w-11">
          <Pane state={state} className={floor === 4 ? "rounded-t-full" : undefined} />
        </span>
        {shutters && <Shutter />}
        {floor === 1 && (
          <span className="border-foreground absolute -inset-x-px bottom-0 h-1/4 border bg-[repeating-linear-gradient(90deg,var(--foreground)_0_1px,transparent_1px_5px)]" />
        )}
      </span>
      <span
        className={cn(
          "text-muted-foreground group-hover:text-foreground group-aria-pressed:bg-foreground group-aria-pressed:text-background font-figure px-1 text-[10px] @3xl:text-[11px]",
          floor === 4 && "bg-tray",
        )}
      >
        {no}
      </span>
    </button>
  );
}

/** The house from the street. Every window is a button. */
function Front({ windows }: { windows: (floor: number) => React.ReactNode }) {
  return (
    <div className="pt-7">
      <div className="relative mx-[3%] grid h-22 grid-cols-5 px-[9%] @3xl:h-29">
        <svg
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          className="stroke-foreground/50 absolute inset-0 size-full overflow-visible"
          aria-hidden
        >
          <path
            d="M12 0V-18H18V0M82 0V-18H88V0M4 0H96L100 100H0Z"
            className="fill-tray"
            vectorEffect="non-scaling-stroke"
          />
          <path
            d={[1, 2, 3, 4, 5, 6].map(i => `M${4 - i * 0.56} ${i * 14}H${96 + i * 0.56}`).join("")}
            className="stroke-input"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
        {windows(4)}
      </div>
      <div
        className={cn(
          "bg-card mx-[1.5%] h-2.5 border bg-[repeating-linear-gradient(90deg,var(--input)_0_1px,transparent_1px_8px)]",
          ink,
        )}
      />
      <div className={cn("bg-card dark:bg-tray mx-[3%] border-x", ink)}>
        {[3, 2, 1].map(f => (
          <div key={f} className={cn("grid h-18 grid-cols-7 border-b px-[1%] @3xl:h-28", ink)}>
            {windows(f)}
          </div>
        ))}
        <Street />
      </div>
      <div className="border-foreground border-t" />
    </div>
  );
}

function Guest({ title, stay, state }: { title: string; stay?: Stay; state: State }) {
  return (
    <div>
      <div className="text-muted-foreground mb-2 flex items-center gap-1.5 text-xs">
        <span className="h-3 w-2.5">
          <Pane state={state} className="[&_svg]:hidden" />
        </span>
        {title}
      </div>
      <div className="font-display text-[26px]/none">
        {stay?.name ?? (state === "free" ? "Nobody yet" : words[state])}
      </div>
      {stay && (
        <p className="text-muted-foreground mt-2 text-[13px]">
          From {stay.city}
          <br />
          {day(stay.from)} to {day(stay.to)}
        </p>
      )}
    </div>
  );
}

export default function Hotel(props: DashboardProps) {
  const [no, setNo] = React.useState(203);
  const [inside, setInside] = React.useState([102, 405]);
  const [tasks, setTasks] = React.useState(chores);

  const stateOf = (r: Room): State => {
    if (r.state === "arriving" && inside.includes(r.no)) return "taken";
    if (r.state === "cleaning" && tasks.some(t => t.id === `${r.no}` && t.done)) return "free";
    return r.state;
  };
  const count = (state: State) => rooms.filter(r => stateOf(r) === state).length;
  const room = rooms.find(r => r.no === no)!;
  const { guest, next } = room;
  const state = stateOf(room);
  const nights = guest ? guest.to - guest.from : 1;
  const bill: [string, number][] = [
    [`${nights} ${nights > 1 ? "nights" : "night"} at ${money(room.rate)}`, nights * room.rate],
    [`Breakfast for ${room.heads}`, nights * room.heads * 14],
  ];
  if (guest) bill.push(["Paid when booking", -room.rate]);

  return (
    <DashboardShell
      data-color="ink"
      data-font="editorial"
      data-cards="line"
      layout="top"
      style={{ "--radius": "2px" } as React.CSSProperties}
      brand={<span className="font-display text-[22px]">Hotel Marisel</span>}
      nav={[{ items: pages }]}
      account={
        <div className="flex items-center gap-3">
          <Button size="sm" variant="secondary">
            New booking
          </Button>
          <Avatar name="Rosa Marisel" />
        </div>
      }
      navClassName="@2xl:px-[22px] @5xl:px-[46px]"
      mainClassName="px-5 pt-8 @2xl:px-10 @5xl:px-16 @5xl:py-10"
      {...props}
    >
      <div className="[&_[data-panel]_h3]:font-display grid gap-x-12 gap-y-10 [--dim:color-mix(in_oklab,var(--lit)_26%,var(--card))] [--lit:light-dark(color-mix(in_oklab,var(--chart-3)_74%,var(--card)),color-mix(in_oklab,var(--chart-3)_90%,white))] @5xl:grid-cols-12 [&_[data-panel]_h3]:text-xl [&_[data-panel]_h3]:font-normal">
        <header className="flex flex-col gap-4 @5xl:contents">
          <h2 className="text-5xl tracking-tight @5xl:col-span-8 @5xl:text-[72px]/none">
            Friday evening
          </h2>
          <p className="text-muted-foreground text-pretty @5xl:col-span-4 @5xl:self-end">
            <span className="text-foreground">{taken.length} of 26 rooms</span> are taken tonight by{" "}
            {sum(taken.map(r => r.heads))} guests, which brings in{" "}
            {money(sum(taken.map(r => r.rate)))}. Still to arrive: {count("arriving")}.
          </p>
        </header>
        <section aria-label="Front of the hotel" className="@5xl:col-span-8">
          <Front
            windows={floor =>
              rooms
                .filter(r => r.floor === floor)
                .map(r => (
                  <Window
                    key={r.no}
                    room={r}
                    state={stateOf(r)}
                    aria-pressed={r.no === no}
                    onClick={() => setNo(r.no)}
                  />
                ))
            }
          />
          <ul className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-[13px]">
            {states.map(s => (
              <li key={s} className="flex items-center gap-2">
                <span className="h-5 w-4">
                  <Pane state={s} className="[&_svg]:size-3" />
                </span>
                {words[s]} <span className="text-muted-foreground">{count(s)}</span>
              </li>
            ))}
          </ul>
        </section>

        <section
          aria-live="polite"
          aria-label="Chosen room"
          className="grid gap-x-10 @2xl:grid-cols-2 @5xl:col-span-4 @5xl:flex @5xl:flex-col @5xl:border-l @5xl:pl-10"
        >
          <div>
            <div className="flex items-end justify-between gap-4 border-b pb-6">
              <h3 className="font-display text-[104px]/[0.74] tracking-tight">
                <span className="sr-only">Room </span>
                {no}
              </h3>
              <p className="text-right text-[13px]">
                {room.kind}
                <br />
                <span className="text-muted-foreground">{room.name}</span>
              </p>
            </div>
            <div className="grid grid-cols-2 gap-6 py-6">
              <Guest title="Tonight" stay={guest} state={state} />
              <Guest title="Next guest" stay={next} state={next ? "arriving" : "free"} />
            </div>
            <div className="grid grid-cols-14 gap-y-1.5 text-center text-[10px]" aria-hidden>
              {Array.from({ length: 14 }, (_, n) => (
                <span key={n} className="text-muted-foreground font-figure">
                  {date(n)}
                </span>
              ))}
              <span className="col-span-full row-start-2 h-4 border" />
              {[guest, next].map(
                (stay, i) =>
                  stay && (
                    <span
                      key={i}
                      className={cn("row-start-2 border", ink, i ? "bg-(--dim)" : "bg-(--lit)")}
                      style={{
                        gridColumn: `${Math.max(stay.from, 0) + 1} / ${Math.min(stay.to, 14) + 1}`,
                      }}
                    />
                  ),
              )}
            </div>
          </div>
          <div className="flex flex-1 flex-col">
            {notes[no] && (
              <p className="font-display pt-7 text-[22px]/7 text-balance @2xl:pt-0 @5xl:pt-9">
                {notes[no]}
              </p>
            )}
            {state !== "out" && (
              <dl className="mt-7 divide-y border-y text-[13px] @5xl:mt-9">
                {bill.map(([what, amount]) => (
                  <div key={what} className="flex justify-between py-2">
                    <dt className="text-muted-foreground">{what}</dt>
                    <dd>{money(amount)}</dd>
                  </div>
                ))}
                <div className="flex items-baseline justify-between py-2">
                  <dt>{guest ? "To pay on leaving" : "Price for tonight"}</dt>
                  <dd className="font-display text-2xl/none">{money(sum(bill.map(b => b[1])))}</dd>
                </div>
              </dl>
            )}
            <div className="mt-auto flex gap-2 pt-8">
              <Button disabled={state === "out"}>
                {guest ? "Open booking" : "Book this room"}
              </Button>
              {guest && <Button variant="secondary">Write to {guest.name.split(" ")[0]}</Button>}
            </div>
          </div>
        </section>

        <section className="@5xl:col-span-8">
          <h3 className="font-display mb-5 text-[28px]/none">Arriving today</h3>
          <ul className="grid grid-cols-2 gap-y-6 @2xl:grid-cols-3 @4xl:grid-cols-6">
            {arrivals.map(({ no, time, guest }) => {
              const here = inside.includes(no);
              return (
                <li key={no} className="border-foreground flex flex-col items-center border-t">
                  <span className="bg-foreground h-6 w-px" />
                  <div className="bg-foreground/50 w-32 p-px [clip-path:polygon(24px_0,calc(100%-24px)_0,100%_24px,100%_100%,0_100%,0_24px)]">
                    <div
                      className={cn(
                        "flex flex-col items-center pt-2 pb-3 text-center text-[13px] transition-colors duration-500 [clip-path:inherit]",
                        here ? "bg-(--dim)" : "bg-card",
                      )}
                    >
                      <span className={cn("bg-background size-3 rounded-full border", ink)} />
                      <button type="button" onClick={() => setNo(no)} className="group mt-2">
                        <span className="font-display block text-4xl/none group-hover:underline">
                          {no}
                        </span>
                        <span className="mt-2 block font-medium">{guest!.name}</span>
                        <span className="text-muted-foreground">
                          {here ? "In since" : "Expected"} {time}
                        </span>
                      </button>
                      <Button
                        size="sm"
                        variant={here ? "ghost" : "secondary"}
                        aria-pressed={here}
                        className="mt-3"
                        onClick={() => {
                          setNo(no);
                          setInside(here ? inside.filter(n => n !== no) : [...inside, no]);
                        }}
                      >
                        {here && <PikaIcon icon={CheckTickCircleIcon} />}
                        {here ? "Has the key" : "Check in"}
                      </Button>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        </section>
        <Checklist
          label="Housekeeping"
          tasks={tasks}
          onChange={setTasks}
          className="@5xl:col-span-4"
        />

        <Panel title="The next six weeks" hint="Rooms taken of 26" className="@5xl:col-span-5">
          <Heatmap
            label="Rooms taken per night"
            rows={weeks}
            columns={WEEKDAYS}
            values={booked}
            color="var(--chart-3)"
            rowHeight={36}
            print
          />
        </Panel>
        <Panel title="Nightly rate" hint="Average per month" className="@5xl:col-span-4">
          <div className="mb-4 flex items-baseline gap-2 text-[13px]">
            <span className="font-display text-4xl/none">{money(rates[11].now)}</span>
            <Delta value={change(rates[11].before, rates[11].now)} />
            <span className="text-muted-foreground">on last December</span>
          </div>
          <LineChart
            label="Average nightly rate per month"
            data={rates}
            x="month"
            series={years}
            domain={[150, 300]}
            height={190}
            format={v => money(v)}
          />
        </Panel>
        <Panel
          look="paper"
          title="Breakfast"
          hint="Saturday, from 07:30"
          className="@5xl:col-span-3"
        >
          <ul className="font-display space-y-2.5 text-lg/6">
            {Object.entries(breakfast).map(([name, plates]) => (
              <li key={name} className="flex items-baseline gap-2">
                {name}
                <span className="border-input flex-1 border-b-2 border-dotted" />
                {plates}
              </li>
            ))}
          </ul>
          <p className="text-muted-foreground mt-5 text-[13px]">
            {sum(Object.values(breakfast))} plates. Two guests cannot have nuts.
          </p>
        </Panel>
      </div>
    </DashboardShell>
  );
}
