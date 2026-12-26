"use client";

import * as React from "react";
import { PikaIcon } from "@pikaicons/react";
import {
  AlarmIcon,
  CalendarIcon,
  ChatIcon,
  ClipboardCheckIcon,
  FlagIcon,
  FolderIcon,
} from "@pikaicons/core-free";
import { PEOPLE, WEEKDAYS } from "@/lib/demo";
import { percent, sum } from "@/lib/dashlet";
import { ActivityFeed } from "@/components/dashlet/activity-feed";
import { Agenda } from "@/components/dashlet/agenda";
import { AvatarGroup } from "@/components/dashlet/avatar";
import { Badge } from "@/components/dashlet/badge";
import { Board, type BoardCard } from "@/components/dashlet/board";
import { Button } from "@/components/dashlet/button";
import { Checkbox } from "@/components/dashlet/checkbox";
import { DashboardShell } from "@/components/dashlet/dashboard-shell";
import { Heatmap } from "@/components/dashlet/heatmap";
import { LineChart } from "@/components/dashlet/line-chart";
import { Panel } from "@/components/dashlet/panel";
import { SegmentBar } from "@/components/dashlet/segment-bar";
import { Tabs } from "@/components/dashlet/tabs";
import { TimelineChart } from "@/components/dashlet/timeline-chart";
import { useWorkspacePages } from "@/components/dashlet/workspace-pages";

const columns = [
  { id: "next", label: "Next", color: "var(--muted-foreground)" },
  { id: "doing", label: "Doing", color: "var(--chart-1)" },
  { id: "check", label: "Checking", color: "var(--chart-5)" },
  { id: "done", label: "Done", color: "var(--good)" },
];
const start: BoardCard[] = [
  ["next", "Write the launch email", "Copy", 3],
  ["next", "Price page for teams", "Web", 5],
  ["next", "Record the demo", "Video", 2],
  ["doing", "New checkout", "Web", 8],
  ["doing", "Shoot winter photos", "Photo", 5],
  ["check", "Translate help pages", "Copy", 5],
  ["done", "Pick a courier", "Shipping", 3],
  ["done", "Box design", "Print", 8],
  ["done", "Tax setup", "Money", 2],
].map(([column, title, tag, points], i) => ({
  id: String(i),
  column: column as string,
  title: title as string,
  value: points as number,
  owner: PEOPLE[(i * 5 + 1) % 6],
  extra: <Badge>{tag}</Badge>,
}));

const all = 96;
const left = [96, 94, 88, 85, 85, 84, 76, 70, 63, 61, 60, 59, 52, 44, 37, 31, 30, 24];
const burn = Array.from({ length: 21 }, (_, i) => ({
  day: String(i + 8),
  left: left[i],
  ideal: Math.round(all - (all / 20) * i),
}));

const people = PEOPLE.slice(0, 6);
const load = people.map((_, p) =>
  Array.from({ length: 5 }, (_, d) => (p === 4 && d > 2 ? 0 : 3 + ((p * 5 + d * 3) % 7))),
);

export default function Projects() {
  const pages = useWorkspacePages({
    name: "Lucia Vega",
    email: "lucia@hopscotch.example",
    company: "Hopscotch",
  });
  const [cards, setCards] = React.useState(start);
  const [todo, setTodo] = React.useState([
    ["Send photos to the printer", true],
    ["Answer Raj about the price page", false],
    ["Book the venue", false],
    ["Check the French copy", false],
  ] as [string, boolean][]);
  const points = (id: string) => sum(cards.filter(c => c.column === id).map(c => c.value ?? 0));
  return (
    <DashboardShell
      brand={
        <>
          <span className="bg-primary text-primary-foreground grid size-6 shrink-0 place-items-center rounded-sm">
            <PikaIcon icon={FlagIcon} size={14} aria-hidden />
          </span>
          Hopscotch
        </>
      }
      nav={pages.nav({}, [
        {
          items: [
            { label: "Winter launch", icon: <PikaIcon icon={FolderIcon} />, active: true },
            { label: "My tasks", icon: <PikaIcon icon={ClipboardCheckIcon} />, badge: 3 },
            { label: "Calendar", icon: <PikaIcon icon={CalendarIcon} /> },
            { label: "Messages", icon: <PikaIcon icon={ChatIcon} /> },
          ],
        },
        {
          label: "Team",
          items: [
            { label: "Goals", icon: <PikaIcon icon={FlagIcon} /> },
            { label: "Hours", icon: <PikaIcon icon={AlarmIcon} /> },
          ],
        },
      ])}
      {...pages.frame}
      title="Winter launch"
      description="Goes live on 28 December, 3 days left"
      actions={
        <>
          <AvatarGroup names={people} limit={6} />
          <Button size="sm">Add task</Button>
        </>
      }
    >
      <div className="grid gap-2.5 @2xl:grid-cols-2 @5xl:grid-cols-12">
        <Panel className="@2xl:col-span-2 @5xl:col-span-8" title="Plan" hint="8 to 28 December">
          <TimelineChart
            label="Project plan"
            domain={[8, 31]}
            now={25.6}
            marks={[8, 12, 16, 20, 24, 28].map(at => ({ at, label: `${at} Dec` }))}
            format={v => `${Math.floor(v)} Dec`}
            rows={[
              {
                label: "Shop",
                items: [
                  { label: "New checkout", start: 9, end: 26, done: 0.8 },
                  { label: "Go live", start: 28, end: 31, color: "var(--critical)" },
                ],
              },
              {
                label: "Words",
                items: [
                  { label: "Help pages", start: 10, end: 20, done: 1, color: "var(--chart-2)" },
                  { label: "Launch email", start: 23, end: 27, done: 0.3, color: "var(--chart-2)" },
                ],
              },
              {
                label: "Pictures",
                items: [
                  {
                    label: "Winter photos",
                    start: 13,
                    end: 24,
                    done: 0.9,
                    color: "var(--chart-3)",
                  },
                ],
              },
              {
                label: "Shipping",
                items: [
                  { label: "Courier", start: 8, end: 14, done: 1, color: "var(--chart-5)" },
                  { label: "Boxes", start: 15, end: 22, done: 1, color: "var(--chart-5)" },
                ],
              },
            ]}
          />
        </Panel>
        <Panel
          className="@2xl:col-span-2 @5xl:col-span-4"
          title="Points left"
          hint={`${left[left.length - 1]} of ${all}`}
        >
          <LineChart
            label="Points left"
            data={burn}
            x="day"
            curve="linear"
            focus="left"
            series={[
              { key: "left", label: "Left" },
              { key: "ideal", label: "On schedule" },
            ]}
            height={150}
          />
        </Panel>

        <Panel
          className="@2xl:col-span-2 @5xl:col-span-12"
          title="Tasks"
          hint="Drag to move"
          footer={
            <SegmentBar
              thin
              ordered
              className="w-full py-2"
              label="Points by column"
              data={columns.map(c => ({ label: c.label, value: points(c.id), color: c.color }))}
            />
          }
        >
          <Board
            columns={columns}
            cards={cards}
            format={v => `${v} pt`}
            onMove={(id, column) =>
              setCards(list => list.map(c => (c.id === id ? { ...c, column } : c)))
            }
          />
        </Panel>

        <Panel className="@2xl:col-span-2 @5xl:col-span-5" title="Hours booked" hint="This week">
          <Heatmap
            label="Hours booked per person"
            print
            rows={people}
            columns={WEEKDAYS.slice(0, 5)}
            values={load}
            rowHeight={28}
            format={v => `${v} h`}
          />
        </Panel>
        <Panel className="@5xl:col-span-3" title="Today">
          <Agenda
            from={9}
            to={13}
            now={10.4}
            hourHeight={48}
            events={[
              { label: "Stand-up", start: 9, end: 9.5 },
              {
                label: "Photo review",
                start: 10,
                end: 11,
                note: "With Ken",
                color: "var(--chart-3)",
              },
              {
                label: "Launch rehearsal",
                start: 11.5,
                end: 13,
                note: "Everyone",
                color: "var(--chart-2)",
              },
            ]}
          />
        </Panel>
        <Panel className="@5xl:col-span-4">
          <Tabs
            label="Mine and team"
            tabs={[
              {
                id: "mine",
                label: "My list",
                count: todo.filter(t => !t[1]).length,
                content: (
                  <div className="space-y-1">
                    {todo.map(([label, done], i) => (
                      <Checkbox
                        key={label}
                        label={
                          <span className={done ? "text-muted-foreground line-through" : undefined}>
                            {label}
                          </span>
                        }
                        checked={done}
                        onChange={() => setTodo(todo.map((t, j) => (j === i ? [t[0], !t[1]] : t)))}
                        className="hover:bg-muted flex rounded-sm px-1.5 py-2"
                      />
                    ))}
                    <p className="text-muted-foreground px-1.5 pt-2 text-xs">
                      {percent((todo.filter(t => t[1]).length / todo.length) * 100)} finished
                    </p>
                  </div>
                ),
              },
              {
                id: "team",
                label: "Team",
                content: (
                  <ActivityFeed
                    items={[
                      {
                        time: "10:12",
                        title: (
                          <>
                            <b>Ken Ito</b> added 14 photos
                          </>
                        ),
                        status: "good",
                      },
                      {
                        time: "09:40",
                        title: (
                          <>
                            <b>Asha Rao</b> moved Box design to Done
                          </>
                        ),
                        status: "good",
                      },
                      {
                        time: "09:05",
                        title: "Checkout test failed on phones",
                        status: "critical",
                        note: "Omar is looking",
                      },
                    ]}
                  />
                ),
              },
            ]}
          />
        </Panel>
      </div>
    </DashboardShell>
  );
}
