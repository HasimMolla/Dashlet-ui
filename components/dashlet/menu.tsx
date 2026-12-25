"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { Popover, type PopoverProps } from "@/components/dashlet/popover";

export interface MenuProps extends Omit<PopoverProps, "children" | "onSelect"> {
  /** Text above the actions, for example who is signed in. */
  header?: React.ReactNode;
  items: (
    | {
        label: string;
        icon?: React.ReactNode;
        /** Quiet text at the right, such as a shortcut. */
        hint?: string;
        onSelect?: () => void;
        href?: string;
        danger?: boolean;
        disabled?: boolean;
      }
    | "divider"
  )[];
}

/** React swallows its own autoFocus prop. The browser needs the attribute to focus this item on opening. */
const focusOnOpen = (el: HTMLElement | null) => el?.setAttribute("autofocus", "");

/** Actions behind a button. Up and Down move between them. */
export function Menu({ items, header, ...props }: MenuProps) {
  const first = items.findIndex(item => item !== "divider" && !item.disabled);
  const move = (e: React.KeyboardEvent) => {
    const by = { ArrowDown: 1, ArrowUp: -1 }[e.key];
    if (!by) return;
    e.preventDefault();
    const all = [
      ...e.currentTarget.querySelectorAll<HTMLElement>("[role=menuitem]:not(:disabled)"),
    ];
    all[
      (all.indexOf(document.activeElement as HTMLElement) + by + all.length) % all.length
    ]?.focus();
  };
  return (
    <Popover {...props} aria-haspopup="menu">
      {close => (
        <div role="menu" onKeyDown={move}>
          {header && <div className="mb-1.5 border-b px-2 pt-1 pb-2">{header}</div>}
          {items.map((item, i) => {
            if (item === "divider") return <hr key={i} className="my-1.5" />;
            const look = cn(
              "flex w-full items-center gap-2.5 rounded-sm px-2 py-1.5 text-left hover:bg-accent focus-visible:bg-accent -outline-offset-2 disabled:pointer-events-none disabled:opacity-50 [&_svg]:size-4 [&_svg]:text-muted-foreground",
              item.danger && "text-critical-text [&_svg]:text-critical-text",
            );
            const body = (
              <>
                {item.icon}
                {item.label}
                {item.hint && (
                  <span className="text-muted-foreground ml-auto pl-6 text-xs">{item.hint}</span>
                )}
              </>
            );
            return item.href ? (
              <a
                key={i}
                ref={i === first ? focusOnOpen : undefined}
                role="menuitem"
                href={item.href}
                className={look}
              >
                {body}
              </a>
            ) : (
              <button
                key={i}
                ref={i === first ? focusOnOpen : undefined}
                type="button"
                role="menuitem"
                disabled={item.disabled}
                className={look}
                onClick={() => {
                  close();
                  item.onSelect?.();
                }}
              >
                {body}
              </button>
            );
          })}
        </div>
      )}
    </Popover>
  );
}
