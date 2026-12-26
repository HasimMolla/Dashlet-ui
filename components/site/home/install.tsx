"use client";

import Link from "next/link";
import { PikaIcon } from "@pikaicons/react";
import { ArrowRightIcon, FileIcon } from "@pikaicons/core-free";
import { titleOf, type ComponentName } from "@/config/catalog";
import { buttonStyles } from "@/components/dashlet/button";
import { Command } from "@/components/site/command";
import { Picked } from "@/components/site/frame";
import { useCycle } from "@/components/site/home/motion";
import { DemoTile } from "@/components/site/live";
import { cn } from "@/lib/utils";

export interface Pick {
  name: ComponentName;
  about: string;
  /** Address of the registry item. */
  at: string;
  files: { path: string; lines: number }[];
}

/** Point at a part, and the command that installs it writes itself. */
export function Install({ picks }: { picks: Pick[] }) {
  const { ref, at, pick: setAt } = useCycle(picks.length, 3400);
  const pick = picks[at];
  return (
    <div
      ref={ref}
      className="grid grid-cols-1 gap-x-12 gap-y-10 px-4 pb-20 sm:px-10 sm:pb-28 lg:grid-cols-[minmax(0,21rem)_minmax(0,1fr)]"
    >
      <div>
        <div className="lg:sticky lg:top-24">
          <p className="font-display text-xl font-medium tracking-tight">{titleOf(pick.name)}</p>
          <p className="text-muted-foreground mt-1.5 min-h-[4.5em] text-sm leading-relaxed text-pretty">
            {pick.about}
          </p>
          <Command add={pick.at} write className="mt-4" />
          <p className="mt-7 text-[13px] font-medium">What lands in your project</p>
          <ul className="text-muted-foreground mt-2.5 mb-6 space-y-1.5 text-[13px] lg:h-54 lg:overflow-hidden">
            {pick.files.map(f => (
              <li key={f.path} className="flex items-center gap-2">
                <PikaIcon icon={FileIcon} size={14} className="shrink-0" />
                <span className="truncate font-mono text-xs">{f.path}</span>
                <span className="ml-auto shrink-0 text-xs tabular-nums">{f.lines} lines</span>
              </li>
            ))}
          </ul>
          <Link href={`/docs/${pick.name}`} className={buttonStyles({ variant: "secondary" })}>
            Open its page <PikaIcon icon={ArrowRightIcon} />
          </Link>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3 sm:gap-4">
        {picks.map((p, i) => (
          <div
            key={p.name}
            onPointerEnter={e => e.pointerType === "mouse" && setAt(i)}
            className="come relative min-w-0"
          >
            <div className={cn("bg-tray rounded-xl transition-colors", i === at && "bg-soft")}>
              <DemoTile name={p.name} min={0.2} className="h-40 rounded-xl sm:h-64" />
              {i === at && (
                <Picked
                  className="pointer-events-none absolute -inset-1 bottom-10 block"
                  aria-hidden
                />
              )}
            </div>
            <button
              type="button"
              aria-pressed={i === at}
              onClick={() => setAt(i)}
              className="h-11 w-full px-1 text-left text-[13px] font-medium after:absolute after:inset-0 after:cursor-pointer"
            >
              {titleOf(p.name)}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
