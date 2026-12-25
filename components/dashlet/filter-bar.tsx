"use client";

import { PikaIcon } from "@pikaicons/react";
import { FilterFunnelIcon, MultipleCrossCancelIcon } from "@pikaicons/core-free";
import { cn } from "@/lib/utils";
import { Checkbox } from "@/components/dashlet/checkbox";
import { Popover } from "@/components/dashlet/popover";

export interface FilterBarProps {
  filters: { key: string; label: string; options: string[] }[];
  /** Picked options per filter key. An empty or missing list means everything. */
  value: Record<string, string[]>;
  onChange: (value: Record<string, string[]>) => void;
  className?: string;
}

/** Filters that say what they are doing: each button names its current choice. */
export function FilterBar({ filters, value, onChange, className }: FilterBarProps) {
  const active = filters.some(f => value[f.key]?.length);
  return (
    <div className={cn("flex flex-wrap items-center gap-1.5", className)}>
      {filters.map(f => {
        const picked = value[f.key] ?? [];
        return (
          <Popover
            key={f.key}
            className={cn(picked.length > 0 && "text-primary-text")}
            button={
              <>
                <PikaIcon icon={FilterFunnelIcon} />
                {f.label}
                {picked.length > 0 && (
                  <span className="font-normal">
                    {picked.length > 1 ? `${picked.length} picked` : picked[0]}
                  </span>
                )}
              </>
            }
          >
            <div className="space-y-0.5">
              {f.options.map(o => (
                <Checkbox
                  key={o}
                  label={o}
                  checked={picked.includes(o)}
                  onChange={() =>
                    onChange({
                      ...value,
                      [f.key]: picked.includes(o) ? picked.filter(p => p !== o) : [...picked, o],
                    })
                  }
                  className="hover:bg-accent flex rounded-sm px-2 py-1.5"
                />
              ))}
            </div>
          </Popover>
        );
      })}
      {active && (
        <button
          type="button"
          onClick={() => onChange({})}
          className="text-muted-foreground hover:text-foreground inline-flex h-7 items-center gap-1 rounded-sm px-2 text-xs"
        >
          <PikaIcon icon={MultipleCrossCancelIcon} className="size-3.5" /> Clear filters
        </button>
      )}
    </div>
  );
}
