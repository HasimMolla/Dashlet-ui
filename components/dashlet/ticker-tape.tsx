"use client";

import * as React from "react";
import { PikaIcon } from "@pikaicons/react";
import { PauseCircleIcon, PlayCircleIcon } from "@pikaicons/core-free";
import { cn } from "@/lib/utils";
import { DotText } from "@/components/dashlet/readout";

export interface TickerTapeProps extends React.ComponentProps<"div"> {
  /** Names the tape for screen readers. */
  label: string;
  /** Short messages. ↑ and ↓ are available as glyphs. */
  items: string[];
}

/** A scrolling dot-matrix strip for prices, scores or departures. */
export function TickerTape({ label, items, className, ...props }: TickerTapeProps) {
  const [paused, setPaused] = React.useState(false);
  const run = (
    <div className="flex shrink-0 gap-9 pr-9">
      {items.map(t => (
        <DotText key={t} text={t} className="h-4 w-auto" />
      ))}
    </div>
  );
  return (
    <div
      className={cn(
        "bg-tray flex items-center rounded-md",
        className,
      )}
      {...props}
    >
      <ul className="sr-only" aria-label={label}>
        {items.map(t => (
          <li key={t}>{t}</li>
        ))}
      </ul>
      <div className="min-w-0 flex-1 overflow-hidden py-2.5" aria-hidden>
        <div
          className={cn(
            "animate-ticker flex w-max hover:[animation-play-state:paused] motion-reduce:animate-none",
            paused && "[animation-play-state:paused]",
          )}
        >
          {run}
          {run}
        </div>
      </div>
      <button
        type="button"
        onClick={() => setPaused(!paused)}
        aria-label={paused ? "Resume scrolling" : "Pause scrolling"}
        className="text-foreground grid size-9 shrink-0 place-items-center opacity-70 hover:opacity-100 motion-reduce:hidden"
      >
        {paused ? <PikaIcon icon={PlayCircleIcon} className="size-3.5" /> : <PikaIcon icon={PauseCircleIcon} className="size-3.5" />}
      </button>
    </div>
  );
}
