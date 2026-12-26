"use client";

import * as React from "react";
import { PikaIcon } from "@pikaicons/react";
import {
  BotIcon,
  CalendarIcon,
  ClockIcon,
  GraphBarLineIcon,
  GraphTrendLineUpwardIcon,
  LayoutGridStackDownIcon,
  LayoutGridStackUpIcon,
  PencilEditIcon,
  Piechart01Icon,
  SidebarMenuIcon,
  TrophyIcon,
  UserIcon,
} from "@pikaicons/core-free";
import { shelf, type KindName } from "@/config/playground";
import type { Doc } from "@/lib/playground";
import { cn } from "@/lib/utils";
import { Switch } from "@/components/dashlet/switch";
import { nameOf, regions, type Region } from "@/components/site/playground/canvas";

/** One icon per question of the shelf, in the same order. */
const marks = [
  GraphTrendLineUpwardIcon,
  GraphBarLineIcon,
  Piechart01Icon,
  TrophyIcon,
  ClockIcon,
  CalendarIcon,
  UserIcon,
  BotIcon,
  PencilEditIcon,
];
const iconOf = (kind: KindName) => marks[shelf.findIndex(g => Object.hasOwn(g.kinds, kind))];
const regionIcons = {
  nav: SidebarMenuIcon,
  bar: LayoutGridStackUpIcon,
  heading: PencilEditIcon,
  status: LayoutGridStackDownIcon,
};

/** Everything on the page from top to bottom. A click selects, a drag or Alt and an arrow key changes the order. */
export function Layers({
  doc,
  picked,
  onPick,
  onMove,
  onChange,
}: {
  doc: Doc;
  picked: string | null;
  onPick: (id: string) => void;
  /** `by` places up or down. */
  onMove: (id: string, by: number) => void;
  onChange: (d: Partial<Doc>) => void;
}) {
  const [held, setHeld] = React.useState<number | null>(null);
  const [over, setOver] = React.useState<number | null>(null);
  const drop = () => {
    if (held !== null && over !== null) {
      const to = over > held ? over - 1 : over;
      if (to !== held) onMove(doc.tiles[held].id, to - held);
    }
    setHeld(null);
    setOver(null);
  };
  const row = (id: string, name: string, icon: typeof UserIcon, extra?: React.ReactNode) => (
    <div
      className={cn(
        "hover:bg-foreground/4 flex h-8 items-center rounded-sm pr-2",
        picked === id && "bg-soft hover:bg-soft",
      )}
    >
      <button
        type="button"
        aria-pressed={picked === id}
        onClick={() => onPick(id)}
        className="flex h-full min-w-0 flex-1 items-center gap-2 rounded-sm px-2 text-left text-[13px]"
      >
        <PikaIcon icon={icon} size={14} className="text-muted-foreground shrink-0" />
        <span className="truncate">{name}</span>
      </button>
      {extra}
    </div>
  );
  const region = (id: Region, extra?: React.ReactNode) =>
    row(id, regions[id], regionIcons[id], extra);

  return (
    <div className="p-2">
      {region("nav")}
      {region(
        "bar",
        <Switch
          aria-label="Show the top bar"
          checked={doc.bar !== "none"}
          onChange={e => onChange({ bar: e.target.checked ? "path" : "none" })}
          className="origin-right scale-75"
        />,
      )}
      {region("heading")}
      <p className="text-muted-foreground mt-3 mb-1 flex justify-between px-2 text-xs">
        Cards <span className="font-figure">{doc.tiles.length}</span>
      </p>
      <ol
        onDragOver={e => {
          if (held === null) return;
          e.preventDefault();
          const li = (e.target as Element).closest("li");
          if (!li) return;
          const box = li.getBoundingClientRect();
          setOver(Number(li.dataset.at) + (e.clientY > box.y + box.height / 2 ? 1 : 0));
        }}
        onDrop={e => {
          e.preventDefault();
          drop();
        }}
      >
        {doc.tiles.map((t, i) => (
          <li
            key={t.id}
            data-at={i}
            draggable
            onDragStart={e => {
              e.dataTransfer.effectAllowed = "move";
              e.dataTransfer.setData("text/plain", nameOf(t));
              setHeld(i);
            }}
            onDragEnd={() => {
              setHeld(null);
              setOver(null);
            }}
            onKeyDown={e => {
              const by = { ArrowUp: -1, ArrowDown: 1 }[e.key];
              if (!by || !e.altKey) return;
              e.preventDefault();
              onMove(t.id, by);
            }}
            className={cn(
              "before:bg-primary after:bg-primary relative before:absolute before:inset-x-1 before:-top-px before:hidden before:h-0.5 after:absolute after:inset-x-1 after:-bottom-px after:hidden after:h-0.5",
              held === i && "opacity-40",
              over === i && "before:block",
              over === i + 1 && i === doc.tiles.length - 1 && "after:block",
            )}
          >
            {row(t.id, nameOf(t), iconOf(t.kind))}
          </li>
        ))}
      </ol>
      {!doc.tiles.length && (
        <p className="text-muted-foreground px-2 py-1 text-[13px]">No cards yet.</p>
      )}
      <div className="mt-3">
        {region(
          "status",
          <Switch
            aria-label="Show the status line"
            checked={!!doc.status}
            onChange={e => onChange({ status: e.target.checked ? "Updated today at 09:40" : "" })}
            className="origin-right scale-75"
          />,
        )}
      </div>
      <p className="text-muted-foreground mt-3 px-2 text-xs">
        Drag a card to move it, or press Alt with an arrow key.
      </p>
    </div>
  );
}
