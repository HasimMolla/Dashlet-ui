"use client";

import * as React from "react";
import { PikaIcon } from "@pikaicons/react";
import { PlusIcon, SearchBigIcon } from "@pikaicons/core-free";
import { shelf, type Kind, type KindName } from "@/config/playground";
import { newTile, type Doc, type Tile } from "@/lib/playground";
import { cn } from "@/lib/utils";
import { Input } from "@/components/dashlet/input";
import { useNear } from "@/components/site/live";
import { Piece } from "@/components/site/playground/screen";

const samples = new Map<KindName, Tile>();
const sampleOf = (kind: KindName) => {
  if (!samples.has(kind)) samples.set(kind, newTile(kind, kind));
  return samples.get(kind)!;
};

/** The real part in small, in the style of the dashboard it would join. */
function Mini({ kind, w }: { kind: KindName; w: number }) {
  const [box, near] = useNear();
  const full = w < 4 ? 262 : w < 6 ? 330 : w < 8 ? 440 : 560;
  return (
    <div ref={box} inert aria-hidden className="h-23 overflow-hidden px-2 pt-2">
      {near && (
        <div className="origin-top-left" style={{ width: full, scale: 128 / full }}>
          <Piece tile={sampleOf(kind)} />
        </div>
      )}
    </div>
  );
}

const groups = shelf.map(g => ({
  ask: g.ask,
  kinds: Object.entries(g.kinds) as [KindName, Kind][],
}));

/** Every part, grouped by the question it answers. */
export function Shelf({
  doc,
  onAdd,
  onDrag,
}: {
  doc: Doc;
  onAdd: (kind: KindName) => void;
  onDrag: (e: React.PointerEvent<HTMLElement>, kind: KindName) => void;
}) {
  const [find, setFind] = React.useState("");
  const q = find.trim().toLowerCase();
  const found = groups
    .map(g => ({
      ...g,
      kinds: g.kinds.filter(([, k]) =>
        `${k.title} ${k.words} ${k.part} ${g.ask}`.toLowerCase().includes(q),
      ),
    }))
    .filter(g => g.kinds.length);
  return (
    <div className="p-3">
      <Input
        aria-label="Find a part"
        placeholder="Find a part"
        before={<PikaIcon icon={SearchBigIcon} />}
        value={find}
        onChange={e => setFind(e.target.value)}
        onKeyDown={e => {
          if (e.key !== "Escape" || !find) return;
          e.stopPropagation();
          setFind("");
        }}
      />
      <div data-color={doc.color} className="bg-transparent">
        {found.map(g => (
          <section key={g.ask} className="pt-5">
            <h3 className="mb-2 text-[13px] font-medium">{g.ask}</h3>
            <ul className="grid grid-cols-2 gap-2">
              {g.kinds.map(([name, kind]) => (
                <li key={name}>
                  <button
                    type="button"
                    onClick={() => onAdd(name)}
                    onPointerDown={e => e.pointerType === "mouse" && onDrag(e, name)}
                    className="group/part bg-background hover:shadow-float shadow-raised relative block w-full cursor-grab overflow-hidden rounded-md text-left transition-shadow"
                  >
                    <span
                      data-font={doc.font}
                      data-cards={doc.cards}
                      className={cn("bg-background block", doc.dark && "dark")}
                    >
                      <Mini kind={name} w={kind.w} />
                    </span>
                    <span className="relative block truncate border-t px-2 py-1.5 text-xs">
                      {kind.title}
                    </span>
                    <span className="bg-primary text-primary-foreground absolute right-1.5 bottom-1.5 grid size-5 scale-75 place-items-center rounded-sm opacity-0 transition group-hover/part:scale-100 group-hover/part:opacity-100 group-focus-visible/part:scale-100 group-focus-visible/part:opacity-100">
                      <PikaIcon icon={PlusIcon} size={12} />
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
      {!found.length && (
        <p className="text-muted-foreground px-1 py-6 text-[13px]">
          No part is called “{find}”. Try what it should show, such as money, map or list.
        </p>
      )}
    </div>
  );
}
