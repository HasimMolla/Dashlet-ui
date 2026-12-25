"use client";

import * as React from "react";
import { PikaIcon } from "@pikaicons/react";
import { FilterHorizontalIcon } from "@pikaicons/core-free";
import { cn } from "@/lib/utils";
import { compact, sum } from "@/lib/dashlet";
import { Avatar } from "@/components/dashlet/avatar";
import { Menu } from "@/components/dashlet/menu";

export interface BoardCard {
  id: string;
  /** Id of the column it is in. */
  column: string;
  title: string;
  note?: string;
  value?: number;
  owner?: string;
  /** Anything else, such as a badge or a due date. */
  extra?: React.ReactNode;
}

export interface BoardProps {
  columns: { id: string; label: string; color?: string }[];
  cards: BoardCard[];
  /** Called when a card changes column. Without it the board keeps its own state. */
  onMove?: (id: string, column: string) => void;
  /** Formats card values and column totals. */
  format?: (v: number) => string;
  className?: string;
}

/** A pipeline. Drag cards between columns, or use the move button from the keyboard or a phone. */
export function Board({ columns, cards: given, onMove, format = compact, className }: BoardProps) {
  const [own, setOwn] = React.useState(given);
  const cards = onMove ? given : own;
  const move =
    onMove ??
    ((id: string, column: string) =>
      setOwn(list => list.map(c => (c.id === id ? { ...c, column } : c))));
  const [over, setOver] = React.useState<string | null>(null);
  const [held, setHeld] = React.useState<string | null>(null);
  return (
    <div
      className={cn(
        "grid auto-cols-[minmax(13rem,1fr)] grid-flow-col gap-1.5 overflow-x-auto text-[13px]",
        className,
      )}
    >
      {columns.map((col, i) => {
        const mine = cards.filter(c => c.column === col.id);
        const ink = col.color ?? `var(--chart-${(i % 6) + 1})`;
        return (
          <section
            key={col.id}
            aria-label={col.label}
            onDragOver={e => {
              e.preventDefault();
              setOver(col.id);
            }}
            onDragLeave={e => !e.currentTarget.contains(e.relatedTarget as Node) && setOver(null)}
            onDrop={e => {
              e.preventDefault();
              setOver(null);
              if (held) move(held, col.id);
            }}
            className={cn(
              "bg-muted rounded-lg p-1.5 transition-colors",
              over === col.id && held && "bg-accent outline-ring outline-2 -outline-offset-2",
            )}
          >
            <header className="flex items-center gap-2 px-1.5 pt-1 pb-2">
              <span className="h-3 w-1 rounded-full" style={{ background: ink }} />
              <h4 className="truncate font-medium">{col.label}</h4>
              <span className="font-figure text-muted-foreground text-xs">{mine.length}</span>
              {cards.some(c => c.value !== undefined) && (
                <span className="font-figure ml-auto text-xs">
                  {format(sum(mine.map(c => c.value ?? 0)))}
                </span>
              )}
            </header>
            <ul className="space-y-1.5">
              {mine.map(c => (
                <li
                  key={c.id}
                  draggable
                  onDragStart={e => {
                    e.dataTransfer.effectAllowed = "move";
                    e.dataTransfer.setData("text/plain", c.title);
                    setHeld(c.id);
                  }}
                  onDragEnd={() => {
                    setHeld(null);
                    setOver(null);
                  }}
                  className={cn(
                    "bg-card shadow-raised cursor-grab rounded-md p-2.5 active:cursor-grabbing",
                    held === c.id && "opacity-40",
                  )}
                >
                  <div className="flex items-start gap-2">
                    <span className="min-w-0 flex-1 font-medium text-pretty">{c.title}</span>
                    <Menu
                      variant="ghost"
                      size="icon-sm"
                      align="end"
                      className="text-muted-foreground -mt-1 -mr-1"
                      aria-label={`Move ${c.title}`}
                      button={<PikaIcon icon={FilterHorizontalIcon} />}
                      items={columns
                        .filter(t => t.id !== col.id)
                        .map(t => ({
                          label: `Move to ${t.label}`,
                          onSelect: () => move(c.id, t.id),
                        }))}
                    />
                  </div>
                  {c.note && <p className="text-muted-foreground truncate text-xs">{c.note}</p>}
                  <div className="mt-2 flex items-center gap-2">
                    {c.value !== undefined && (
                      <span className="font-figure text-xs font-bold">{format(c.value)}</span>
                    )}
                    {c.extra}
                    {c.owner && <Avatar name={c.owner} size="sm" className="ml-auto" />}
                  </div>
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
