import * as React from "react";
import { cn } from "@/lib/utils";

export interface TooltipProps extends React.ComponentProps<"span"> {
  /** Short text. Put anything important on the page itself. */
  text: React.ReactNode;
  side?: "top" | "bottom" | "right";
}

const sides = {
  top: "bottom-full left-1/2 mb-1.5 -translate-x-1/2",
  bottom: "top-full left-1/2 mt-1.5 -translate-x-1/2",
  right: "top-1/2 left-full ml-1.5 -translate-y-1/2",
};

/** A label on hover and on keyboard focus. No JavaScript. */
export function Tooltip({ text, side = "top", className, children, ...props }: TooltipProps) {
  const id = React.useId();
  return (
    <span
      className={cn("group/tip relative inline-flex", className)}
      aria-describedby={id}
      {...props}
    >
      {children}
      <span
        role="tooltip"
        id={id}
        className={cn(
          "bg-foreground text-background pointer-events-none absolute z-50 w-max max-w-56 rounded-sm px-2 py-1 text-xs font-medium opacity-0 shadow-md transition-opacity delay-100 group-focus-within/tip:opacity-100 group-hover/tip:opacity-100",
          sides[side],
        )}
      >
        {text}
      </span>
    </span>
  );
}
