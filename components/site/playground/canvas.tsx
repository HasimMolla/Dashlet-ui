"use client";

import * as React from "react";
import { PikaIcon } from "@pikaicons/react";
import { ArrowLeftIcon, ArrowRightIcon, CopyIcon, DeleteDustbin01Icon } from "@pikaicons/core-free";
import { kinds } from "@/config/playground";
import { fileName, type Doc, type Tile } from "@/lib/playground";
import { cn } from "@/lib/utils";
import { useWidth } from "@/components/dashlet/chart";
import { Mascot } from "@/components/dashlet/mascot";
import type { Drag, useDrag } from "@/components/site/playground/drag";
import { Piece, Screen } from "@/components/site/playground/screen";
import { Window } from "@/components/site/window";

export const nameOf = (t: Tile) =>
  String(
    t.panel?.title ||
      t.props.label ||
      t.props.title ||
      t.props.name ||
      t.props.patient ||
      t.props.children ||
      kinds[t.kind].title,
  );

/* What belongs to the editor stays blue, whatever colour the dashboard has. */

/** The parts of the frame that can be picked like a card. */
export const regions = {
  nav: "Navigation",
  bar: "Top bar",
  heading: "Heading",
  status: "Status line",
} as const;
export type Region = keyof typeof regions;
export const isRegion = (id: string | null): id is Region => !!id && Object.hasOwn(regions, id);

/** A page of a fixed width in our window, drawn smaller when it does not fit. `--zoom` tells its content by how much. */
export function Fit({
  width,
  doc,
  children,
  className,
}: {
  width: number;
  doc: Doc;
  children: React.ReactNode;
  className?: string;
}) {
  const [box, room] = useWidth(860);
  const sheet = React.useRef<HTMLDivElement>(null);
  const [height, setHeight] = React.useState(800);
  React.useEffect(() => {
    const watch = new ResizeObserver(([e]) => setHeight(e.contentRect.height));
    watch.observe(sheet.current!);
    return () => watch.disconnect();
  }, []);
  // The window around the page is 6px wide on both sides.
  const scale = Math.min(1, (room - 12) / width);
  return (
    <div ref={box} className={className}>
      <div className="mx-auto" style={{ width: width * scale + 12 }}>
        <Window
          address={`${fileName(doc)}.example`}
          tools={
            <span className="text-muted-foreground font-figure pr-2 text-xs">
              {width} px, {Math.round(scale * 100)}%
            </span>
          }
          className="[&>div:last-child]:overflow-visible"
        >
          <div style={{ height: height * scale }}>
            <div
              ref={sheet}
              className="origin-top-left"
              style={
                { width, transform: `scale(${scale})`, "--zoom": scale } as React.CSSProperties
              }
            >
              {children}
            </div>
          </div>
        </Window>
      </div>
    </div>
  );
}

const line = "outline-[calc(1.5px/var(--zoom))]";
const grips = ["top-0 left-0", "top-0 left-full", "top-full left-0", "top-full left-full"];
/** Four square grips that keep their size, whatever the scale of the page. */
const Grips = () =>
  grips.map(g => (
    <span
      key={g}
      aria-hidden
      className={cn(
        "bg-card border-primary pointer-events-none absolute z-10 [height:calc(7px/var(--zoom))] [width:calc(7px/var(--zoom))] -translate-1/2 border-[calc(1.5px/var(--zoom))]",
        g,
      )}
    />
  ));

const tag =
  "bg-primary text-primary-foreground flex h-6 origin-bottom-left items-center rounded-xs px-1.5 text-[11px] leading-none font-medium whitespace-nowrap";

type Box = { x: number; y: number; w: number; h: number };

/** Buttons over the navigation, the top bar, the heading and the status line. They lie in the grid, behind the cards. */
function Regions({
  grid,
  doc,
  picked,
  onPick,
}: {
  grid: React.RefObject<HTMLDivElement | null>;
  doc: Doc;
  picked: string | null;
  onPick: (id: Region) => void;
}) {
  const [boxes, setBoxes] = React.useState<Partial<Record<Region, Box>>>({});
  React.useEffect(() => {
    const cards = grid.current!;
    const main = cards.parentElement!;
    const shell = cards.closest("[data-color]")!;
    const all = {
      nav: [shell.querySelector("[data-nav]")],
      bar: [main.previousElementSibling],
      heading: [
        main.querySelector(":scope > header"),
        main.querySelector(":scope > nav[aria-label=Views]"),
      ],
      status: [main.nextElementSibling],
    };
    const measure = () => {
      const g = cards.getBoundingClientRect();
      const zoom = g.width / cards.offsetWidth || 1;
      const next: typeof boxes = {};
      for (const [id, list] of Object.entries(all)) {
        const rects = list.flatMap(el => (el ? [el.getBoundingClientRect()] : []));
        if (!rects.length) continue;
        const [x, y] = [Math.min(...rects.map(r => r.left)), Math.min(...rects.map(r => r.top))];
        next[id as Region] = {
          x: (x - g.left) / zoom,
          y: (y - g.top) / zoom,
          w: (Math.max(...rects.map(r => r.right)) - x) / zoom,
          h: (Math.max(...rects.map(r => r.bottom)) - y) / zoom,
        };
      }
      setBoxes(next);
    };
    const watch = new ResizeObserver(measure);
    watch.observe(cards);
    for (const el of Object.values(all).flat()) {
      if (!el) continue;
      // A picture here: its links and fields are not for the keyboard.
      el.setAttribute("inert", "");
      watch.observe(el);
    }
    return () => watch.disconnect();
  }, [grid, doc]);
  return (Object.keys(regions) as Region[]).map(id => {
    const b = boxes[id];
    if (!b) return null;
    const on = picked === id;
    return (
      <button
        key={id}
        type="button"
        data-region={id}
        data-color="blue"
        aria-pressed={on}
        aria-label={regions[id]}
        onClick={() => onPick(id)}
        className={cn(
          "group/region outline-primary absolute z-10 cursor-default bg-transparent outline-0 outline-solid hover:outline-[calc(1px/var(--zoom))] focus-visible:outline-[calc(2px/var(--zoom))]",
          on && line,
        )}
        style={{ left: b.x, top: b.y, width: b.w, height: b.h }}
      >
        <span
          className={cn(
            tag,
            "absolute bottom-full left-0 mb-[calc(4px/var(--zoom))] opacity-0 group-hover/region:opacity-100 group-focus-visible/region:opacity-100",
            on && "opacity-100",
          )}
          style={{ scale: "calc(1 / var(--zoom))" }}
        >
          {regions[id]}
        </span>
        {on && <Grips />}
      </button>
    );
  });
}

const tool =
  "grid size-6 place-items-center rounded-xs hover:bg-white/20 disabled:opacity-40 focus-visible:outline-white -outline-offset-1";

/** The canvas: every card can be picked, moved and made wider, and the frame can be picked too. */
export function Canvas({
  doc,
  grid,
  dragging,
  picked,
  onPick,
  onMove,
  onCopy,
  onRemove,
}: {
  doc: Doc;
  grid: React.RefObject<HTMLDivElement | null>;
  dragging: ReturnType<typeof useDrag>;
  picked: string | null;
  onPick: (id: string | null) => void;
  onMove: (id: string, by: number) => void;
  onCopy: (id: string) => void;
  onRemove: (id: string) => void;
}) {
  const { drag, sizing, start, resize } = dragging;

  const tiles = React.useMemo(() => {
    if (!drag || (drag.index === null && drag.fresh)) return doc.tiles;
    const rest = doc.tiles.filter(t => t.id !== drag.tile.id);
    const home = doc.tiles.findIndex(t => t.id === drag.tile.id);
    return rest.toSpliced(drag.index ?? home, 0, drag.tile);
  }, [doc.tiles, drag]);
  const shown = React.useMemo(() => ({ ...doc, tiles }), [doc, tiles]);
  // Without a heading there is no room above the first row, so the tools hang below the card.
  const below = !doc.title && !doc.action && !doc.tabs.length && doc.bar === "none";

  return (
    <Screen
      doc={shown}
      grid={grid}
      className="min-h-[640px] rounded-[calc(12px/var(--zoom))]"
      navClassName={cn(
        doc.navLook === "card"
          ? doc.layout !== "top" && "@3xl:h-full"
          : [
              "rounded-t-[calc(12px/var(--zoom))]",
              doc.layout !== "top" &&
                (doc.side === "left"
                  ? "@3xl:rounded-tr-none @3xl:rounded-bl-[calc(12px/var(--zoom))]"
                  : "@3xl:rounded-tl-none @3xl:rounded-br-[calc(12px/var(--zoom))]"),
            ],
      )}
      wrap={(t, className, piece) => {
        const on = t.id === picked;
        const lifted = drag?.tile.id === t.id;
        const at = doc.tiles.findIndex(o => o.id === t.id);
        return (
          <div
            data-tile={t.id}
            className={cn(className, "group/tile relative grid min-w-0", on && "z-20")}
          >
            {lifted ? (
              <div
                className="border-primary bg-primary/6 rounded-r-lg border-l-[calc(3px/var(--zoom))]"
                style={{ height: drag.height }}
              />
            ) : (
              <div inert className="grid min-w-0">
                {piece}
              </div>
            )}
            <button
              type="button"
              aria-pressed={on}
              aria-label={`${nameOf(t)}, ${kinds[t.kind].title.toLowerCase()}, ${t.w} of 12 wide`}
              onClick={() => onPick(t.id)}
              onPointerDown={e => e.pointerType === "mouse" && start(e, t)}
              data-color="blue"
              className={cn(
                "outline-primary absolute -inset-0.5 cursor-grab bg-transparent outline-0 outline-solid active:cursor-grabbing",
                "hover:outline-[calc(1px/var(--zoom))] focus-visible:outline-[calc(2px/var(--zoom))]",
                on && line,
                drag && "outline-0!",
              )}
            />
            {!on && !drag && (
              <span
                aria-hidden
                data-color="blue"
                className={cn(
                  tag,
                  "pointer-events-none absolute bottom-full -left-0.5 z-20 mb-[calc(4px/var(--zoom))] opacity-0 group-hover/tile:opacity-100",
                )}
                style={{ scale: "calc(1 / var(--zoom))" }}
              >
                <span className="max-w-44 truncate py-1">{nameOf(t)}</span>
              </span>
            )}
            {on && !drag && (
              <>
                <span
                  data-color="blue"
                  className="pointer-events-none absolute -inset-0.5 bg-transparent"
                >
                  <Grips />
                </span>
                <span
                  role="separator"
                  data-color="blue"
                  aria-label="Drag to change the width"
                  aria-orientation="vertical"
                  onPointerDown={e => resize(e, t)}
                  className="absolute inset-y-0 left-full z-20 grid [width:calc(16px/var(--zoom))] -translate-x-1/2 cursor-ew-resize touch-none place-items-center bg-transparent"
                >
                  <span className="bg-card border-primary [height:calc(22px/var(--zoom))] [width:calc(7px/var(--zoom))] border-[calc(1.5px/var(--zoom))]" />
                  {sizing && (
                    <span
                      className={cn(tag, "absolute top-1/2 left-full origin-left")}
                      style={{ transform: "translateY(-50%) scale(calc(1 / var(--zoom)))" }}
                    >
                      {t.w} of 12
                    </span>
                  )}
                </span>
                <div
                  role="toolbar"
                  data-color="blue"
                  aria-label={nameOf(t)}
                  // In the right half of the page it lines up with the right edge of the card.
                  ref={el => {
                    const card = el?.parentElement;
                    const page = card?.parentElement;
                    if (card && page)
                      el.toggleAttribute(
                        "data-end",
                        card.offsetLeft + card.offsetWidth / 2 > page.offsetWidth / 2,
                      );
                  }}
                  className={cn(
                    tag,
                    "absolute -left-0.5 z-20 gap-0.5 pr-0 data-end:-right-0.5 data-end:left-auto",
                    below
                      ? "top-full mt-[calc(6px/var(--zoom))] origin-top-left data-end:origin-top-right"
                      : "bottom-full mb-[calc(6px/var(--zoom))] data-end:origin-bottom-right",
                  )}
                  style={{ scale: "calc(1 / var(--zoom))" }}
                >
                  <span
                    onPointerDown={e => start(e, t)}
                    className="mr-1 max-w-36 cursor-grab touch-none truncate py-1"
                  >
                    {nameOf(t)}
                  </span>
                  <button
                    type="button"
                    aria-label="Move left"
                    title="Move left"
                    disabled={!at}
                    onClick={() => onMove(t.id, -1)}
                    className={tool}
                  >
                    <PikaIcon icon={ArrowLeftIcon} size={13} />
                  </button>
                  <button
                    type="button"
                    aria-label="Move right"
                    title="Move right"
                    disabled={at === doc.tiles.length - 1}
                    onClick={() => onMove(t.id, 1)}
                    className={tool}
                  >
                    <PikaIcon icon={ArrowRightIcon} size={13} />
                  </button>
                  <button
                    type="button"
                    aria-label="Duplicate"
                    title="Duplicate"
                    onClick={() => onCopy(t.id)}
                    className={tool}
                  >
                    <PikaIcon icon={CopyIcon} size={13} />
                  </button>
                  <button
                    type="button"
                    aria-label="Delete"
                    title="Delete"
                    onClick={() => onRemove(t.id)}
                    className={tool}
                  >
                    <PikaIcon icon={DeleteDustbin01Icon} size={13} />
                  </button>
                </div>
              </>
            )}
          </div>
        );
      }}
    >
      {(sizing || drag) && (
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 grid grid-cols-12 gap-(--gap) @max-5xl:hidden"
        >
          {Array.from({ length: 12 }, (_, i) => (
            <span key={i} className="bg-primary/5 border-primary/20 border-x" />
          ))}
        </div>
      )}
      <Regions grid={grid} doc={doc} picked={drag ? null : picked} onPick={onPick} />
      {!tiles.length && (
        <div className="border-input text-muted-foreground col-span-full flex min-h-96 flex-col items-center justify-center gap-3 rounded-lg border border-dashed p-8 text-center text-[15px]">
          <Mascot outfit="builder" className="w-12" />
          <p className="text-foreground font-medium">No cards yet</p>
          <p className="max-w-72">Pick a card in the Add panel, or drag one to this place.</p>
        </div>
      )}
    </Screen>
  );
}

/** The card in the hand, drawn above everything else. */
export function Ghost({
  drag,
  doc,
  ref,
}: {
  drag: Drag;
  doc: Doc;
  ref: React.Ref<HTMLDivElement>;
}) {
  return (
    <div ref={ref} aria-hidden className="pointer-events-none fixed top-0 left-0 z-50" inert>
      <div
        className={cn("origin-top-left bg-transparent", doc.dark ? "dark" : "light")}
        data-color={doc.color}
        data-corner={doc.corner}
        data-font={doc.font}
        data-cards={doc.cards}
        style={{ width: drag.width, scale: drag.scale }}
      >
        <div className="bg-background shadow-float rounded-xl opacity-90">
          <Piece tile={drag.tile} />
        </div>
      </div>
    </div>
  );
}
