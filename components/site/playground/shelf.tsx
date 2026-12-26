"use client";

import * as React from "react";
import { PikaIcon } from "@pikaicons/react";
import { PlusIcon, SearchBigIcon } from "@pikaicons/core-free";
import { shelf, type Kind, type KindName } from "@/config/playground";
import { newTile, type Doc, type Tile } from "@/lib/playground";
import { cn } from "@/lib/utils";
import { useWidth } from "@/components/dashlet/chart";
import { Input } from "@/components/dashlet/input";
import { Mascot } from "@/components/dashlet/mascot";
import { Select } from "@/components/dashlet/select";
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
  const [inner, room] = useWidth(103);
  const full = w < 4 ? 262 : w < 6 ? 330 : w < 8 ? 440 : 560;
  return (
    <div ref={box} inert aria-hidden className="h-20 overflow-hidden px-1.5 pt-1.5">
      <div ref={inner}>
        {near && (
          <div className="origin-top-left" style={{ width: full, scale: String(room / full) }}>
            <Piece tile={sampleOf(kind)} />
          </div>
        )}
      </div>
    </div>
  );
}

const groups = shelf.map(g => ({
  ask: g.ask as string,
  kinds: Object.entries(g.kinds) as [KindName, Kind][],
}));
const everything = "All cards";

/** Every card, grouped by the question it answers. A click adds it, a drag places it. */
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
  const [ask, setAsk] = React.useState(everything);
  const q = find.trim().toLowerCase();
  const found = groups
    .filter(g => q || ask === everything || g.ask === ask)
    .map(g => ({
      ...g,
      kinds: g.kinds.filter(([, k]) =>
        `${k.title} ${k.words} ${k.part} ${g.ask}`.toLowerCase().includes(q),
      ),
    }))
    .filter(g => g.kinds.length);
  return (
    <div>
      <div className="bg-card sticky top-0 z-10 space-y-2 border-b p-3">
        <Input
          aria-label="Find a card"
          placeholder="Find a card"
          type="search"
          before={<PikaIcon icon={SearchBigIcon} />}
          value={find}
          onChange={e => setFind(e.target.value)}
          className="[&_input]:h-8"
        />
        {!q && (
          <Select
            label="Which cards"
            inline
            size="sm"
            value={ask}
            onChange={e => setAsk(e.target.value)}
            options={[everything, ...groups.map(g => g.ask)]}
            className="flex w-full *:last:flex-1"
          />
        )}
      </div>
      <div data-color={doc.color} className="space-y-5 bg-transparent p-3">
        {found.map(g => (
          <section key={g.ask}>
            <h3 className="mb-2 text-xs font-medium">{g.ask}</h3>
            <ul className="grid grid-cols-2 gap-2">
              {g.kinds.map(([name, kind]) => (
                <li
                  key={name}
                  className="group/part ring-border hover:ring-input has-focus-visible:outline-ring relative overflow-hidden rounded-md ring-1 has-focus-visible:outline-2"
                >
                  <div
                    data-font={doc.font}
                    data-corner={doc.corner}
                    data-cards={doc.cards}
                    className={cn("bg-background text-foreground", doc.dark ? "dark" : "light")}
                  >
                    <Mini kind={name} w={kind.w} />
                  </div>
                  <p className="bg-card relative truncate border-t px-2 py-1.5 text-xs" aria-hidden>
                    {kind.title}
                  </p>
                  {/* Over the picture and not around it: a card may hold buttons of its own. */}
                  <button
                    type="button"
                    aria-label={`Add ${kind.title}`}
                    title={kind.title}
                    onClick={() => onAdd(name)}
                    onPointerDown={e => e.pointerType === "mouse" && onDrag(e, name)}
                    className="absolute inset-0 cursor-grab outline-none"
                  >
                    <span className="bg-primary text-primary-foreground absolute right-1 bottom-1 grid size-5 place-items-center rounded-xs opacity-0 transition-opacity group-focus-within/part:opacity-100 group-hover/part:opacity-100">
                      <PikaIcon icon={PlusIcon} size={12} />
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </section>
        ))}
        {!found.length && (
          <div className="text-muted-foreground flex flex-col items-center gap-3 px-3 py-10 text-center text-[13px]">
            <Mascot mood="lost" className="w-9" />
            <p>No card matches “{find}”. Try what it should show, such as money, map or list.</p>
          </div>
        )}
      </div>
    </div>
  );
}
