"use client";

import { PikaIcon } from "@pikaicons/react";
import { PauseCircleIcon, PlayCircleIcon } from "@pikaicons/core-free";
import { cn } from "@/lib/utils";
import { money, number, sum } from "@/lib/dashlet";
import { Avatar } from "@/components/dashlet/avatar";
import { Button } from "@/components/dashlet/button";
import { Lamp } from "@/components/dashlet/lamp";
import { Panel, type PanelProps } from "@/components/dashlet/panel";
import { Sparkline } from "@/components/dashlet/sparkline";

export interface Agent {
  id: string;
  name: string;
  /** What it was hired for. */
  job: string;
  /** "waiting" means that it needs a person before it can go on. */
  state: "working" | "waiting" | "idle" | "paused" | "failed";
  /** What it is doing, what it waits for, or why it stopped. */
  now: string;
  /** Tasks finished today. */
  done: number;
  /** Dollars spent today. */
  cost: number;
  /** Tasks finished in each hour of the day so far. */
  hours: number[];
}

export interface AgentRosterProps extends Omit<PanelProps, "children" | "flush" | "onPause"> {
  agents: Agent[];
  onPause: (id: string) => void;
  /** Also called to start a failed agent again. */
  onResume: (id: string) => void;
  /** Shows a Review button for agents that wait for a person. */
  onReview?: (id: string) => void;
}

const states = {
  working: { status: "good", word: "Working" },
  waiting: { status: "warn", word: "Needs you" },
  idle: { status: "idle", word: "Idle" },
  paused: { status: "idle", word: "Paused" },
  failed: { status: "critical", word: "Failed" },
} as const;

/** Every agent at work: what each is doing right now, what it got done and spent today, and a switch to pause it. */
export function AgentRoster({
  agents,
  onPause,
  onResume,
  onReview,
  title = "Agents",
  ...props
}: AgentRosterProps) {
  const cell = "@3xl:px-3 @3xl:py-2.5 @3xl:first:pl-4 @3xl:last:pr-3";
  const figure = cn(cell, "font-figure self-end text-right whitespace-nowrap");
  return (
    <Panel title={title} flush {...props}>
      <div className="@container text-[13px]">
        {/* The roles stay when the rows are laid out as cards. */}
        <table role="table" className="block w-full text-left @3xl:table">
          <caption className="sr-only">{title}</caption>
          <thead role="rowgroup" className="hidden border-b text-xs @3xl:table-header-group">
            <tr role="row" className="text-muted-foreground *:h-9 *:px-3 *:font-medium">
              <th role="columnheader" scope="col" className="first:pl-4">
                Agent
              </th>
              <th role="columnheader" scope="col">
                Now
              </th>
              <th role="columnheader" scope="col">
                By hour
              </th>
              <th role="columnheader" scope="col" className="text-right">
                Done
              </th>
              <th role="columnheader" scope="col" className="text-right">
                Cost
              </th>
              <th role="columnheader" scope="col">
                <span className="sr-only">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody
            role="rowgroup"
            className="bg-border grid gap-px border-t @md:grid-cols-2 @3xl:table-row-group @3xl:divide-y @3xl:border-t-0"
          >
            {agents.map(a => {
              const { status, word } = states[a.state];
              const resting = a.state === "paused" || a.state === "failed";
              return (
                <tr
                  key={a.id}
                  role="row"
                  className="bg-card relative grid grid-cols-[minmax(0,1fr)_auto_auto] items-center gap-x-4 gap-y-3 p-4 @md:last:odd:col-span-2 @3xl:table-row"
                >
                  <th
                    role="rowheader"
                    scope="row"
                    className={cn(
                      cell,
                      "col-span-3 min-w-0 font-normal",
                      a.state === "waiting" ? "pr-24" : "pr-8",
                    )}
                  >
                    <span className="flex items-center gap-2.5">
                      <Avatar
                        name={a.name}
                        className={cn("transition-opacity", resting && "opacity-50")}
                      />
                      <span className="min-w-0">
                        <span className="block truncate font-medium">{a.name}</span>
                        <span className="text-muted-foreground block truncate text-xs">
                          {a.job}
                        </span>
                      </span>
                    </span>
                  </th>
                  <td role="cell" className={cn(cell, "col-span-3 @3xl:w-2/5 @3xl:max-w-0")}>
                    <Lamp status={status} live={a.state === "working"} className="font-medium">
                      {word}
                    </Lamp>
                    <span className="text-muted-foreground block truncate text-xs" title={a.now}>
                      {a.now}
                    </span>
                  </td>
                  <td role="cell" className={cn(cell, "min-w-0")}>
                    <Sparkline
                      values={a.hours}
                      type="bars"
                      color={resting ? "var(--muted-foreground)" : undefined}
                      className="h-6 w-full max-w-28 @3xl:w-24"
                    />
                  </td>
                  <td role="cell" className={figure}>
                    {number(a.done)}
                    <span className="text-muted-foreground @3xl:hidden"> done</span>
                  </td>
                  <td role="cell" className={figure}>
                    {money(a.cost, 2)}
                  </td>
                  <td role="cell" className={cn(cell, "absolute top-4.5 right-3 @3xl:static")}>
                    <span className="flex items-center justify-end gap-1">
                      {a.state === "waiting" && onReview && (
                        <Button size="sm" variant="soft" onClick={() => onReview(a.id)}>
                          Review
                        </Button>
                      )}
                      <Button
                        size="icon-sm"
                        variant="ghost"
                        aria-label={`${resting ? "Resume" : "Pause"} ${a.name}`}
                        title={resting ? "Resume" : "Pause"}
                        onClick={() => (resting ? onResume : onPause)(a.id)}
                        className="text-muted-foreground hover:text-foreground [&_svg]:size-4"
                      >
                        <PikaIcon icon={resting ? PlayCircleIcon : PauseCircleIcon} aria-hidden />
                      </Button>
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
          <tfoot role="rowgroup" className="block border-t @3xl:table-footer-group">
            <tr
              role="row"
              className="text-muted-foreground flex gap-4 px-4 py-2.5 text-xs @3xl:table-row"
            >
              <th
                role="rowheader"
                scope="row"
                colSpan={3}
                className={cn(cell, "mr-auto font-normal")}
              >
                All {agents.length} agents
              </th>
              <td role="cell" className={cn(figure, "text-foreground font-medium")}>
                {number(sum(agents.map(a => a.done)))}
                <span className="text-muted-foreground font-normal @3xl:hidden"> done</span>
              </td>
              <td role="cell" className={cn(figure, "text-foreground font-medium")}>
                {money(sum(agents.map(a => a.cost)), 2)}
              </td>
              <td role="cell" className="hidden @3xl:table-cell" />
            </tr>
          </tfoot>
        </table>
      </div>
    </Panel>
  );
}
