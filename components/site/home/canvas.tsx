"use client";

import * as React from "react";
import Link from "next/link";
import { PikaIcon } from "@pikaicons/react";
import { PauseCircleIcon, PlayCircleIcon } from "@pikaicons/core-free";
import { titleOf, type ComponentName } from "@/config/catalog";
import { Picked } from "@/components/site/frame";
import { liveCards, type LiveName } from "@/components/site/home/live-cards";
import { setPaused, usePaused } from "@/components/site/home/motion";
import { Demo } from "@/components/site/live";
import { StyleDock } from "@/components/site/style";

/* Columns of live parts, wider than the window on purpose. While the page scrolls,
   each column moves from one offset to the other, in rem. */
const columns: [width: number, from: number, to: number, parts: ComponentName[]][] = [
  [330, 3, -14, ["activity-feed", "donut-chart", "goal-card", "bar-chart"]],
  [380, -10, 2, ["bar-list", "approval-card", "quota-card", "leaderboard"]],
  [640, 2, -8, ["metric-rail", "data-table", "agent-run"]],
  [380, -12, 1, ["leaderboard", "incident-card", "bar-chart", "bar-list"]],
  [330, 4, -13, ["live-chart", "goal-card", "activity-feed", "donut-chart"]],
];

/** A part that shows its name and its frame when you point at it, like in a design tool. */
const Spot = ({ name }: { name: ComponentName }) => {
  const Live = name in liveCards && liveCards[name as LiveName];
  return (
    <div className="group/spot relative flex justify-center [&>:first-child]:w-full [&>:first-child]:max-w-none">
      {Live ? <Live /> : <Demo name={name} />}
      <span className="pointer-events-none absolute -inset-1.5 opacity-0 transition-opacity duration-150 group-focus-within/spot:opacity-100 group-hover/spot:opacity-100">
        <Picked
          className="block size-full"
          label={
            <Link
              href={`/docs/${name}`}
              tabIndex={-1}
              className="pointer-events-auto hover:underline"
            >
              {titleOf(name)}
            </Link>
          }
        />
      </span>
    </div>
  );
};

function Pause() {
  const paused = usePaused();
  return (
    <button
      type="button"
      aria-pressed={paused}
      onClick={() => setPaused(!paused)}
      title={paused ? "Let the page move" : "Stop everything that moves"}
      className="bg-card/95 text-muted-foreground hover:text-foreground shadow-float grid size-11 shrink-0 place-items-center rounded-full backdrop-blur-md motion-reduce:hidden sm:size-13"
    >
      <PikaIcon icon={paused ? PlayCircleIcon : PauseCircleIcon} size={18} />
      <span className="sr-only">Stop everything that moves</span>
    </button>
  );
}

export function Canvas() {
  return (
    <section
      aria-label="Parts of the library, all working"
      className="bg-tray relative border-y [view-timeline-name:--drift]"
    >
      <div className="pixels relative overflow-hidden [--fade:var(--tray)]">
        <div className="flex h-[52rem] justify-center gap-5 pt-10 sm:h-[60rem]">
          {columns.map(([width, from, to, parts], i) => (
            <div
              key={i}
              className="drift flex shrink-0 flex-col gap-5"
              style={{ width, "--from": `${from}rem`, "--to": `${to}rem` } as React.CSSProperties}
            >
              {parts.map(p => (
                <Spot key={p} name={p} />
              ))}
            </div>
          ))}
        </div>
        <div className="from-tray pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-linear-to-t to-transparent" />
      </div>
      <div className="pointer-events-none absolute inset-0 flex items-end justify-center">
        <div className="pointer-events-auto sticky bottom-6 mb-8 flex max-w-full gap-2 px-2 max-sm:flex-col-reverse max-sm:items-end">
          <StyleDock />
          <Pause />
        </div>
      </div>
    </section>
  );
}
