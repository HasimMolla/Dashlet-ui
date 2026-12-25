"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { arcPath } from "@/lib/dashlet";
import { Checkbox } from "@/components/dashlet/checkbox";
import { Panel, type PanelProps } from "@/components/dashlet/panel";

export interface Task {
  id: string;
  label: React.ReactNode;
  /** Who, when or where, at the end of the line. */
  hint?: React.ReactNode;
  done?: boolean;
}

export interface ChecklistProps extends Omit<PanelProps, "title" | "children" | "onChange"> {
  label: string;
  tasks: Task[];
  /** Called with every task after one is ticked. Without it the list keeps its own state. */
  onChange?: (tasks: Task[]) => void;
}

/** Things to do, with a ring that fills up as they get done. */
export function Checklist({ label, tasks, onChange, ...props }: ChecklistProps) {
  const [own, setOwn] = React.useState(tasks);
  const list = onChange ? tasks : own;
  const done = list.filter(t => t.done).length;
  const tick = (id: string) => {
    const next = list.map(t => (t.id === id ? { ...t, done: !t.done } : t));
    (onChange ?? setOwn)(next);
  };
  return (
    <Panel
      title={label}
      action={
        <span className="text-muted-foreground flex items-center gap-2 pr-1.5 text-xs">
          <span className="font-figure" aria-live="polite">
            {done} of {list.length}
          </span>
          <svg viewBox="0 0 20 20" className="size-5" aria-hidden>
            <circle cx={10} cy={10} r={8} className="stroke-foreground/10 fill-none stroke-3" />
            {done > 0 && (
              <path
                d={arcPath(10, 10, 8, 0, (done / list.length) * 360)}
                className="stroke-primary fill-none stroke-3"
              />
            )}
          </svg>
        </span>
      }
      {...props}
    >
      <ul className="-my-1.5 divide-y">
        {list.map(t => (
          <li key={t.id} className="flex items-center gap-3 py-2 text-[13px]">
            <Checkbox
              checked={!!t.done}
              onChange={() => tick(t.id)}
              className="min-w-0 flex-1"
              label={
                <span
                  className={cn(
                    "transition-colors",
                    t.done && "text-muted-foreground line-through",
                  )}
                >
                  {t.label}
                </span>
              }
            />
            {t.hint && <span className="text-muted-foreground shrink-0 text-xs">{t.hint}</span>}
          </li>
        ))}
      </ul>
    </Panel>
  );
}
