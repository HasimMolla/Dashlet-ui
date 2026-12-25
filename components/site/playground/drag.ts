import * as React from "react";
import type { Tile } from "@/lib/playground";

export interface Drag {
  tile: Tile;
  /** Comes from the shelf, so it has no place yet. */
  fresh: boolean;
  /** Place among the tiles, or null while it is outside of the canvas. */
  index: number | null;
  /** Size in pixels of the canvas, and how large the canvas is drawn. */
  width: number;
  height: number;
  scale: number;
}

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

/** Columns a tile takes: all twelve on a desktop, six on a tablet, one on a phone. The same as `spans`. */
const spanAt = (w: number, cols: number) =>
  cols === 12 ? w : cols === 6 ? (w <= 2 ? 2 : w <= 4 ? 3 : 6) : cols;

/** Where every tile ends up when they flow into rows from left to right. */
export function flow(sizes: { span: number; h: number }[], cols: number, col: number, gap: number) {
  let [at, y, row] = [0, 0, 0];
  return sizes.map(({ span, h }) => {
    if (at + span > cols) [at, y, row] = [0, y + row + gap, 0];
    const place = { x: at * (col + gap), y };
    at += span;
    row = Math.max(row, h);
    return place;
  });
}

const tileIn = (grid: HTMLElement, id: string) =>
  grid.querySelector<HTMLElement>(`[data-tile="${id}"]`);

function measure(grid: HTMLElement) {
  const style = getComputedStyle(grid);
  const cols = style.gridTemplateColumns.split(" ").length;
  const gap = parseFloat(style.columnGap) || 0;
  return {
    cols,
    gap,
    col: (grid.offsetWidth - gap * (cols - 1)) / cols,
    scale: grid.getBoundingClientRect().width / grid.offsetWidth || 1,
  };
}

const ends = ["pointerup", "pointercancel", "keydown"] as const;
/** Follows the pointer until it is let go. Escape gives up. */
export function follow(move: (e: PointerEvent) => void, end: (dropped: boolean) => void) {
  const stop = (e: Event) => {
    if (e instanceof KeyboardEvent) {
      if (e.key !== "Escape") return;
      e.stopPropagation();
    }
    removeEventListener("pointermove", move);
    ends.forEach(type => removeEventListener(type, stop, true));
    end(e.type === "pointerup");
  };
  addEventListener("pointermove", move);
  ends.forEach(type => addEventListener(type, stop, true));
}

/** One tile in the hand, from the first movement until it is dropped. */
function carry(
  e: React.PointerEvent<HTMLElement>,
  { tile, fresh, tiles }: { tile: Tile; fresh: boolean; tiles: Tile[] },
  el: HTMLElement,
  area: HTMLElement,
  show: (at: { x: number; y: number }, drag?: Drag) => void,
  done: (landed: { index: number; x: number; y: number } | null) => void,
) {
  const from = { x: e.clientX, y: e.clientY };
  const box = e.currentTarget.getBoundingClientRect();
  let last = e.nativeEvent;
  let now: Drag | null = null;
  let timer = 0;
  let grab = { x: 0, y: 0 };
  let places: (i: number) => { x: number; y: number };

  const begin = () => {
    const { cols, gap, col, scale } = measure(el);
    const others = tiles.filter(t => t.id !== tile.id);
    // Without stretching, so that a short card in a tall row counts with its own height.
    el.style.alignItems = "start";
    const sizes = others.map(t => ({
      span: spanAt(t.w, cols),
      h: tileIn(el, t.id)?.offsetHeight ?? 0,
    }));
    const height = tileIn(el, tile.id)?.offsetHeight ?? 220;
    el.style.alignItems = "";
    const own = { span: spanAt(tile.w, cols), h: height };
    const width = own.span * (col + gap) - gap;
    grab = fresh
      ? { x: (width / 2) * scale, y: 28 * scale }
      : { x: from.x - box.x, y: from.y - box.y };
    places = i => flow(sizes.toSpliced(i, 0, own), cols, col, gap)[i];
    document.body.style.cursor = "grabbing";
    timer = window.setInterval(() => {
      const a = area.getBoundingClientRect();
      if (last.clientX < a.x) return;
      const by = last.clientY < a.y + 48 ? -14 : last.clientY > a.bottom - 48 ? 14 : 0;
      if (!by) return;
      area.scrollTop += by;
      update();
    }, 16);
    return { tile, fresh, index: -1, width, height, scale };
  };
  /** The place among the others whose corner is nearest to the corner of the tile. */
  const find = () => {
    const r = el.getBoundingClientRect();
    const a = area.getBoundingClientRect();
    const x = (last.clientX - grab.x - r.x) / now!.scale;
    const y = (last.clientY - grab.y - r.y) / now!.scale;
    const inside =
      last.clientX > a.x && last.clientX < a.right && last.clientY > a.y && last.clientY < a.bottom;
    if (!inside) return { index: null, x, y };
    const away = Array.from({ length: tiles.length + (fresh ? 1 : 0) }, (_, i) => {
      const p = places(i);
      return Math.hypot(p.x - x, p.y - y);
    });
    return { index: away.indexOf(Math.min(...away)), x, y };
  };
  const update = () => {
    const { index } = find();
    const changed = index !== now!.index;
    if (changed) now = { ...now!, index };
    show({ x: last.clientX - grab.x, y: last.clientY - grab.y }, changed ? now! : undefined);
  };
  follow(
    e => {
      last = e;
      if (!now && Math.hypot(e.clientX - from.x, e.clientY - from.y) < 6) return;
      now ??= begin();
      update();
    },
    dropped => {
      if (!now) return;
      clearInterval(timer);
      document.body.style.cursor = "";
      const { index, x, y } = find();
      done(dropped && index !== null ? { index, x, y } : null);
      // The browser sends a click after a drag. It must not press what lies under the pointer.
      const stop = (e: Event) => {
        e.stopPropagation();
        e.preventDefault();
      };
      addEventListener("click", stop, true);
      setTimeout(() => removeEventListener("click", stop, true));
    },
  );
}

/** Moving tiles with a pointer, from the shelf or on the canvas, and changing their width. */
export function useDrag({
  grid,
  area,
  ghost,
  tiles,
  onDrop,
  onResize,
}: {
  grid: React.RefObject<HTMLDivElement | null>;
  /** The part of the screen where a tile can be dropped. It scrolls. */
  area: React.RefObject<HTMLDivElement | null>;
  /** The tile in the hand. */
  ghost: React.RefObject<HTMLDivElement | null>;
  tiles: Tile[];
  onDrop: (tile: Tile, index: number) => void;
  onResize: (id: string, w: number) => void;
}) {
  const [drag, setDrag] = React.useState<Drag | null>(null);
  const [sizing, setSizing] = React.useState(false);
  const hand = React.useRef({ x: 0, y: 0 });
  /** Where a tile was let go, so that it can glide into its place from there. */
  const landed = React.useRef<{ id: string; x: number; y: number } | null>(null);
  const before = React.useRef<Map<string, { x: number; y: number }> | null>(null);

  const place = () =>
    ghost.current?.style.setProperty("translate", `${hand.current.x}px ${hand.current.y}px`);
  React.useLayoutEffect(place);

  // Tiles glide to a new place instead of jumping there.
  React.useLayoutEffect(() => {
    const now = new Map<string, { x: number; y: number }>();
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    for (const el of grid.current?.querySelectorAll<HTMLElement>("[data-tile]") ?? []) {
      const id = el.dataset.tile!;
      const to = { x: el.offsetLeft, y: el.offsetTop };
      now.set(id, to);
      if (still || !before.current) continue;
      const hold = landed.current?.id === id ? landed.current : undefined;
      const from = hold ?? before.current.get(id);
      if (!from) {
        el.animate({ opacity: [0, 1], scale: [0.94, 1] }, { duration: 220, easing: "ease-out" });
        continue;
      }
      if (from.x === to.x && from.y === to.y) continue;
      const { e, f } = new DOMMatrix(hold ? "none" : getComputedStyle(el).transform);
      el.getAnimations().forEach(a => a.id === "glide" && a.cancel());
      el.animate(
        { transform: [`translate(${from.x + e - to.x}px, ${from.y + f - to.y}px)`, "none"] },
        { id: "glide", duration: 280, easing: "cubic-bezier(.2,.8,.2,1)" },
      );
    }
    before.current = now;
    landed.current = null;
  });

  const start = (e: React.PointerEvent<HTMLElement>, tile: Tile, fresh = false) => {
    if (e.button !== 0 || !grid.current || !area.current) return;
    carry(
      e,
      { tile, fresh, tiles },
      grid.current,
      area.current,
      (at, next) => {
        hand.current = at;
        place();
        if (next) setDrag(next);
      },
      drop => {
        setDrag(null);
        if (!drop) return;
        landed.current = { id: tile.id, x: drop.x, y: drop.y };
        onDrop(tile, drop.index);
      },
    );
  };

  const resize = (e: React.PointerEvent<HTMLElement>, tile: Tile) => {
    e.preventDefault();
    e.stopPropagation();
    const el = grid.current!;
    const { cols, gap, col, scale } = measure(el);
    const left = tileIn(el, tile.id)!.getBoundingClientRect().x;
    document.body.style.cursor = "ew-resize";
    setSizing(true);
    follow(
      e => {
        const n = Math.round(((e.clientX - left) / scale + gap) / (col + gap));
        onResize(tile.id, clamp(Math.round((n * 12) / cols), 2, 12));
      },
      () => {
        document.body.style.cursor = "";
        setSizing(false);
      },
    );
  };

  return { drag, sizing, start, resize };
}
