"use client";

import * as React from "react";
import { PikaIcon } from "@pikaicons/react";
import { RefreshIcon } from "@pikaicons/core-free";
import { cn } from "@/lib/utils";

export interface FlipCardProps extends React.ComponentProps<"div"> {
  front: React.ReactNode;
  back: React.ReactNode;
  /** What the card is about, for the button that turns it. */
  label: string;
  /** Also turn while the pointer rests on it. */
  hover?: boolean;
}

/** Two sides of one thing: the picture and the facts, or the question and the answer. */
export function FlipCard({ front, back, label, hover, className, ...props }: FlipCardProps) {
  const [over, setOver] = React.useState(false);
  const face =
    "absolute inset-0 overflow-hidden rounded-xl bg-card shadow-raised backface-hidden *:first:size-full";
  const turn = (on: boolean) => (e: React.PointerEvent) =>
    hover && e.pointerType === "mouse" && setOver(on);
  return (
    <div
      className={cn("relative h-72 w-60 perspective-[900px]", className)}
      onPointerEnter={turn(true)}
      onPointerLeave={turn(false)}
      {...props}
    >
      <div
        className={cn(
          "relative size-full transition-transform duration-500 transform-3d motion-reduce:transition-none",
          over && "rotate-y-180",
        )}
      >
        <div className={face} inert={over}>
          <div className="[&>img]:size-full [&>img]:object-cover">{front}</div>
        </div>
        <div className={cn(face, "rotate-y-180")} inert={!over}>
          <div className="p-4 text-[13px]">{back}</div>
        </div>
      </div>
      <button
        type="button"
        aria-pressed={over}
        aria-label={`Turn over: ${label}`}
        onClick={() => setOver(!over)}
        className="bg-card text-foreground hover:bg-accent shadow-raised absolute right-3 bottom-3 z-10 grid size-9 place-items-center rounded-full transition-[scale] active:scale-95"
      >
        <PikaIcon
          icon={RefreshIcon}
          className={cn(
            "size-4 transition-transform duration-500 motion-reduce:transition-none",
            over && "rotate-180",
          )}
        />
      </button>
    </div>
  );
}
