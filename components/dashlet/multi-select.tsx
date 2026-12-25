"use client";

import * as React from "react";
import { PikaIcon } from "@pikaicons/react";
import { ChevronDownIcon, MultipleCrossCancelIcon } from "@pikaicons/core-free";
import { cn } from "@/lib/utils";
import { fieldStyles } from "@/components/dashlet/input";

export interface MultiSelectProps extends Omit<
  React.ComponentProps<"div">,
  "onChange" | "defaultValue" | "children"
> {
  /** Shown above the field. */
  label: string;
  /** Help under the field. */
  hint?: React.ReactNode;
  /** Replaces the hint and marks the field as invalid. */
  error?: React.ReactNode;
  /** The choices. A hint is shown at the right and is searched as well. */
  options: readonly (string | { value: string; label: string; hint?: string })[];
  /** The chosen values, in the order they were chosen. */
  value: string[];
  onChange: (value: string[]) => void;
  /** The most that can be chosen. Adds a count under the field. */
  limit?: number;
  placeholder?: string;
}

/** Several choices from a long list. Type to search, Enter to add, Backspace to take the last one off. */
export function MultiSelect({
  label,
  hint,
  error,
  options,
  value,
  onChange,
  limit = Infinity,
  placeholder = "Search",
  className,
  ...props
}: MultiSelectProps) {
  const id = React.useId();
  const anchor = `--${id.replace(/[^\w-]/g, "")}`;
  const input = React.useRef<HTMLInputElement>(null);
  const panel = React.useRef<HTMLDivElement>(null);
  const [open, setOpen] = React.useState(false);
  const [query, setQuery] = React.useState("");
  const [at, setAt] = React.useState(0);

  const all = options.map(o => (typeof o === "string" ? { value: o, label: o, hint: "" } : o));
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const found = all.filter(o => {
    const text = `${o.label} ${o.hint ?? ""}`.toLowerCase();
    return words.every(w => text.includes(w));
  });
  const full = value.length >= limit;
  const note = error ?? hint;

  const show = (on: boolean) => {
    setOpen(on);
    panel.current?.togglePopover(on);
  };
  const search = (text: string) => {
    setQuery(text);
    setAt(0);
  };
  const toggle = (v?: string) => {
    if (v === undefined) return;
    if (value.includes(v)) onChange(value.filter(x => x !== v));
    else if (!full) onChange([...value, v]);
    else return;
    if (query) search("");
  };
  const key = (e: React.KeyboardEvent) => {
    const by = { ArrowDown: 1, ArrowUp: -1 }[e.key];
    if (by) {
      e.preventDefault();
      if (!open) return show(true);
      if (!found.length) return;
      const next = (at + by + found.length) % found.length;
      setAt(next);
      document.getElementById(`${id}-${next}`)?.scrollIntoView({ block: "nearest" });
    } else if (e.key === "Enter" && open) {
      e.preventDefault();
      toggle(found[at]?.value);
    } else if (e.key === "Escape" && open) {
      e.preventDefault();
      show(false);
    } else if (e.key === "Backspace" && !query && value.length) onChange(value.slice(0, -1));
  };

  return (
    <div
      className={cn("min-w-0", className)}
      onBlur={e => !e.currentTarget.contains(e.relatedTarget) && show(false)}
      {...props}
    >
      <label htmlFor={id} className="mb-1.5 block text-[13px] font-medium">
        {label}
      </label>
      <div
        style={{ anchorName: anchor } as React.CSSProperties}
        onClick={() => {
          input.current?.focus();
          show(true);
        }}
        className={cn(
          fieldStyles,
          "has-[input:focus-visible]:outline-ring flex h-auto min-h-9 cursor-text items-start gap-1 p-1 has-[input:focus-visible]:outline-2 has-[input:focus-visible]:outline-offset-2",
          error && "border-critical",
        )}
      >
        <div className="flex min-w-0 flex-1 flex-wrap gap-1">
          {value.map(v => {
            const name = all.find(o => o.value === v)?.label ?? v;
            return (
              <span
                key={v}
                className="bg-muted flex h-6.5 max-w-full items-center rounded-sm pl-2 text-xs font-medium"
              >
                <span className="truncate">{name}</span>
                <button
                  type="button"
                  // Backspace and the list do the same, so Tab goes straight on.
                  tabIndex={-1}
                  aria-label={`Remove ${name}`}
                  onClick={e => {
                    e.stopPropagation();
                    onChange(value.filter(x => x !== v));
                  }}
                  className="text-muted-foreground hover:text-foreground grid size-6.5 shrink-0 place-items-center"
                >
                  <PikaIcon icon={MultipleCrossCancelIcon} size={12} aria-hidden />
                </button>
              </span>
            );
          })}
          <input
            ref={input}
            id={id}
            role="combobox"
            aria-expanded={open}
            aria-controls={`${id}-list`}
            aria-autocomplete="list"
            aria-activedescendant={open && found.length ? `${id}-${at}` : undefined}
            aria-invalid={error ? true : undefined}
            aria-describedby={note ? `${id}-note` : undefined}
            autoComplete="off"
            value={query}
            placeholder={value.length ? "" : placeholder}
            onChange={e => {
              search(e.target.value);
              show(true);
            }}
            onKeyDown={key}
            className="placeholder:text-muted-foreground field-sizing-content h-6.5 min-w-6 flex-auto bg-transparent px-2 outline-none"
          />
        </div>
        {value.length > 0 && (
          <button
            type="button"
            onClick={e => {
              e.stopPropagation();
              onChange([]);
              input.current?.focus();
            }}
            className="text-muted-foreground hover:bg-accent hover:text-foreground h-6.5 shrink-0 rounded-sm px-1.5 text-xs"
          >
            Clear
          </button>
        )}
        <PikaIcon
          icon={ChevronDownIcon}
          size={14}
          className="text-muted-foreground mx-1 h-6.5 shrink-0"
          aria-hidden
        />
      </div>

      <div
        ref={panel}
        id={`${id}-list`}
        popover="manual"
        role="listbox"
        aria-label={label}
        aria-multiselectable
        // The field keeps the focus while someone clicks in the list.
        onMouseDown={e => e.preventDefault()}
        style={
          {
            positionAnchor: anchor,
            positionArea: "bottom span-right",
            positionTryFallbacks: "flip-block",
          } as React.CSSProperties
        }
        className="bg-popover text-popover-foreground shadow-float max-h-66 w-[anchor-size(width)] min-w-56 overflow-y-auto overscroll-contain rounded-lg p-1.5 text-[13px] transition-[opacity,translate] duration-150 supports-[position-area:bottom]:inset-auto supports-[position-area:bottom]:my-1.5 motion-reduce:transition-none [&:popover-open]:opacity-100 starting:[&:popover-open]:-translate-y-1 starting:[&:popover-open]:opacity-0"
      >
        {found.map((o, i) => {
          const on = value.includes(o.value);
          return (
            <div
              key={o.value}
              id={`${id}-${i}`}
              role="option"
              aria-selected={on}
              aria-disabled={(full && !on) || undefined}
              onPointerMove={() => i !== at && setAt(i)}
              onClick={() => toggle(o.value)}
              className={cn(
                "flex h-8 cursor-pointer items-center gap-2.5 rounded-sm px-2 aria-disabled:cursor-not-allowed aria-disabled:opacity-50",
                i === at && "bg-accent",
              )}
            >
              <span
                className={cn(
                  "grid size-4 shrink-0 place-items-center rounded-[4px] border",
                  on ? "border-primary bg-primary" : "border-input bg-card",
                )}
              >
                {on && (
                  <svg
                    viewBox="0 0 12 12"
                    className="stroke-primary-foreground size-3 fill-none stroke-2"
                    aria-hidden
                  >
                    <path d="M2.5 6.5 5 9l4.5-6" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                )}
              </span>
              <span className="min-w-0 flex-1 truncate">{o.label}</span>
              {o.hint && (
                <span className="text-muted-foreground max-w-1/2 truncate text-xs">{o.hint}</span>
              )}
            </div>
          );
        })}
        {!found.length && (
          <p className="text-muted-foreground px-2 py-6 text-center text-xs">
            Nothing matches “{query}”.
          </p>
        )}
      </div>

      {(note || limit < Infinity) && (
        <div className="text-muted-foreground mt-1.5 flex gap-3 text-xs">
          {note && (
            <p id={`${id}-note`} className={cn("min-w-0", error && "text-critical-text")}>
              {note}
            </p>
          )}
          {limit < Infinity && (
            <span aria-live="polite" className="font-figure ml-auto shrink-0">
              {value.length} of {limit}
            </span>
          )}
        </div>
      )}
    </div>
  );
}
