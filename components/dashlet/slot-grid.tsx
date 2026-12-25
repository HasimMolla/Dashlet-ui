"use client";

import { cn } from "@/lib/utils";
import type { Status } from "@/lib/dashlet";
import { Lamp } from "@/components/dashlet/lamp";

export interface Slot {
  id: string;
  label: string;
  status: Status;
  /** Who or what is in it. */
  note?: string;
}

export interface SlotGridProps {
  /** Wards, floors, racks or zones. */
  groups: { label: string; slots: Slot[] }[];
  /** What each status means here, such as { good: "Free", warn: "Cleaning" }. */
  words: Partial<Record<Status, string>>;
  onSelect?: (slot: Slot) => void;
  className?: string;
}

const looks: Record<Status, string> = {
  good: "bg-good/14",
  warn: "bg-warn/22",
  critical: "bg-critical/14",
  idle: "bg-muted",
};

/** Every bed, seat, bay or server at once. */
export function SlotGrid({ groups, words, onSelect, className }: SlotGridProps) {
  const all = groups.flatMap(g => g.slots);
  return (
    <div className={cn("text-[13px]", className)}>
      <ul className="mb-3 flex flex-wrap gap-x-4 gap-y-1 text-xs">
        {(Object.entries(words) as [Status, string][]).map(([s, word]) => (
          <li key={s}>
            <Lamp status={s} className="text-xs">
              {word}{" "}
              <span className="font-figure text-muted-foreground">
                {all.filter(x => x.status === s).length}
              </span>
            </Lamp>
          </li>
        ))}
      </ul>
      <div className="space-y-3">
        {groups.map(g => (
          <section key={g.label}>
            <h4 className="text-muted-foreground mb-1.5 text-xs">{g.label}</h4>
            <div className="grid grid-cols-[repeat(auto-fill,minmax(5.25rem,1fr))] gap-1">
              {g.slots.map(s => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => onSelect?.(s)}
                  className={cn(
                    "min-w-0 rounded-sm px-2 py-1.5 text-left ring-1 ring-black/5 transition-[filter] ring-inset hover:brightness-95",
                    looks[s.status],
                  )}
                >
                  <span className="font-figure flex items-center gap-1.5 text-[11px] font-bold">
                    <Lamp status={s.status} className="[&_svg]:size-2.5">
                      <span className="sr-only">{words[s.status]}</span>
                    </Lamp>
                    {s.label}
                  </span>
                  <span className="text-muted-foreground block truncate text-[11px]">
                    {s.note ?? words[s.status]}
                  </span>
                </button>
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
