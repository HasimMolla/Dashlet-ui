"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { Button, type ButtonProps } from "@/components/dashlet/button";

export interface PopoverProps extends Omit<ButtonProps, "children" | "content"> {
  /** What the button shows. */
  button: React.ReactNode;
  /** Edge of the button to line up with. */
  align?: "start" | "end";
  /** Classes for the panel that opens. */
  panelClassName?: string;
  /** Panel content. Pass a function to receive a close handler. */
  children: React.ReactNode | ((close: () => void) => React.ReactNode);
}

/** A button with a floating panel. The browser handles Escape, outside clicks and stacking. */
export function Popover({
  button,
  align = "start",
  panelClassName,
  children,
  variant = "secondary",
  size = "sm",
  style,
  ...props
}: PopoverProps) {
  const id = React.useId();
  const anchor = `--${id.replace(/[^\w-]/g, "")}`;
  const close = () => document.getElementById(id)?.hidePopover();
  return (
    <>
      <Button
        popoverTarget={id}
        variant={variant}
        size={size}
        style={{ ...style, anchorName: anchor } as React.CSSProperties}
        {...props}
      >
        {button}
      </Button>
      <div
        id={id}
        popover="auto"
        style={
          {
            positionAnchor: anchor,
            positionArea: align === "end" ? "bottom span-left" : "bottom span-right",
            positionTryFallbacks: "flip-block, flip-inline",
          } as React.CSSProperties
        }
        className={cn(
          "bg-popover text-popover-foreground shadow-float max-h-[80vh] min-w-44 overflow-auto rounded-lg p-1.5 text-[13px] transition-[opacity,translate] duration-150 supports-[position-area:bottom]:inset-auto supports-[position-area:bottom]:my-1.5 [&:popover-open]:opacity-100 starting:[&:popover-open]:-translate-y-1 starting:[&:popover-open]:opacity-0",
          // A solid navigation turns its text white. The panel is a plain card again.
          "in-data-[nav=solid]:[--border:color-mix(in_oklab,CanvasText_12%,transparent)] in-data-[nav=solid]:[--foreground:CanvasText] in-data-[nav=solid]:[--muted-foreground:color-mix(in_oklab,CanvasText_64%,transparent)]",
          panelClassName,
        )}
      >
        {typeof children === "function" ? children(close) : children}
      </div>
    </>
  );
}
