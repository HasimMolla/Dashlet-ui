import * as React from "react";
import { cn } from "@/lib/utils";
import { icons } from "./icons";
import { scenes } from "./scenes";
import "./art.css";

const drawings = { ...scenes, ...icons };

export type ArtName = keyof typeof drawings;

export interface ArtProps extends React.ComponentProps<"svg"> {
  name: ArtName;
  /** Runs the motion. Without it the drawing moves while a parent with the class `group` is hovered or focused. */
  playing?: boolean;
}

/** An isometric drawing for a trade or a menu entry. Decorative: say the same in words beside it. */
export function Art({ name, playing, className, ...props }: ArtProps) {
  const [x, y, size, drawing] = drawings[name];
  return (
    <svg
      viewBox={`${x} ${y} ${size} ${size}`}
      aria-hidden
      className={cn("art block shrink-0 overflow-visible", playing && "art-play", className)}
      {...props}
    >
      {drawing}
    </svg>
  );
}
