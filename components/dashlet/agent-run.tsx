"use client";

import * as React from "react";
import { PikaIcon } from "@pikaicons/react";
import {
  BulbOnIcon,
  ChevronDownIcon,
  CodeIcon,
  FlagIcon,
  MultipleCrossCancelIcon,
  RefreshIcon,
  UserIcon,
} from "@pikaicons/core-free";
import { cn } from "@/lib/utils";
import { compact, money } from "@/lib/dashlet";
import { Avatar } from "@/components/dashlet/avatar";
import { Badge } from "@/components/dashlet/badge";
import { Button } from "@/components/dashlet/button";
import { Lamp } from "@/components/dashlet/lamp";
import { Loader } from "@/components/dashlet/loader";

export interface RunStep {
  id: string;
  /** A thought, a call to a tool, work handed to someone, or the result. */
  kind: "thought" | "tool" | "handoff" | "result";
  label: string;
  state: "waiting" | "running" | "done" | "failed";
  /** Time it took, or has taken so far. */
  seconds?: number;
  /** Which try this is, when an earlier one failed. */
  attempt?: number;
  /** Name of the tool, as the agent calls it. */
  tool?: string;
  /** What the tool was called with. */
  args?: Record<string, string | number>;
  /** The thought in full, the answer of the tool, the error or the message handed over. */
  detail?: React.ReactNode;
}

export interface AgentRunProps extends React.ComponentProps<"section"> {
  /** What the agent was asked to do. */
  task: string;
  agent: string;
  state: "running" | "done" | "failed" | "stopped";
  /** In the order they happen. Steps that are still to come have the state "waiting". */
  steps: RunStep[];
  /** Seconds since the start. */
  seconds: number;
  tokens: number;
  /** In dollars. */
  cost: number;
  /** Shows a Stop button while the agent works. */
  onStop?: () => void;
  /** Shows a Run again button when the agent is not working. */
  onRunAgain?: () => void;
}

const icons = { thought: BulbOnIcon, tool: CodeIcon, handoff: UserIcon, result: FlagIcon };
const nodes = {
  waiting: "bg-card text-muted-foreground/70 ring-1 ring-inset ring-border",
  running: "bg-[color-mix(in_oklab,var(--primary)_12%,var(--card))] text-primary-text",
  done: "bg-muted text-foreground",
  failed: "bg-[color-mix(in_oklab,var(--critical)_12%,var(--card))] text-critical-text",
};
const words = { waiting: "Waiting", running: "Running", done: "Done", failed: "Failed" };
const ends = { done: "good", failed: "critical", stopped: "idle" } as const;

/** 9.4 s, or 2 min 05 s from one minute up. */
export const duration = (seconds: number) =>
  seconds < 59.95
    ? `${seconds.toFixed(1)} s`
    : `${Math.floor(Math.round(seconds) / 60)} min ${String(Math.round(seconds) % 60).padStart(2, "0")} s`;

function StepLine({ step }: { step: RunStep }) {
  return (
    <>
      <span className={cn("truncate", step.state === "waiting" && "text-muted-foreground")}>
        <span className="sr-only">{words[step.state]}: </span>
        {step.label}
      </span>
      {step.state === "failed" && <Badge tone="critical">Failed</Badge>}
      {step.attempt && <Badge>Try {step.attempt}</Badge>}
      {step.tool && (
        <code className="text-muted-foreground truncate text-[11px] @max-md:hidden">
          {step.tool}
        </code>
      )}
      <span className="font-figure text-muted-foreground ml-auto shrink-0 text-xs">
        {step.seconds !== undefined && duration(step.seconds)}
      </span>
    </>
  );
}

/** One run of an agent, step by step: what it thought, which tools it called, what failed, what came out and what it cost. */
export function AgentRun({
  task,
  agent,
  state,
  steps,
  seconds,
  tokens,
  cost,
  onStop,
  onRunAgain,
  className,
  ...props
}: AgentRunProps) {
  const now = steps.find(s => s.state === "running");
  return (
    <section
      aria-label={task}
      className={cn(
        "bg-tray ring-foreground/6 @container min-w-0 rounded-xl p-1.5 text-[13px] ring-1 ring-inset",
        className,
      )}
      {...props}
    >
      <header className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-2.5 gap-y-2 px-2 pt-1.5 pb-3 @sm:gap-y-0.5">
        <Avatar name={agent} className="@sm:row-span-2" />
        <h3 className="font-medium text-pretty @sm:self-end">{task}</h3>
        <div className="@sm:row-span-2">
          {state === "running"
            ? onStop && (
                <Button size="sm" variant="secondary" onClick={onStop}>
                  Stop
                </Button>
              )
            : onRunAgain && (
                <Button size="sm" variant="secondary" onClick={onRunAgain}>
                  <PikaIcon icon={RefreshIcon} /> Run again
                </Button>
              )}
        </div>
        <div className="text-muted-foreground font-figure col-span-3 flex flex-wrap items-center gap-x-3 text-xs @sm:col-span-1 @sm:col-start-2 @sm:self-start">
          <span className="@max-lg:hidden">{agent}</span>
          {state === "running" ? (
            <span className="text-primary-text flex items-center gap-1.5">
              <Loader className="size-3" /> Running
            </span>
          ) : (
            <Lamp status={ends[state]} className="text-foreground text-xs">
              {state === "stopped" ? "Stopped" : words[state]}
            </Lamp>
          )}
          <span>{duration(seconds)}</span>
          <span>{compact(tokens)} tokens</span>
          <span>{money(cost, cost < 1 ? 3 : 2)}</span>
        </div>
      </header>
      <p className="sr-only" aria-live="polite">
        {now ? now.label : state}
      </p>
      <ol className="bg-card shadow-raised rounded-lg px-3.5 py-2">
        {steps.map(step => (
          <li
            key={step.id}
            className="group/step before:bg-border relative grid grid-cols-[1.375rem_minmax(0,1fr)] gap-x-2.5 before:absolute before:top-4 before:-bottom-4 before:left-[0.65625rem] before:w-px last:before:hidden"
          >
            <span
              className={cn(
                "relative mt-[7px] grid size-5.5 place-items-center rounded-sm transition-colors",
                nodes[step.state],
              )}
            >
              <PikaIcon
                icon={step.state === "failed" ? MultipleCrossCancelIcon : icons[step.kind]}
                size={13}
                aria-hidden
              />
            </span>
            <div className="relative min-w-0">
              {step.state !== "waiting" && (step.args || step.detail) ? (
                <details
                  open={step.state === "failed" || step.kind === "result"}
                  className="group [interpolate-size:allow-keywords] [&::details-content]:h-0 [&::details-content]:overflow-hidden [&::details-content]:transition-[height,content-visibility] [&::details-content]:transition-discrete [&::details-content]:duration-200 open:[&::details-content]:h-auto motion-reduce:[&::details-content]:transition-none"
                >
                  <summary className="hover:bg-muted/70 -mx-2 flex h-9 list-none items-center gap-2 rounded-sm px-2 transition-colors [&::-webkit-details-marker]:hidden">
                    <StepLine step={step} />
                    <PikaIcon
                      icon={ChevronDownIcon}
                      size={14}
                      className="text-muted-foreground shrink-0 transition-transform group-open:rotate-180"
                      aria-hidden
                    />
                  </summary>
                  <div
                    className={cn(
                      "mt-0.5 mb-2.5 space-y-2 rounded-md px-3 py-2.5 text-xs leading-relaxed group-last/step:mb-1.5",
                      step.kind === "result" ? "bg-soft" : "bg-tray",
                    )}
                  >
                    {step.args && (
                      <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 font-mono text-[11px]">
                        {step.tool && (
                          <div className="col-span-2 mb-1 @md:hidden">
                            <dt className="sr-only">Tool</dt>
                            <dd>{step.tool}</dd>
                          </div>
                        )}
                        {Object.entries(step.args).map(([key, value]) => (
                          <React.Fragment key={key}>
                            <dt className="text-muted-foreground">{key}</dt>
                            <dd className="truncate">{value}</dd>
                          </React.Fragment>
                        ))}
                      </dl>
                    )}
                    {step.detail && <div className="text-pretty">{step.detail}</div>}
                  </div>
                </details>
              ) : (
                <div className="flex h-9 items-center gap-2 pr-[22px]">
                  <StepLine step={step} />
                </div>
              )}
              {step.state === "running" && (
                <span className="bg-border absolute inset-x-0 bottom-0 h-px" aria-hidden>
                  <span className="animate-sweep bg-primary absolute inset-0 [mask-image:linear-gradient(90deg,transparent_30%,#000_50%,transparent_70%)] [mask-size:200%_100%] motion-reduce:animate-none" />
                </span>
              )}
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
