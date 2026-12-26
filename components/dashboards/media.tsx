"use client";

import * as React from "react";
import { PikaIcon } from "@pikaicons/react";
import {
  CalendarIcon,
  CheckTickCircleIcon,
  File02Icon,
  GraphBarLineIcon,
  Settings01Icon,
  UserIcon,
} from "@pikaicons/core-free";
import { cn } from "@/lib/utils";
import { HOURS, WEEKDAYS } from "@/lib/demo";
import { compact, number, percent, sum } from "@/lib/dashlet";
import { AreaChart } from "@/components/dashlet/area-chart";
import { BarList } from "@/components/dashlet/bar-list";
import { Button } from "@/components/dashlet/button";
import { DashboardShell, type DashboardProps } from "@/components/dashlet/dashboard-shell";
import { Delta } from "@/components/dashlet/delta";
import { Heatmap } from "@/components/dashlet/heatmap";
import { Lamp } from "@/components/dashlet/lamp";
import { Panel } from "@/components/dashlet/panel";
import { Progress } from "@/components/dashlet/progress";
import { RadioCards } from "@/components/dashlet/radio-cards";
import { Segmented } from "@/components/dashlet/segmented";
import { Sparkline } from "@/components/dashlet/sparkline";
import { useWorkspacePages } from "@/components/dashlet/workspace-pages";

/* Where readers come from. Each story below has one share per source, in this order. */
const sources = ["Our front page", "Search", "Newsletter", "Social", "Other sites"];
/* One row per story: readers now, readers today, reading time and length in seconds,
   share still reading at each tenth of the text, new subscribers, last two hours in steps of ten minutes. */
// prettier-ignore
const stories = [
  { id: 1, title: "Night ferries to the islands stop in March", desk: "Local", by: "Ines Duarte", now: 612, today: 48_300, time: 74, length: 290, depth: [100, 71, 48, 36, 30, 27, 24, 22, 20, 19, 18], from: [22, 42, 4, 28, 4], subs: 9, trend: [18, 22, 31, 44, 52, 60, 71, 82, 90, 94, 97, 100] },
  { id: 2, title: "What the new rent rules mean for you", desk: "Money", by: "Raj Patel", now: 438, today: 36_900, time: 232, length: 310, depth: [100, 93, 88, 84, 80, 77, 75, 72, 70, 68, 66], from: [31, 44, 12, 6, 7], subs: 41, trend: [60, 64, 62, 70, 74, 72, 78, 80, 77, 82, 80, 79] },
  { id: 3, title: "The last net maker in Skarhavn", desk: "Culture", by: "Maya Osei", now: 291, today: 17_200, time: 401, length: 520, depth: [100, 95, 91, 88, 86, 83, 81, 79, 78, 76, 75], from: [38, 6, 39, 12, 5], subs: 58, trend: [90, 88, 92, 84, 80, 79, 74, 76, 70, 66, 64, 60] },
  { id: 4, title: "Second goalkeeper out for the season", desk: "Sport", by: "Bo Chen", now: 246, today: 21_800, time: 96, length: 140, depth: [100, 92, 86, 81, 77, 73, 70, 68, 65, 63, 61], from: [44, 20, 3, 27, 6], subs: 6, trend: [8, 9, 12, 14, 30, 58, 82, 96, 100, 92, 84, 78] },
  { id: 5, title: "Hospital opens forty new beds", desk: "Local", by: "Sana Malik", now: 173, today: 14_600, time: 121, length: 200, depth: [100, 88, 80, 73, 68, 64, 60, 57, 55, 53, 51], from: [52, 24, 11, 8, 5], subs: 12, trend: [50, 54, 51, 48, 52, 50, 46, 44, 47, 42, 40, 41] },
  { id: 6, title: "Why bread costs more than last winter", desk: "Money", by: "Raj Patel", now: 128, today: 12_100, time: 188, length: 270, depth: [100, 90, 84, 79, 75, 71, 68, 66, 63, 61, 60], from: [36, 38, 14, 7, 5], subs: 17, trend: [70, 66, 68, 61, 60, 57, 55, 52, 54, 50, 47, 46] },
  { id: 7, title: "Six short walks for a cold afternoon", desk: "Culture", by: "Lucia Vega", now: 94, today: 9_400, time: 143, length: 240, depth: [100, 86, 78, 72, 66, 62, 58, 55, 52, 50, 48], from: [27, 18, 34, 16, 5], subs: 11, trend: [40, 42, 46, 50, 48, 53, 56, 58, 55, 60, 62, 61] },
];
type Story = (typeof stories)[number];
const desks = ["All", ...new Set(stories.map(s => s.desk))];
const ELSEWHERE = 436; // readers on other pages right now
const now = sum(stories.map(s => s.now)) + ELSEWHERE;
/* Readers in each minute of the last half hour. */
const minutes = [1980, 2010, 1995, 2040, 2065, 2050, 2110, 2090, 2130, 2155, 2140, 2180, 2170, 2205, 2230, 2215, 2260, 2245, 2280, 2270, 2310, 2300, 2330, 2350, 2340, 2375, 2360, 2390, 2405, now]; // prettier-ignore

/* Readers per hour of a usual day in hundreds, and how each weekday compares with it. */
const hourly = [9, 6, 4, 3, 5, 14, 38, 72, 81, 60, 48, 52, 74, 58, 44, 42, 47, 63, 70, 76, 88, 84, 52, 24]; // prettier-ignore
const daily = [1, 0.97, 1.02, 0.99, 0.94, 0.7, 0.82];
const week = daily.map((d, i) =>
  hourly.map((h, j) => Math.round(h * d * (i > 4 ? (j < 9 ? 0.45 : 1.15) : 1)) * 100),
);

const clock = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
const headlines = [
  {
    value: "old",
    label: stories[0].title,
    description: "Running now. 41% stay past the first screen.",
  },
  {
    value: "a",
    label: "Ferry cut leaves 900 islanders without a night route",
    description: "Shown to 2,400 readers. 63% stayed.",
  },
  {
    value: "b",
    label: "No boat after ten: what changes in March",
    description: "Shown to 2,350 readers. 55% stayed.",
  },
] as const;

export default function Media(props: DashboardProps) {
  const pages = useWorkspacePages({
    name: "Eli Stone",
    email: "eli@northline.example",
    company: "Northline",
  });
  const [desk, setDesk] = React.useState("All");
  const [id, setId] = React.useState(1);
  const [choice, setChoice] = React.useState<(typeof headlines)[number]["value"]>("a");
  const [live, setLive] = React.useState<typeof choice>("old");
  const [front, setFront] = React.useState([2, 4]);

  const list = stories.filter(s => desk === "All" || s.desk === desk);
  const open = list.find(s => s.id === id) ?? list[0];
  const title = (s: Story) => (s.id === 1 ? headlines.find(h => h.value === live)!.label : s.title);
  const readers = sum(list.map(s => s.today));
  const from = sources.map((label, i) => ({
    label,
    value: Math.round(sum(list.map(s => (s.today * s.from[i]) / 100))),
  }));
  const onFront = front.includes(open.id);

  return (
    <DashboardShell
      data-color="ink"
      data-font="instrument"
      data-cards="bare"
      layout="rail"
      navLook="line"
      spacing="roomy"
      brand={
        <>
          <span className="bg-primary text-primary-foreground grid size-7 shrink-0 place-items-center rounded-sm text-sm font-semibold">
            N
          </span>
          <span>Northline</span>
        </>
      }
      nav={pages.nav({ Settings: "settings" }, [
        {
          items: (
            [
              ["Audience", GraphBarLineIcon],
              ["Stories", File02Icon],
              ["Plan", CalendarIcon],
              ["Subscribers", UserIcon],
              ["Settings", Settings01Icon],
            ] as const
          ).map(([label, icon]) => ({
            label,
            icon: <PikaIcon icon={icon} />,
            active: label === "Audience",
            badge: label === "Stories" && live === "old" ? 1 : 0,
          })),
        },
      ])}
      {...pages.frame}
      title="Audience"
      description="Friday 25 December, 14:12"
      actions={<Segmented label="Desk" options={desks} value={desk} onChange={setDesk} size="md" />}
      {...props}
    >
      <div className="grid gap-x-10 gap-y-(--gap) @4xl:grid-cols-12">
        <Panel title="Readers now" className="@4xl:col-span-5">
          <div className="flex items-end gap-4">
            <span className="font-display text-[40px] leading-none font-medium tracking-tight tabular-nums">
              {number(now)}
            </span>
            <span className="text-muted-foreground pb-1 text-xs">
              <Delta value={14.2} /> than on a usual Friday at this time
            </span>
          </div>
          <Sparkline
            values={minutes}
            type="bars"
            color="var(--foreground)"
            className="mt-6 h-20 w-full"
          />
          <p className="text-muted-foreground mt-2 flex justify-between text-xs">
            <span>30 minutes ago</span>
            <span>Now</span>
          </p>
          <dl className="mt-5 grid grid-cols-3 gap-4 border-t pt-4 text-[13px]">
            {[
              ["Readers today", compact(sum(stories.map(s => s.today)))],
              ["New subscribers", number(sum(stories.map(s => s.subs)))],
              ["On other pages", number(ELSEWHERE)],
            ].map(([label, value]) => (
              <div key={label}>
                <dt className="text-muted-foreground text-xs">{label}</dt>
                <dd className="font-figure mt-0.5 text-[15px] font-medium">{value}</dd>
              </div>
            ))}
          </dl>
        </Panel>

        <Panel
          title={live === "old" ? "One story needs a decision" : "Decision made"}
          hint={live === "old" ? "Night ferries" : "Night ferries, 14:12"}
          className="@4xl:col-span-7"
        >
          {live === "old" ? (
            <>
              <p className="mb-4 max-w-prose text-[13px] text-pretty">
                Most read today, but three in five leave before the second paragraph. Search readers
                expect to learn what replaces the ferry. Two other headlines were tested since noon.
              </p>
              <RadioCards
                label="Headline"
                options={headlines}
                value={choice}
                onChange={setChoice}
              />
              <div className="mt-4 flex flex-wrap gap-2">
                <Button disabled={choice === "old"} onClick={() => setLive(choice)}>
                  Use this headline
                </Button>
                <Button variant="ghost" onClick={() => (setDesk("All"), setId(1))}>
                  See where people stop
                </Button>
              </div>
            </>
          ) : (
            <div className="flex flex-wrap items-center gap-3 text-[13px]">
              <PikaIcon icon={CheckTickCircleIcon} size={20} className="text-good-text" />
              <p className="min-w-0 flex-1">
                <b className="font-medium">{title(stories[0])}</b>
                <span className="text-muted-foreground block text-xs">
                  Everyone sees the new headline. The next check is at 15:00.
                </span>
              </p>
              <Button size="sm" variant="secondary" onClick={() => setLive("old")}>
                Take it back
              </Button>
            </div>
          )}
        </Panel>

        <Panel
          title="Stories"
          hint={`${compact(readers)} readers today`}
          className="@4xl:col-span-8"
          bodyClassName="overflow-x-auto pt-0"
        >
          <table className="w-full text-left text-[13px]">
            <caption className="sr-only">Stories by readers right now</caption>
            <thead>
              <tr className="text-muted-foreground border-b text-xs whitespace-nowrap [&>th]:h-9 [&>th]:pr-4 [&>th]:font-medium">
                <th scope="col" className="pl-2.5">
                  Story
                </th>
                <th scope="col" className="text-right">
                  Now
                </th>
                <th scope="col" className="@max-xl:hidden">
                  Two hours
                </th>
                <th scope="col" className="text-right @max-xl:hidden">
                  Today
                </th>
                <th scope="col" className="text-right @max-xl:hidden">
                  Time
                </th>
                <th scope="col">Read to the end</th>
              </tr>
            </thead>
            <tbody>
              {list.map(s => (
                <tr
                  key={s.id}
                  onClick={() => setId(s.id)}
                  className={cn(
                    "hover:bg-muted/60 cursor-pointer border-b [&>td]:py-2.5 [&>td]:pr-4",
                    s === open && "bg-muted hover:bg-muted",
                  )}
                >
                  <td className="min-w-44 pl-2.5">
                    <button
                      type="button"
                      aria-pressed={s === open}
                      onClick={() => setId(s.id)}
                      className="text-left font-medium text-pretty"
                    >
                      {title(s)}
                    </button>
                    <span className="text-muted-foreground block text-xs">
                      {s.desk}, {s.by}
                      {front.includes(s.id) && ", on the front page"}
                    </span>
                  </td>
                  <td className="font-figure text-right">{s.now}</td>
                  <td className="@max-xl:hidden">
                    <Sparkline values={s.trend} color="var(--foreground)" className="h-5 w-16" />
                  </td>
                  <td className="font-figure text-right @max-xl:hidden">{compact(s.today)}</td>
                  <td className="font-figure text-right @max-xl:hidden">{clock(s.time)}</td>
                  <td>
                    <span className="flex items-center gap-2">
                      <Progress
                        aria-label="Read to the end"
                        value={s.depth[10]}
                        status={s.depth[10] < 30 ? "critical" : "idle"}
                        className="w-14"
                      />
                      <span className="font-figure text-xs">{s.depth[10]}%</span>
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Panel>

        <Panel title="How far people read" className="@4xl:col-span-4">
          <p className="mb-3 text-[15px] leading-5 font-medium text-pretty">{title(open)}</p>
          <AreaChart
            label={`Share of readers left at each part of: ${title(open)}`}
            data={open.depth.map((left, i) => ({ part: i ? `${i * 10}%` : "Start", left }))}
            x="part"
            series={[{ key: "left", label: "Still reading" }]}
            domain={[0, 100]}
            format={v => percent(v)}
            curve="linear"
            height={170}
          />
          <dl className="mt-3 divide-y border-y text-[13px] [&>div]:flex [&>div]:justify-between [&>div]:py-2">
            <div>
              <dt className="text-muted-foreground">Reading time</dt>
              <dd className="font-figure">
                {clock(open.time)} of {clock(open.length)}
              </dd>
            </div>
            <div>
              <dt className="text-muted-foreground">New subscribers</dt>
              <dd className="font-figure">{open.subs}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Front page</dt>
              <dd>
                <Lamp status={onFront ? "good" : "idle"}>
                  {onFront ? "On it now" : "Not on it"}
                </Lamp>
              </dd>
            </div>
          </dl>
          <Button
            size="sm"
            variant="secondary"
            className="mt-4"
            onClick={() =>
              setFront(onFront ? front.filter(f => f !== open.id) : [...front, open.id])
            }
          >
            {onFront ? "Take off the front page" : "Put on the front page"}
          </Button>
        </Panel>

        <Panel
          title="When people read"
          hint="Readers per hour, last seven days"
          className="@4xl:col-span-8"
        >
          <Heatmap
            label="Readers per weekday and hour"
            rows={WEEKDAYS}
            columns={HOURS}
            values={week}
            format={compact}
            rowHeight={24}
          />
        </Panel>
        <Panel title="Where they come from" hint="Today" className="@4xl:col-span-4">
          <BarList
            items={from.sort((a, b) => b.value - a.value)}
            format={compact}
            color="var(--foreground)"
            share
          />
        </Panel>
      </div>
    </DashboardShell>
  );
}
