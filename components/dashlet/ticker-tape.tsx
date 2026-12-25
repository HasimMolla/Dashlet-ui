"use client";

import * as React from "react";
import { PikaIcon } from "@pikaicons/react";
import { PauseCircleIcon, PlayCircleIcon } from "@pikaicons/core-free";
import { cn } from "@/lib/utils";

export interface TickerTapeProps extends React.ComponentProps<"div"> {
  /** Names the tape for screen readers. */
  label: string;
  /** Short messages. What follows ↑ or ↓ is coloured as good or bad news. */
  items: string[];
}

/** One line of short messages that passes by: prices, rates, the state of each site. It stops while the pointer is on it. */
export function TickerTape({ label, items, className, ...props }: TickerTapeProps) {
  const [paused, setPaused] = React.useState(false);
  const run = (
    <div className="flex shrink-0">
      {items.map(text => (
        <span key={text} className="border-r px-5 whitespace-nowrap">
          {text.split(/([↑↓]\S*)/).map((part, i) =>
            i % 2 ? (
              <span key={i} className={part[0] === "↑" ? "text-good-text" : "text-critical-text"}>
                {part}
              </span>
            ) : (
              part
            ),
          )}
        </span>
      ))}
    </div>
  );
  return (
    <div className={cn("bg-tray flex h-9 items-center rounded-md", className)} {...props}>
      <ul className="sr-only" aria-label={label}>
        {items.map(text => (
          <li key={text}>{text}</li>
        ))}
      </ul>
      <div
        className="font-figure min-w-0 flex-1 overflow-hidden [mask-image:linear-gradient(90deg,transparent,#000_24px,#000_calc(100%-24px),transparent)] text-[13px] leading-4"
        aria-hidden
      >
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
        className="text-muted-foreground hover:text-foreground grid size-9 shrink-0 place-items-center motion-reduce:hidden"
      >
        <PikaIcon icon={paused ? PlayCircleIcon : PauseCircleIcon} size={15} aria-hidden />
      </button>
    </div>
  );
}
