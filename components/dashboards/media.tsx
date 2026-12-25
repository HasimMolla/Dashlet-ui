"use client";

import * as React from "react";
import { PikaIcon } from "@pikaicons/react";
import {
  CalendarIcon,
  File02Icon,
  LayoutGridStackLeftIcon,
  PencilEditIcon,
  PrinterIcon,
  UserIcon,
} from "@pikaicons/core-free";
import { cn } from "@/lib/utils";
import { compact, number, percent, sum } from "@/lib/dashlet";
import { noise } from "@/lib/demo";
import { AreaChart } from "@/components/dashlet/area-chart";
import { Avatar } from "@/components/dashlet/avatar";
import { BarList } from "@/components/dashlet/bar-list";
import { Button } from "@/components/dashlet/button";
import { DashboardShell, type DashboardProps } from "@/components/dashlet/dashboard-shell";
import { DotMap } from "@/components/dashlet/dot-map";
import { Panel } from "@/components/dashlet/panel";
import { useTick } from "@/components/dashboards/use-tick";

const READERS = 18462;
/** The one accent on the page. It always means "the story you picked". */
const PICKED = "var(--critical)";

/** Readers on the site every half hour since midnight, in hundreds. */
const DAY = [
  31, 27, 22, 19, 17, 16, 16, 18, 22, 29, 41, 58, 82, 108, 131, 144, 150, 148, 141, 137, 139, 151,
  172, 196, 208, 213, 205, 188, 171, 162, 158, 161, 169, 178, 185,
];

/** `out` and `peak` count 20-minute steps from 06:00. `depth` follows PAGE below. */
const STORIES = [
  {
    title: "Harbour bridge opens after nine years",
    intro: "The first tram crossed at 06:40 with 212 people on board, most of them builders.",
    desk: "City",
    by: "Maya Osei",
    out: 3,
    peak: 20,
    top: 5104,
    now: 4218,
    minutes: 4.2,
    shares: 9340,
    joined: 164,
    depth: [100, 88, 74, 59, 46],
  },
  {
    title: "The night ferry is coming back",
    intro: "Two boats, four ports and a bunk for the price of a train ticket, from 1 May.",
    desk: "Travel",
    by: "Theo Lind",
    out: 16,
    peak: 33,
    top: 3164,
    now: 3164,
    minutes: 3.1,
    shares: 6120,
    joined: 88,
    depth: [100, 91, 83, 66, 57],
  },
  {
    title: "Rice prices fall for a third month",
    intro: "A good harvest and cheaper shipping reach the shelves. Bread is still going up.",
    desk: "Money",
    by: "Raj Patel",
    out: 0,
    peak: 8,
    top: 3870,
    now: 2290,
    minutes: 2.4,
    shares: 2085,
    joined: 41,
    depth: [100, 72, 51, 34, 22],
  },
  {
    title: "She taught a whole village to swim",
    intro: "Amina Yusuf is 81. Her youngest pupil is four and her oldest is her brother.",
    desk: "People",
    by: "Lucia Vega",
    out: 9,
    peak: 29,
    top: 1980,
    now: 1871,
    minutes: 6.8,
    shares: 7412,
    joined: 139,
    depth: [100, 94, 90, 82, 76],
  },
  {
    title: "Snow shuts both mountain roads",
    intro: "Ploughs need until Saturday noon. Trains run every hour and take cars.",
    desk: "Weather",
    by: "Ken Ito",
    out: 1,
    peak: 6,
    top: 4630,
    now: 1402,
    minutes: 1.3,
    shares: 5230,
    joined: 12,
    depth: [100, 63, 48, 21, 14],
  },
  {
    title: "Under 19s win it on penalties",
    intro: "Eleven kicks each, and the goalkeeper scored the last one.",
    desk: "Sport",
    by: "Omar Haddad",
    out: 22,
    peak: 26,
    top: 2740,
    now: 1096,
    minutes: 2.2,
    shares: 3304,
    joined: 27,
    depth: [100, 81, 77, 52, 41],
  },
  {
    title: "Why bread takes longer in winter",
    intro: "Cold flour, slow yeast and three bakers who say you should wait.",
    desk: "Food",
    by: "Nora Quinn",
    out: 5,
    peak: 13,
    top: 1510,
    now: 812,
    minutes: 5.1,
    shares: 1922,
    joined: 53,
    depth: [100, 86, 70, 61, 55],
  },
];
type Story = (typeof STORIES)[number];

/** An article from top to bottom, as rows of print. */
const PAGE = [
  { label: "Headline", rows: 2, className: "h-2.5" },
  { label: "First paragraph", rows: 6, className: "h-[3px]" },
  { label: "Photo", rows: 1, className: "h-24" },
  { label: "Halfway", rows: 9, className: "h-[3px]" },
  { label: "Last line", rows: 9, className: "h-[3px]" },
];

const COUNTRIES: [string, [number, number], number][] = [
  ["India", [78, 21], 3914],
  ["United States", [-98, 39], 3102],
  ["Portugal", [-8, 39.5], 2437],
  ["Brazil", [-51, -12], 1846],
  ["Nigeria", [8, 9], 1320],
  ["Japan", [138, 36], 1071],
  ["Germany", [10, 51], 960],
  ["Indonesia", [113, -2], 812],
  ["South Africa", [24, -29], 535],
  ["Australia", [134, -25], 461],
];

const SOURCES = [
  { label: "Our front page", value: 6092 },
  { label: "Search", value: 4985 },
  { label: "Morning letter", value: 3139 },
  { label: "Shared by friends", value: 2400 },
  { label: "Phone alerts", value: 1108 },
  { label: "Other sites", value: 738 },
];

const TONIGHT = [
  ["18:00", "What the bridge means for the old port", "Maya Osei", "Ready"],
  ["18:45", "A quiet night at the fire station", "Eli Stone", "With the editor"],
  ["19:30", "The last bookshop on Canal Street", "Sana Malik", "Needs a photo"],
  ["21:00", "Saturday's weather in one minute", "Ken Ito", "Being written"],
];

const clock = (minutes: number) =>
  `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`;
const at = (step: number) => clock(360 + step * 20);

/** Climbs to the peak, then eases down to where the story is now. */
function readersOf({ out, peak, top, now }: Story) {
  const random = noise(top);
  return Array.from({ length: 34 }, (_, i) => {
    const wobble = i === peak || i === 33 ? 1 : 0.98 + random() * 0.02;
    const up = 1 - (1 - (i - out) / (peak - out)) ** 2;
    const down = (1 - (i - peak) / (33 - peak || 1)) ** 2;
    const value = i <= peak ? top * up : now + (top - now) * down;
    const usual = 1745 + (i < 14 ? -8 * (14 - i) ** 2 : 0) + 12 * (33 - i);
    return {
      time: at(i),
      readers: i < out ? null : Math.round(value * wobble),
      usual: Math.round(usual),
    };
  });
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-muted-foreground text-xs">{label}</dt>
      <dd className="font-figure mt-0.5 text-xl font-semibold tracking-tight">{value}</dd>
    </div>
  );
}

/** The article itself: ink shows how many are still reading at that line. */
function ReadingDepth({ depth }: { depth: number[] }) {
  return (
    <ol className="flex flex-1 flex-col justify-between gap-4">
      {PAGE.map(({ label, rows, className }, i) => {
        const from = depth[i - 1] ?? 100;
        return (
          <li key={label} className="grid grid-cols-[minmax(0,1fr)_6rem] items-end gap-4">
            <div aria-hidden className="space-y-[7px]">
              {Array.from({ length: rows }, (_, row) => (
                <div key={row} className={cn("bg-input/60", className)}>
                  <div
                    className={cn(
                      "h-full transition-[width] duration-500 motion-reduce:transition-none",
                      label === "Photo"
                        ? "bg-[radial-gradient(var(--foreground)_1.7px,transparent_2.1px)] bg-size-[5px_5px]"
                        : "bg-foreground",
                    )}
                    style={{ width: `${from + ((depth[i] - from) * (row + 1)) / rows}%` }}
                  />
                </div>
              ))}
            </div>
            <div className="-mb-0.5">
              <div className="font-figure text-xl leading-none font-semibold tracking-tight">
                {percent(depth[i])}
              </div>
              <div className="text-muted-foreground mt-1 text-xs leading-none">{label}</div>
            </div>
          </li>
        );
      })}
    </ol>
  );
}

export default function Media(props: DashboardProps) {
  const [picked, setPicked] = React.useState(0);
  const tick = useTick(1800);
  const live = READERS + Math.round(Math.sin(tick / 2) * 38 + Math.sin(tick * 1.7) * 14);
  const story = STORIES[picked];
  const data = readersOf(story);
  const reads = (sum(data.map(d => d.readers ?? 0)) * 20) / story.minutes;
  const usual = Math.round((story.now / data[33].usual - 1) * 100);
  const busiest = Math.max(...DAY);

  return (
    <DashboardShell
      data-color="ink"
      data-font="instrument"
      data-cards="bare"
      layout="top"
      brand={
        <>
          <PikaIcon icon={PrinterIcon} className="size-5" /> Pressroom
        </>
      }
      nav={[
        {
          items: [
            {
              label: "Front page",
              icon: <PikaIcon icon={LayoutGridStackLeftIcon} />,
              active: true,
            },
            { label: "Stories", icon: <PikaIcon icon={File02Icon} /> },
            { label: "Writers", icon: <PikaIcon icon={UserIcon} /> },
            { label: "Schedule", icon: <PikaIcon icon={CalendarIcon} /> },
          ],
        },
      ]}
      account={
        <div className="flex items-center gap-3">
          <Button size="sm">
            <PikaIcon icon={PencilEditIcon} /> New story
          </Button>
          <Avatar name="Ines Duarte" size="sm" />
        </div>
      }
      {...props}
    >
      <header className="border-foreground grid grid-cols-2 items-end gap-x-6 gap-y-3 border-t-[6px] border-b pt-4 pb-3 text-[13px] leading-snug @5xl:grid-cols-[1fr_auto_1fr]">
        <h2 className="col-span-2 text-center text-[11.6cqw] leading-[0.95] font-bold tracking-[-0.055em] whitespace-nowrap @5xl:order-2 @5xl:col-span-1 @5xl:text-[6.4cqw]">
          The Weathervane
        </h2>
        <p className="@5xl:order-1">
          <span className="block font-semibold">Friday 25 December 2026</span>
          <span className="text-muted-foreground">Light snow, wind north</span>
        </p>
        <p className="text-right @5xl:order-3">
          <span className="block font-semibold">Evening edition</span>
          <span className="text-muted-foreground">No. 14,208</span>
        </p>
      </header>

      <div className="grid pt-6 @2xl:grid-cols-2 @5xl:grid-cols-[1.15fr_2.25fr_1fr]">
        <div className="grid gap-x-8 gap-y-5 pb-8 @2xl:col-span-2 @2xl:grid-cols-[auto_1fr] @5xl:contents">
          <div className="@5xl:col-start-2 @5xl:row-start-1 @5xl:border-l @5xl:px-6 @5xl:pb-8">
            <div className="font-figure -ml-[0.09em] text-[27cqw] leading-[0.78] font-bold tracking-[-0.065em] @2xl:text-[17cqw] @5xl:text-[15.4cqw]">
              {number(live)}
            </div>
            <p className="mt-[max(1.75rem,3.4cqw)] flex items-center gap-2 text-[15px] font-medium">
              <span className="bg-foreground size-2 animate-pulse rounded-full motion-reduce:animate-none" />
              people are reading right now
            </p>
          </div>
          <div className="flex flex-col justify-between gap-4 @5xl:col-start-3 @5xl:row-start-1 @5xl:border-l @5xl:pb-8 @5xl:pl-6">
            <p className="text-lg leading-snug font-medium tracking-tight text-balance">
              1,204 more than last Friday at this time. The busiest moment was{" "}
              {clock(DAY.indexOf(busiest) * 30)}, with {number(busiest * 100)}.
            </p>
            <div>
              <div aria-hidden className="flex h-16 items-end gap-[2px] @5xl:h-24">
                {DAY.map((v, i) => (
                  <div
                    key={i}
                    className={cn("flex-1", i === DAY.length - 1 ? "bg-foreground" : "bg-input")}
                    style={{ height: `${(v / busiest) * 100}%` }}
                  />
                ))}
              </div>
              <div className="text-muted-foreground mt-1.5 flex justify-between text-xs">
                <span>Midnight</span>
                <span>Now</span>
              </div>
            </div>
          </div>
        </div>

        <section className="flex flex-col pb-8 @2xl:pr-5 @5xl:col-start-1 @5xl:row-span-2 @5xl:row-start-1 @5xl:pr-6">
          <h3 className="pb-2.5 text-[13px] font-medium">
            Most read now{" "}
            <span className="text-muted-foreground text-xs font-normal">Pick one to follow it</span>
          </h3>
          <ol className="grid flex-1 auto-rows-fr">
            {STORIES.map((s, i) => (
              <li key={s.title}>
                <button
                  type="button"
                  aria-pressed={i === picked}
                  onClick={() => setPicked(i)}
                  className={cn(
                    "group flex size-full items-start gap-3 py-3 text-left",
                    i === picked ? "shadow-[inset_0_3px_0_var(--foreground)]" : "border-t",
                  )}
                >
                  <span
                    className="font-figure w-11 shrink-0 text-[58px] leading-[0.85] font-bold tracking-tighter"
                    style={{ color: i === picked ? PICKED : undefined }}
                  >
                    {i + 1}
                  </span>
                  <span className="min-w-0">
                    <span className="block text-[21px] leading-[1.1] font-semibold tracking-[-0.025em] text-balance underline-offset-3 group-hover:underline">
                      {s.title}
                    </span>
                    <span className="text-muted-foreground mt-1.5 block text-xs">
                      {s.desk}, {number(s.now)} reading
                    </span>
                  </span>
                </button>
              </li>
            ))}
          </ol>
        </section>

        <div className="pb-8 @2xl:border-l @2xl:pl-5 @5xl:col-start-2 @5xl:row-start-2 @5xl:px-6">
          <Panel title={`Story ${picked + 1}`} hint="Readers since 06:00" className="h-full">
            <div aria-live="polite">
              <h4 className="font-display text-[34px] leading-[1.02] font-bold tracking-[-0.04em] text-balance @5xl:text-[40px]">
                {story.title}
              </h4>
              <p className="mt-2.5 max-w-[60ch] text-[15px] leading-normal">{story.intro}</p>
              <p className="text-muted-foreground mt-1.5 text-[13px]">
                {story.by}, {story.desk}. Published at {at(story.out)}.
              </p>
            </div>
            <AreaChart
              className="mt-5"
              label={`Readers of story ${picked + 1}`}
              data={data}
              x="time"
              height={230}
              axisFormat={compact}
              series={[
                { key: "readers", label: "This story", color: PICKED },
                { key: "usual", label: "Usual top story", color: "var(--muted-foreground)" },
              ]}
            />
            <p className="mt-3 text-[13px]">
              {story.peak === 33
                ? `Still climbing, with ${number(story.now)} readers now.`
                : `Peaked at ${at(story.peak)} with ${number(story.top)} readers, now ${number(story.now)}.`}{" "}
              That is {percent(Math.abs(usual))} {usual < 0 ? "below" : "above"} a usual top story.
            </p>
            <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3 border-t pt-3 @5xl:grid-cols-4">
              <Fact label="Reads today" value={compact(reads)} />
              <Fact label="Time on the page" value={`${story.minutes} min`} />
              <Fact label="Shared" value={number(story.shares)} />
              <Fact label="New subscribers" value={number(story.joined)} />
            </dl>
          </Panel>
        </div>

        <div className="pb-8 @2xl:pr-5 @5xl:col-start-3 @5xl:row-start-2 @5xl:border-l @5xl:pr-0 @5xl:pl-6">
          <Panel
            title="How far they read"
            hint={`Story ${picked + 1}`}
            className="h-full"
            bodyClassName="flex flex-col"
          >
            <ReadingDepth depth={story.depth} />
          </Panel>
        </div>

        <div className="pb-8 @2xl:border-l @2xl:pl-5 @5xl:col-start-3 @5xl:row-start-3 @5xl:pl-6">
          <Panel
            title="Where they come from"
            hint="Everyone"
            className="h-full"
            bodyClassName="flex flex-col"
          >
            <BarList
              items={SOURCES}
              share
              className="flex flex-1 flex-col justify-between gap-4 space-y-0"
            />
          </Panel>
        </div>

        <div className="pb-8 @2xl:col-span-2 @5xl:col-span-1 @5xl:col-start-2 @5xl:row-start-3 @5xl:border-l @5xl:px-6">
          <Panel title="Where they are" hint="Everyone reading now">
            <DotMap
              label="Readers by country"
              points={COUNTRIES.map(([label, at, value]) => ({ label, at, value }))}
            />
          </Panel>
        </div>

        <div className="pb-8 @2xl:col-span-2 @5xl:col-span-1 @5xl:col-start-1 @5xl:row-start-3 @5xl:pr-6">
          <Panel title="Readers by country" hint="Top ten">
            <ol className="-mt-1.5 gap-10 text-sm @2xl:columns-2 @5xl:columns-1">
              {COUNTRIES.map(([name, , value]) => (
                <li key={name} className="flex items-baseline border-b py-[7px]">
                  <span className="font-medium">{name}</span>
                  <span className="font-figure ml-auto">{number(value)}</span>
                  <span className="font-figure text-muted-foreground w-11 text-right text-xs">
                    {percent((value / READERS) * 100)}
                  </span>
                </li>
              ))}
            </ol>
          </Panel>
        </div>

        <section className="border-foreground border-t-4 border-double pt-4 @2xl:col-span-2 @5xl:col-span-3">
          <h3 className="text-[13px] font-medium">Still to come tonight</h3>
          <ol className="mt-3 grid gap-y-5 @2xl:grid-cols-2 @5xl:grid-cols-4">
            {TONIGHT.map(([time, title, by, state], i) => (
              <li
                key={title}
                className={cn(
                  "@2xl:pr-5",
                  i % 2 === 1 && "@2xl:border-l @2xl:pr-0 @2xl:pl-5",
                  i === 1 && "@5xl:pr-5",
                  i === 2 && "@5xl:border-l @5xl:pl-5",
                )}
              >
                <div className="font-figure flex items-baseline justify-between text-[13px]">
                  <span className="font-semibold">{time}</span>
                  <span className="text-muted-foreground text-xs">{state}</span>
                </div>
                <p className="mt-1.5 text-[19px] leading-[1.15] font-semibold tracking-[-0.02em] text-balance">
                  {title}
                </p>
                <p className="text-muted-foreground mt-1.5 text-xs">{by}</p>
              </li>
            ))}
          </ol>
        </section>
      </div>
    </DashboardShell>
  );
}
