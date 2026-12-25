"use client";

import * as React from "react";
import { PikaIcon } from "@pikaicons/react";
import { SearchBigIcon } from "@pikaicons/core-free";
import { cn } from "@/lib/utils";

export interface Command {
  label: string;
  /** Extra words to match that are not shown. */
  keywords?: string;
  icon?: React.ReactNode;
  hint?: string;
  onSelect: () => void;
}

export interface CommandMenuProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  groups: { label: string; items: Command[] }[];
  placeholder?: string;
  /** Open with Cmd+K, Ctrl+K or a slash from anywhere on the page. */
  shortcut?: boolean;
}

/** Jump to any page, record or action by typing. */
export function CommandMenu({
  open,
  onOpenChange,
  groups,
  placeholder = "Search or jump to…",
  shortcut = true,
}: CommandMenuProps) {
  const ref = React.useRef<HTMLDialogElement>(null);
  const [query, setQuery] = React.useState("");
  const [at, setAt] = React.useState(0);
  const id = React.useId();

  React.useEffect(() => {
    const d = ref.current;
    if (open && !d?.open) d?.showModal();
    if (!open && d?.open) d.close();
  }, [open]);
  React.useEffect(() => {
    if (!shortcut) return;
    const press = (e: KeyboardEvent) => {
      const typing = (e.target as Element).closest?.("input, textarea, select, [contenteditable]");
      const wanted =
        e.metaKey || e.ctrlKey ? e.key.toLowerCase() === "k" : e.key === "/" && !typing;
      if (!wanted) return;
      e.preventDefault();
      onOpenChange(true);
    };
    window.addEventListener("keydown", press);
    return () => window.removeEventListener("keydown", press);
  }, [shortcut, onOpenChange]);

  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const found = groups
    .map(g => ({
      ...g,
      items: g.items.filter(i => {
        const text = `${i.label} ${i.keywords ?? ""} ${g.label}`.toLowerCase();
        return words.every(w => text.includes(w));
      }),
    }))
    .filter(g => g.items.length);
  const flat = found.flatMap(g => g.items);
  const pick = (c?: Command) => {
    if (!c) return;
    onOpenChange(false);
    c.onSelect();
  };
  const key = (e: React.KeyboardEvent) => {
    const by = { ArrowDown: 1, ArrowUp: -1 }[e.key];
    if (by && flat.length) {
      e.preventDefault();
      const next = (at + by + flat.length) % flat.length;
      setAt(next);
      document.getElementById(`${id}${next}`)?.scrollIntoView({ block: "nearest" });
    } else if (e.key === "Enter") {
      e.preventDefault();
      pick(flat[at]);
    }
  };

  return (
    <dialog
      ref={ref}
      aria-label={placeholder}
      onClose={() => {
        onOpenChange(false);
        setQuery("");
        setAt(0);
      }}
      onClick={e => e.target === e.currentTarget && onOpenChange(false)}
      className="bg-card text-foreground shadow-float mx-auto mt-[12vh] w-[calc(100%-2rem)] max-w-xl rounded-xl backdrop:bg-black/35 backdrop:backdrop-blur-[2px]"
    >
      <div className="flex items-center gap-2.5 px-3">
        <PikaIcon icon={SearchBigIcon} className="text-muted-foreground size-4" aria-hidden />
        <input
          autoFocus
          role="combobox"
          aria-expanded
          aria-controls={`${id}list`}
          aria-activedescendant={flat.length ? `${id}${at}` : undefined}
          value={query}
          placeholder={placeholder}
          aria-label={placeholder}
          onChange={e => {
            setQuery(e.target.value);
            setAt(0);
          }}
          onKeyDown={key}
          className="placeholder:text-muted-foreground h-11 flex-1 bg-transparent text-[15px] outline-none"
        />
        <kbd className="bg-foreground/8 font-figure text-muted-foreground rounded-xs px-1.5 py-0.5 text-[10px]">
          esc
        </kbd>
      </div>
      <div
        id={`${id}list`}
        role="listbox"
        className="bg-card max-h-[50vh] overflow-auto rounded-lg p-1.5 text-[13px]"
      >
        {found.map(g => (
          <div key={g.label} role="group" aria-label={g.label}>
            <div className="text-muted-foreground px-2 pt-2 pb-1 text-xs">{g.label}</div>
            {g.items.map(item => {
              const i = flat.indexOf(item);
              return (
                <div
                  key={item.label}
                  id={`${id}${i}`}
                  role="option"
                  aria-selected={i === at}
                  onPointerMove={() => i !== at && setAt(i)}
                  onClick={() => pick(item)}
                  className={cn(
                    "[&_svg]:text-muted-foreground flex cursor-pointer items-center gap-2.5 rounded-sm px-2 py-2 [&_svg]:size-4",
                    i === at && "bg-accent",
                  )}
                >
                  {item.icon}
                  <span className="truncate">{item.label}</span>
                  {item.hint && (
                    <span className="text-muted-foreground ml-auto truncate pl-4 text-xs">
                      {item.hint}
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        ))}
        {!flat.length && (
          <p className="text-muted-foreground px-2 py-8 text-center">Nothing matches “{query}”.</p>
        )}
      </div>
    </dialog>
  );
}
