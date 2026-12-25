"use client";

import * as React from "react";
import { PikaIcon } from "@pikaicons/react";
import { MultipleCrossCancelIcon } from "@pikaicons/core-free";
import { cn } from "@/lib/utils";
import { Button } from "@/components/dashlet/button";
import { Lamp } from "@/components/dashlet/lamp";

export interface ToastOptions {
  /** A second line with the detail. */
  description?: string;
  tone?: "good" | "warn" | "critical";
  /** One thing to do about it, such as Undo. The toast closes afterwards. */
  action?: { label: string; onClick: () => void };
  /** Milliseconds on screen. By default 6 seconds, 10 with an action, and no end for critical ones. */
  duration?: number;
}
interface Entry extends ToastOptions {
  id: number;
  title: string;
}

/* One list for the whole page, so toast() works from anywhere, also outside React. */
const none: Entry[] = [];
let list = none;
let count = 0;
const listeners = new Set<() => void>();
const change = (next: Entry[]) => {
  list = next;
  listeners.forEach(tell => tell());
};
const subscribe = (tell: () => void) => {
  listeners.add(tell);
  return () => listeners.delete(tell);
};
const remove = (id: number) => change(list.filter(t => t.id !== id));

/** Shows a short message in the corner. Call the function it returns to take it away again. */
export function toast(title: string, options?: ToastOptions) {
  const id = ++count;
  change([...list, { ...options, id, title }]);
  return () => remove(id);
}

function Message({ entry, paused, onGone }: { entry: Entry; paused: boolean; onGone: () => void }) {
  const { title, description, tone, action } = entry;
  const { duration = tone === "critical" ? Infinity : action ? 10_000 : 6_000 } = entry;
  const [leaving, setLeaving] = React.useState(false);
  const left = React.useRef(duration);

  React.useEffect(() => {
    if (paused || left.current === Infinity) return;
    const from = performance.now();
    const end = setTimeout(() => setLeaving(true), left.current);
    return () => {
      clearTimeout(end);
      left.current -= performance.now() - from;
    };
  }, [paused]);

  return (
    <li
      data-leaving={leaving || undefined}
      onTransitionEnd={e => leaving && e.target === e.currentTarget && onGone()}
      onKeyDown={e => e.key === "Escape" && setLeaving(true)}
      className="grid grid-rows-[1fr] pt-2 transition-[opacity,translate,grid-template-rows,padding] duration-200 data-leaving:translate-x-3 data-leaving:grid-rows-[0fr] data-leaving:pt-0 data-leaving:opacity-0 motion-reduce:duration-1 starting:translate-y-3 starting:opacity-0"
    >
      <div className="min-h-0 in-data-leaving:overflow-hidden">
        <div className="bg-popover shadow-float pointer-events-auto flex items-start gap-2 rounded-lg p-2 pl-3 text-[13px] in-data-leaving:pointer-events-none">
          {tone && <Lamp status={tone} className="h-7 shrink-0" />}
          <div className="min-w-0 flex-1 py-1">
            <p className="font-medium text-pretty">{title}</p>
            {description && (
              <p className="text-muted-foreground mt-0.5 text-xs text-pretty">{description}</p>
            )}
          </div>
          {action && (
            <Button
              variant="secondary"
              size="sm"
              onClick={() => {
                action.onClick();
                setLeaving(true);
              }}
            >
              {action.label}
            </Button>
          )}
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label="Dismiss"
            className="text-muted-foreground"
            onClick={() => setLeaving(true)}
          >
            <PikaIcon icon={MultipleCrossCancelIcon} />
          </Button>
        </div>
      </div>
    </li>
  );
}

/**
 * The corner where messages from toast() appear. Put it once in your layout. Messages stay while
 * the pointer or the focus is on them. F8 moves to the newest one and Escape closes it.
 */
export function Toaster({ className, ...props }: React.ComponentProps<"section">) {
  const entries = React.useSyncExternalStore(
    subscribe,
    () => list,
    () => none,
  );
  const ref = React.useRef<HTMLElement>(null);
  const back = React.useRef<HTMLElement>(null);
  const [paused, setPaused] = React.useState(false);
  const newest = entries.at(-1);
  const top = newest?.id ?? 0;

  React.useEffect(() => {
    const el = ref.current;
    // Closing and opening it again puts it above a dialog that has opened since.
    // ponytail: that dialog still makes it inert. Render the Toaster inside the dialog to click there.
    if (!top || document.querySelector("dialog:modal")) el?.togglePopover(false);
    if (top) el?.togglePopover(true);
  }, [top]);

  React.useEffect(() => {
    const jump = (e: KeyboardEvent) => {
      if (e.key !== "F8" || !list.length) return;
      e.preventDefault();
      back.current = document.activeElement as HTMLElement;
      ref.current?.querySelector<HTMLElement>("li:last-child button:last-child")?.focus();
    };
    window.addEventListener("keydown", jump);
    return () => window.removeEventListener("keydown", jump);
  }, []);

  const gone = (id: number) => {
    if (ref.current?.contains(document.activeElement)) {
      const rest = ref.current.querySelectorAll<HTMLElement>(
        "li:not([data-leaving]) button:last-child",
      );
      ([...rest].at(-1) ?? back.current)?.focus();
    }
    setPaused(false);
    remove(id);
  };

  return (
    <>
      <section
        ref={ref}
        popover="manual"
        aria-label="Notifications"
        aria-keyshortcuts="F8"
        onPointerMove={() => setPaused(true)}
        onPointerLeave={() => setPaused(false)}
        onFocus={() => setPaused(true)}
        onBlur={() => setPaused(false)}
        className={cn(
          "text-popover-foreground pointer-events-none fixed inset-auto right-0 bottom-0 w-full max-w-104 overflow-visible bg-transparent p-4",
          className,
        )}
        {...props}
      >
        <ol>
          {entries.map(entry => (
            <Message key={entry.id} entry={entry} paused={paused} onGone={() => gone(entry.id)} />
          ))}
        </ol>
      </section>
      <p role="status" className="sr-only">
        {newest && (
          <span key={top}>{[newest.title, newest.description].filter(Boolean).join(". ")}</span>
        )}
      </p>
    </>
  );
}
