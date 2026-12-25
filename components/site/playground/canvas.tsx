"use client";

import * as React from "react";
import { PikaIcon } from "@pikaicons/react";
import { CopyIcon, DeleteDustbin01Icon, MinusIcon, PlusIcon } from "@pikaicons/core-free";
import { kinds } from "@/config/playground";
import type { Doc, Tile } from "@/lib/playground";
import { cn } from "@/lib/utils";
import { useWidth } from "@/components/dashlet/chart";
import { Mascot } from "@/components/dashlet/mascot";
import type { Drag, useDrag } from "@/components/site/playground/drag";
import { Piece, Screen } from "@/components/site/playground/screen";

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

/** The document as a card of its own height, drawn smaller when it does not fit. */
export function Fit({
  width,
  children,
  className,
}: {
  width: number;
  children: React.ReactNode;
  className?: string;
}) {
  const [box, room] = useWidth(1000);
  const sheet = React.useRef<HTMLDivElement>(null);
  const [height, setHeight] = React.useState(800);
  React.useEffect(() => {
    const watch = new ResizeObserver(([e]) => setHeight(e.contentRect.height));
    watch.observe(sheet.current!);
    return () => watch.disconnect();
  }, []);
  const scale = Math.min(1, room / width);
  return (
    <div ref={box} className={className}>
      <div className="mx-auto" style={{ width: width * scale, height: height * scale }}>
        <div
          ref={sheet}
          className="origin-top-left"
          style={{ width, transform: `scale(${scale})`, "--zoom": scale } as React.CSSProperties}
        >
          {children}
        </div>
      </div>
    </div>
  );
}

/** Dash stands on the card that is being changed and walks or jumps to the next one. */
function Walker({
  grid,
  to,
  tiles,
  hint,
}: {
  grid: React.RefObject<HTMLDivElement | null>;
  to: string | undefined;
  tiles: Tile[];
  hint: boolean;
}) {
  const outer = React.useRef<HTMLDivElement>(null);
  const inner = React.useRef<HTMLDivElement>(null);
  const at = React.useRef<{ x: number; y: number } | null>(null);
  const [running, setRunning] = React.useState(false);
  React.useLayoutEffect(() => {
    const card = grid.current?.querySelector<HTMLElement>(`[data-tile="${to}"]`);
    if (!card) return;
    const next = {
      x: Math.round(card.offsetLeft + Math.max(card.offsetWidth * 0.62, card.offsetWidth - 230)),
      y: card.offsetTop,
    };
    const from = at.current;
    at.current = next;
    outer.current!.style.translate = `${next.x}px ${next.y}px`;
    if (!from || (from.x === next.x && from.y === next.y)) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const [dx, dy] = [from.x - next.x, from.y - next.y];
    const duration = Math.min(1100, 260 + Math.hypot(dx, dy) * 0.9);
    const high = Math.min(dy, 0) - (dy ? 46 : 0);
    inner.current!.style.setProperty("--face", dx > 0 ? "-1" : "1");
    const walk = outer.current!.animate(
      { transform: [`translateX(${dx}px)`, "none"] },
      { duration, easing: "linear" },
    );
    inner.current!.animate(
      { transform: [`translateY(${dy}px)`, `translateY(${high}px)`, "none"] },
      { duration, easing: dy ? "cubic-bezier(.3,0,.7,1)" : "linear" },
    );
    walk.ready.then(
      () => setRunning(true),
      () => {},
    );
    walk.onfinish = () => setRunning(false);
    return () => walk.cancel();
  }, [grid, to, tiles]);
  return (
    <div ref={outer} className="pointer-events-none absolute top-0 left-0 z-30 w-11" hidden={!to}>
      <div ref={inner} className="absolute bottom-0 left-0 w-full">
        <div className="scale-x-(--face,1)">
          <Mascot outfit="builder" running={running} className="pointer-events-auto w-full" />
        </div>
        {hint && (
          <p
            className="bg-foreground text-background absolute bottom-full left-1/2 mb-4 w-max origin-bottom-left rounded-lg rounded-bl-none px-3 py-2 text-[13px]"
            style={{ scale: "calc(1 / var(--zoom))" }}
          >
            Press a card to change it. Drag it to move it.
          </p>
        )}
      </div>
    </div>
  );
}

const tool =
  "grid size-8 place-items-center rounded-sm hover:bg-white/16 disabled:opacity-40 focus-visible:outline-white";

/** The canvas while building: every card can be picked, moved and made wider. */
export function Canvas({
  doc,
  grid,
  dragging,
  picked,
  hot,
  hint,
  onPick,
  onHot,
  onWidth,
  onCopy,
  onRemove,
}: {
  doc: Doc;
  grid: React.RefObject<HTMLDivElement | null>;
  dragging: ReturnType<typeof useDrag>;
  picked: string | null;
  /** The card whose code is under the pointer. */
  hot: string | null;
  hint: boolean;
  onPick: (id: string | null) => void;
  onHot: (id: string | null) => void;
  onWidth: (id: string, w: number) => void;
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

  return (
    <div
      onClickCapture={e => {
        // The frame around the cards is a picture. Pressing it shows its settings.
        if ((e.target as Element).closest("[data-tile]")) return;
        e.preventDefault();
        onPick(null);
      }}
      className="bg-background shadow-float overflow-hidden rounded-xl"
    >
      <Screen
        doc={shown}
        grid={grid}
        className="min-h-[640px]"
        wrap={(t, className, piece) => {
          const on = t.id === picked;
          const lifted = drag?.tile.id === t.id;
          return (
            <div
              data-tile={t.id}
              onPointerEnter={() => onHot(t.id)}
              onPointerLeave={() => onHot(null)}
              className={cn(className, "group/tile relative grid min-w-0", on && "z-20")}
            >
              {lifted ? (
                <div
                  className="border-primary bg-primary/6 rounded-xl border-2 border-dashed"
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
                className={cn(
                  "outline-primary absolute -inset-1.5 cursor-grab rounded-2xl outline-0 outline-solid active:cursor-grabbing",
                  "hover:outline-[calc(1.5px/var(--zoom))] focus-visible:outline-[calc(2.5px/var(--zoom))]",
                  hot === t.id && "bg-primary/5 outline-[calc(1.5px/var(--zoom))]",
                  on && "outline-[calc(2.5px/var(--zoom))]",
                  drag && "outline-0!",
                )}
              />
              {on && !drag && (
                <>
                  <span
                    role="separator"
                    aria-label="Drag to change the width"
                    aria-orientation="vertical"
                    onPointerDown={e => resize(e, t)}
                    className="absolute top-1/2 -right-1.5 grid h-16 w-6 translate-x-1/2 -translate-y-1/2 cursor-ew-resize touch-none place-items-center"
                  >
                    <span className="bg-primary h-10 w-2 rounded-full ring-2 ring-(--background)" />
                  </span>
                  <div
                    role="toolbar"
                    aria-label={nameOf(t)}
                    className="bg-foreground text-background shadow-float absolute top-full left-1/2 z-10 mt-3 flex origin-top items-center gap-0.5 rounded-lg p-1 text-[13px]"
                    style={{ transform: "translateX(-50%) scale(calc(1 / var(--zoom)))" }}
                  >
                    <button
                      type="button"
                      aria-label="Drag to move"
                      onPointerDown={e => start(e, t)}
                      className={cn(tool, "cursor-grab touch-none")}
                    >
                      <span className="grid grid-cols-2 gap-[3px]">
                        {Array.from({ length: 6 }, (_, i) => (
                          <span key={i} className="size-[3px] rounded-full bg-current" />
                        ))}
                      </span>
                    </button>
                    <button
                      type="button"
                      aria-label="Narrower"
                      disabled={t.w <= 2}
                      onClick={() => onWidth(t.id, t.w - 1)}
                      className={tool}
                    >
                      <PikaIcon icon={MinusIcon} size={14} />
                    </button>
                    <span className="font-figure min-w-13 text-center text-xs" aria-hidden>
                      {t.w} of 12
                    </span>
                    <button
                      type="button"
                      aria-label="Wider"
                      disabled={t.w >= 12}
                      onClick={() => onWidth(t.id, t.w + 1)}
                      className={tool}
                    >
                      <PikaIcon icon={PlusIcon} size={14} />
                    </button>
                    <span className="mx-1 h-4 w-px bg-current opacity-25" />
                    <button
                      type="button"
                      aria-label="Duplicate"
                      onClick={() => onCopy(t.id)}
                      className={tool}
                    >
                      <PikaIcon icon={CopyIcon} size={14} />
                    </button>
                    <button
                      type="button"
                      aria-label="Remove"
                      onClick={() => onRemove(t.id)}
                      className={tool}
                    >
                      <PikaIcon icon={DeleteDustbin01Icon} size={14} />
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
            className="absolute inset-0 -z-0 grid grid-cols-12 gap-4 @max-5xl:hidden"
          >
            {Array.from({ length: 12 }, (_, i) => (
              <span key={i} className="bg-primary/5 rounded-md" />
            ))}
          </div>
        )}
        {tiles.length ? (
          !drag && (
            <Walker grid={grid} to={picked ?? tiles[0].id} tiles={tiles} hint={hint && !picked} />
          )
        ) : (
          <div className="border-input text-muted-foreground col-span-full flex min-h-96 flex-col items-center justify-center gap-4 rounded-xl border-2 border-dashed p-8 text-center">
            <Mascot outfit="builder" className="w-16" />
            <p className="max-w-64 text-[15px]">
              An empty dashboard. Drag a part here, or press one on the shelf.
            </p>
          </div>
        )}
      </Screen>
    </div>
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
        className={cn("origin-top-left rotate-[1.2deg] bg-transparent", doc.dark && "dark")}
        data-color={doc.color}
        data-font={doc.font}
        data-cards={doc.cards}
        style={{ width: drag.width, scale: drag.scale }}
      >
        <div className="bg-background shadow-float rounded-xl opacity-95">
          <Piece tile={drag.tile} />
        </div>
      </div>
    </div>
  );
}
