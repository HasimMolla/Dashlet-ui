"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export interface TabsProps {
  /** Names the tab list for screen readers. */
  label: string;
  tabs: { id: string; label: React.ReactNode; count?: number; content: React.ReactNode }[];
  /** Tab open at first. */
  defaultTab?: string;
  className?: string;
}

/** Views that share one place. The open tab is marked by a lit bar. */
export function Tabs({ label, tabs, defaultTab = tabs[0].id, className }: TabsProps) {
  const [open, setOpen] = React.useState(defaultTab);
  const id = React.useId();
  const move = (e: React.KeyboardEvent) => {
    const at = tabs.findIndex(t => t.id === open);
    const to = { ArrowRight: at + 1, ArrowLeft: at - 1, Home: 0, End: tabs.length - 1 }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    const next = tabs[(to + tabs.length) % tabs.length].id;
    setOpen(next);
    document.getElementById(`${id}${next}`)?.focus();
  };
  return (
    <div className={className}>
      <div
        role="tablist"
        aria-label={label}
        onKeyDown={move}
        className="flex [scrollbar-width:none] gap-1 overflow-x-auto border-b"
      >
        {tabs.map(t => (
          <button
            key={t.id}
            id={`${id}${t.id}`}
            type="button"
            role="tab"
            aria-selected={t.id === open}
            aria-controls={`${id}${t.id}-panel`}
            tabIndex={t.id === open ? 0 : -1}
            onClick={() => setOpen(t.id)}
            className={cn(
              "relative flex items-center gap-1.5 px-2.5 py-2 text-[13px] font-medium whitespace-nowrap after:absolute after:inset-x-2.5 after:-bottom-px after:h-0.5",
              t.id === open ? "after:bg-primary" : "text-muted-foreground hover:text-foreground",
            )}
          >
            {t.label}
            {t.count !== undefined && (
              <span className="bg-muted font-figure rounded-xs px-1 text-[11px] font-normal">
                {t.count}
              </span>
            )}
          </button>
        ))}
      </div>
      {tabs.map(t => (
        <div
          key={t.id}
          id={`${id}${t.id}-panel`}
          role="tabpanel"
          aria-labelledby={`${id}${t.id}`}
          hidden={t.id !== open}
          className="pt-3.5"
        >
          {t.content}
        </div>
      ))}
    </div>
  );
}
