"use client";

import * as React from "react";
import { PikaIcon } from "@pikaicons/react";
import {
  CodeIcon,
  GridDashboard02Icon,
  LinkChainHorizontalIcon,
  MoonIcon,
  MultipleCrossCancelIcon,
  PencilEditIcon,
  PlayCircleIcon,
  PlusIcon,
  SunIcon,
} from "@pikaicons/core-free";
import { kinds, type KindName } from "@/config/playground";
import { clean, fromLink, newTile, toLink, type Doc, type Tile } from "@/lib/playground";
import { cn } from "@/lib/utils";
import { Button } from "@/components/dashlet/button";
import { Segmented } from "@/components/dashlet/segmented";
import { Canvas, Fit, Ghost, isRegion, nameOf, regions } from "@/components/site/playground/canvas";
import { useDrag } from "@/components/site/playground/drag";
import { iconNames } from "@/components/site/playground/icons";
import { DashboardForm, RegionForm, TileForm } from "@/components/site/playground/inspector";
import { Layers } from "@/components/site/playground/layers";
import { Run } from "@/components/site/playground/run";
import { icon } from "@/components/site/playground/screen";
import { Shelf } from "@/components/site/playground/shelf";
import { first, Starts } from "@/components/site/playground/starts";
import { Take } from "@/components/site/playground/take";
import { DevicePicker, type Device } from "@/components/site/window";

const saved = () => {
  try {
    return clean(JSON.parse(localStorage.playground), iconNames);
  } catch {
    return null;
  }
};
const freeId = (tiles: Tile[]) => {
  let n = tiles.length + 1;
  while (tiles.some(t => t.id === `t${n}`)) n++;
  return `t${n}`;
};

/** The document with everything that can be undone. Quick changes to one thing count as one step. */
function useHistory() {
  const [all, set] = React.useState({
    past: [] as Doc[],
    doc: first,
    next: [] as Doc[],
    tag: "",
    at: 0,
  });
  const change = React.useCallback((to: Doc | ((d: Doc) => Doc), tag = "") => {
    const at = Date.now();
    set(s => {
      const doc = typeof to === "function" ? to(s.doc) : to;
      if (doc === s.doc) return s;
      const same = tag && tag === s.tag && at - s.at < 1200;
      return { past: same ? s.past : [...s.past.slice(-99), s.doc], doc, next: [], tag, at };
    });
  }, []);
  /** Shows a document without a step to undo. */
  const open = React.useCallback(
    (doc: Doc) => set({ past: [], doc, next: [], tag: "", at: 0 }),
    [],
  );
  const undo = React.useCallback(
    () =>
      set(s =>
        s.past.length
          ? {
              past: s.past.slice(0, -1),
              doc: s.past.at(-1)!,
              next: [s.doc, ...s.next],
              tag: "",
              at: 0,
            }
          : s,
      ),
    [],
  );
  const redo = React.useCallback(
    () =>
      set(s =>
        s.next.length
          ? { past: [...s.past, s.doc], doc: s.next[0], next: s.next.slice(1), tag: "", at: 0 }
          : s,
      ),
    [],
  );
  return { ...all, change, open, undo, redo };
}

/* Beside the canvas on a wide screen, over it on a tablet, and a sheet from below on a phone. */
const panel =
  "bg-card z-30 flex min-h-0 flex-col max-[1100px]:absolute max-[1100px]:shadow-float max-[1100px]:transition-[translate,visibility] max-[1100px]:duration-180 motion-reduce:transition-none max-[700px]:inset-x-0 max-[700px]:bottom-0 max-[700px]:h-[62%] max-[700px]:rounded-t-2xl min-[700px]:inset-y-0 min-[1100px]:shrink-0";
const shut = "max-[1100px]:invisible max-[700px]:translate-y-full";

const Back = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 16 16" aria-hidden className={className}>
    <path
      d="M5.5 3 2.5 6l3 3M3 6h6.5a3.5 3.5 0 0 1 0 7H6"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export function Workspace() {
  const { past, doc, next, change, open, undo, redo } = useHistory();
  const [ready, setReady] = React.useState(false);
  /** A card, a part of the frame, or nothing. */
  const [chosen, setPicked] = React.useState<string | null>(null);
  const [preview, setPreview] = React.useState(false);
  const [tab, setTab] = React.useState<"add" | "layers">("add");
  /** The panel that is open where there is no room for both beside the canvas. */
  const [side, setSide] = React.useState<"left" | "right" | null>(null);
  const [code, setCode] = React.useState(false);
  const [device, setDevice] = React.useState<Device>("1360");
  const [note, setNote] = React.useState("");
  const grid = React.useRef<HTMLDivElement>(null);
  const area = React.useRef<HTMLDivElement>(null);
  const ghost = React.useRef<HTMLDivElement>(null);
  const tile = doc.tiles.find(t => t.id === chosen);
  // An undo can take away the card that was picked.
  const picked = tile || isRegion(chosen) ? chosen : null;
  const calm = React.useDeferredValue(doc);

  const say = React.useCallback((text: string) => setNote(text), []);
  React.useEffect(() => {
    if (!note) return;
    const timer = setTimeout(() => setNote(""), 3200);
    return () => clearTimeout(timer);
  }, [note]);

  const show = (id: string) =>
    requestAnimationFrame(() => {
      const el = grid.current?.querySelector<HTMLElement>(
        `[data-tile="${id}"], [data-region="${id}"]`,
      );
      el?.scrollIntoView({
        block: "nearest",
        behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
      });
      return el;
    });
  const focus = (id: string) =>
    requestAnimationFrame(() =>
      grid.current
        ?.querySelector<HTMLElement>(`[data-tile="${id}"] > button`)
        ?.focus({ preventScroll: true }),
    );

  const edit = (c: Partial<Doc>) => change(d => ({ ...d, ...c }), Object.keys(c)[0]);
  const setTiles = (to: (tiles: Tile[]) => Tile[], tag?: string) =>
    change(d => ({ ...d, tiles: to(d.tiles) }), tag);
  const put = (t: Tile, index: number) => {
    setTiles(tiles => tiles.filter(o => o.id !== t.id).toSpliced(index, 0, t));
    setPicked(t.id);
    if (!doc.tiles.some(o => o.id === t.id)) say(`${kinds[t.kind].title} added`);
    show(t.id);
    focus(t.id);
  };
  const add = (kind: KindName) => {
    const at = doc.tiles.findIndex(t => t.id === picked);
    put(newTile(kind, freeId(doc.tiles)), at < 0 ? doc.tiles.length : at + 1);
    setSide(null);
  };
  const setW = (id: string, w: number) =>
    setTiles(
      tiles => tiles.map(t => (t.id === id ? { ...t, w: Math.min(12, Math.max(2, w)) } : t)),
      `w${id}`,
    );
  const move = (id: string, by: number) => {
    const from = doc.tiles.findIndex(t => t.id === id);
    const to = Math.min(doc.tiles.length - 1, Math.max(0, from + by));
    if (to === from) return;
    const t = doc.tiles[from];
    setTiles(tiles => tiles.filter(o => o.id !== id).toSpliced(to, 0, t), `m${id}`);
    say(`${nameOf(t)} is now ${to + 1} of ${doc.tiles.length}`);
    show(id);
  };
  const copy = (id: string) => {
    const at = doc.tiles.findIndex(t => t.id === id);
    put({ ...structuredClone(doc.tiles[at]), id: freeId(doc.tiles) }, at + 1);
  };
  const remove = (id: string) => {
    const at = doc.tiles.findIndex(t => t.id === id);
    const near = doc.tiles[at + 1] ?? doc.tiles[at - 1];
    setTiles(tiles => tiles.filter(t => t.id !== id));
    setPicked(near?.id ?? null);
    if (near) focus(near.id);
    say(`${nameOf(doc.tiles[at])} removed. Undo brings it back.`);
  };
  const dragging = useDrag({ grid, area, ghost, tiles: doc.tiles, onDrop: put, onResize: setW });

  const load = (to: Doc, text: string) => {
    change(to);
    setPicked(null);
    setPreview(false);
    area.current?.scrollTo({ top: 0 });
    say(text);
  };

  /* A link can hold a whole dashboard (#d=) or one part to add (#add=). */
  React.useEffect(() => {
    const start = async (e?: Event) => {
      const hash = new URLSearchParams(location.hash.slice(1));
      const mine = e ? null : saved();
      if (mine) open(mine);
      // Someone who works in the dark starts there.
      else if (!e && document.documentElement.classList.contains("dark"))
        open({ ...first, dark: true });
      const link = hash.get("d");
      if (link) {
        const shared = clean(await fromLink(link).catch(() => null), iconNames);
        if (shared) change(shared, "link");
        say(
          shared
            ? "Opened from a link. Undo brings yours back."
            : "This link does not hold a dashboard.",
        );
      }
      const part = hash.get("add");
      const kind = (Object.keys(kinds) as KindName[]).find(
        k => k === part || kinds[k].part === part,
      );
      if (kind) {
        change(d => ({ ...d, tiles: [...d.tiles, newTile(kind, freeId(d.tiles))] }));
        setTimeout(() => {
          const id = [...(grid.current?.querySelectorAll<HTMLElement>("[data-tile]") ?? [])].at(-1)
            ?.dataset.tile;
          if (!id) return;
          setPicked(id);
          show(id);
        }, 300);
        say(`${kinds[kind].title} added`);
      }
      if (location.hash) history.replaceState(null, "", location.pathname);
      if (!e && innerWidth < 700) setDevice("390");
      setReady(true);
    };
    start();
    addEventListener("hashchange", start);
    return () => removeEventListener("hashchange", start);
  }, [change, open, say]);
  React.useEffect(() => {
    if (!ready) return;
    try {
      localStorage.playground = JSON.stringify(doc);
    } catch {
      // The browser keeps nothing, for example in a private window. The page works without.
    }
  }, [doc, ready]);

  const keys = (e: KeyboardEvent) => {
    const at = e.target as HTMLElement;
    if (
      at.closest(
        "input:not([type=radio], [type=checkbox]), textarea, select, dialog, [popover]:popover-open",
      )
    )
      return;
    const mod = e.metaKey || e.ctrlKey;
    const run = (what: () => void) => {
      e.preventDefault();
      what();
    };
    if (mod && e.key.toLowerCase() === "z") return run(e.shiftKey ? redo : undo);
    if (e.key === "Escape" && preview) return run(() => setPreview(false));
    if (preview) return;
    if (mod && e.key.toLowerCase() === "d" && tile) return run(() => copy(tile.id));
    if (mod || !(at === document.body || grid.current?.contains(at))) return;
    if (e.key === "Escape" && picked) return run(() => setPicked(null));
    if (!tile) return;
    if (e.key === "Delete" || e.key === "Backspace") return run(() => remove(tile.id));
    const by = { ArrowLeft: -1, ArrowUp: -1, ArrowRight: 1, ArrowDown: 1 }[e.key];
    if (!by) return;
    run(() => {
      if (!e.shiftKey) {
        move(tile.id, by);
        return focus(tile.id);
      }
      const w = Math.min(12, Math.max(2, tile.w + by));
      setW(tile.id, w);
      say(`${nameOf(tile)} is ${w} of 12 wide`);
    });
  };
  const onKeys = React.useEffectEvent(keys);
  React.useEffect(() => {
    const listen = (e: KeyboardEvent) => onKeys(e);
    addEventListener("keydown", listen);
    return () => removeEventListener("keydown", listen);
  }, []);

  const toClipboard = async (what: string | Promise<string>, done: string) => {
    try {
      await navigator.clipboard.writeText(await what);
      say(done);
    } catch {
      say("The browser did not allow copying.");
    }
  };
  const share = () =>
    toClipboard(
      toLink(doc).then(d => `${location.origin}/playground#d=${d}`),
      "Link copied. The dashboard is in the link itself.",
    );

  const close = (
    <Button
      variant="ghost"
      size="icon-sm"
      aria-label="Close the panel"
      onClick={() => setSide(null)}
      className="shrink-0 min-[1100px]:hidden"
    >
      <PikaIcon icon={MultipleCrossCancelIcon} />
    </Button>
  );
  const toggle = (which: "left" | "right") => {
    setPreview(false);
    setSide(side === which ? null : which);
  };
  const title = tile ? nameOf(tile) : isRegion(picked) ? regions[picked] : "Dashboard";
  const take = () => {
    setNote("");
    setCode(true);
  };
  /** The bar at the bottom of a phone. */
  const press = (what: "Add" | "Edit" | "Page" | "Code") => {
    if (what === "Code") return take();
    setPreview(false);
    if (what === "Add") {
      setTab("add");
      return setSide(side === "left" ? null : "left");
    }
    const id = what === "Edit" ? (picked ?? doc.tiles[0]?.id ?? "heading") : null;
    setSide(side === "right" && id === picked ? null : "right");
    setPicked(id);
    if (id) show(id);
  };
  const tabs = [
    { label: "Add", icon: PlusIcon, on: side === "left" },
    { label: "Edit", icon: PencilEditIcon, on: side === "right" && !!picked },
    { label: "Page", icon: GridDashboard02Icon, on: side === "right" && !picked },
    { label: "Code", icon: CodeIcon, on: code },
  ] as const;

  return (
    <div className="flex h-[calc(100dvh-3.75rem-1px)] flex-col overflow-hidden">
      <h1 className="sr-only">Playground: design a dashboard and take its code</h1>
      <div className="bg-card relative z-40 flex h-12 shrink-0 items-center gap-1 border-b px-2 min-[700px]:px-3">
        <label className="hover:bg-accent focus-within:bg-accent focus-within:outline-ring flex h-8 min-w-0 items-center gap-2 rounded-sm px-2 focus-within:outline-2 max-[700px]:flex-1">
          {icon(doc.icon, "size-4 shrink-0 text-primary-text")}
          <input
            aria-label="Name of the dashboard"
            value={doc.name}
            placeholder="Dashboard"
            onChange={e => edit({ name: e.target.value })}
            onKeyDown={e => e.key === "Enter" && e.currentTarget.blur()}
            className="field-sizing-content max-w-44 min-w-12 truncate bg-transparent text-[13px] font-medium outline-none"
          />
        </label>
        <Starts
          onPick={(d, name) => load(structuredClone(d), `${name} opened. Undo brings yours back.`)}
          onEmpty={() => load({ ...doc, tiles: [] }, "All cards removed. Undo brings them back.")}
        />
        <span className="bg-border mx-1 h-4 w-px shrink-0 max-[700px]:hidden" />
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label="Undo"
          title="Undo"
          disabled={!past.length}
          onClick={undo}
        >
          <Back />
        </Button>
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label="Redo"
          title="Redo"
          disabled={!next.length}
          onClick={redo}
        >
          <Back className="-scale-x-100" />
        </Button>
        <div className="flex items-center gap-1 max-[700px]:hidden min-[1100px]:absolute min-[1100px]:left-1/2 min-[1100px]:-translate-x-1/2">
          <DevicePicker value={device} onChange={setDevice} />
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label={doc.dark ? "Show it in light" : "Show it in dark"}
            title={doc.dark ? "Show it in light" : "Show it in dark"}
            onClick={() => edit({ dark: !doc.dark })}
          >
            <PikaIcon icon={doc.dark ? SunIcon : MoonIcon} />
          </Button>
        </div>
        <div className="ml-auto flex items-center gap-1">
          {(["left", "right"] as const).map(s => (
            <Button
              key={s}
              variant="ghost"
              size="icon-sm"
              aria-label={s === "left" ? "Cards and layers" : "Settings"}
              title={s === "left" ? "Cards and layers" : "Settings"}
              aria-expanded={side === s}
              onClick={() => toggle(s)}
              className="aria-expanded:bg-accent max-[700px]:hidden min-[1100px]:hidden"
            >
              <PikaIcon icon={s === "left" ? PlusIcon : PencilEditIcon} />
            </Button>
          ))}
          <Button
            variant="ghost"
            size="sm"
            aria-pressed={preview}
            onClick={() => {
              setPreview(!preview);
              setSide(null);
            }}
            className="aria-pressed:bg-accent"
          >
            <PikaIcon icon={preview ? PencilEditIcon : PlayCircleIcon} />
            <span className="max-[1100px]:sr-only">{preview ? "Back to editing" : "Preview"}</span>
          </Button>
          <Button variant="ghost" size="sm" onClick={share}>
            <PikaIcon icon={LinkChainHorizontalIcon} />
            <span className="max-[1100px]:sr-only">Share</span>
          </Button>
          <Button size="sm" onClick={take} className="ml-1 max-[700px]:hidden">
            Get the code
          </Button>
        </div>
      </div>

      <div className="relative flex min-h-0 flex-1 overflow-hidden">
        <aside
          aria-label="Cards and layers"
          className={cn(
            panel,
            "min-[700px]:left-0 min-[700px]:w-66 min-[700px]:border-r",
            (side !== "left" || dragging.drag) && [
              shut,
              "min-[700px]:max-[1100px]:-translate-x-full",
            ],
            preview && "min-[1100px]:hidden",
          )}
        >
          <div className="flex h-11 shrink-0 items-center gap-2 border-b px-3">
            <Segmented
              label="Panel"
              options={[
                { value: "add", label: "Add" },
                { value: "layers", label: "Layers" },
              ]}
              value={tab}
              onChange={setTab}
              className="flex flex-1"
            />
            {close}
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain" hidden={tab !== "add"}>
            <Shelf
              doc={calm}
              onAdd={add}
              onDrag={(e, kind) =>
                !preview && dragging.start(e, newTile(kind, freeId(doc.tiles)), true)
              }
            />
          </div>
          {tab === "layers" && (
            <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
              <Layers
                doc={doc}
                picked={picked}
                onPick={id => {
                  setPicked(id);
                  show(id);
                }}
                onMove={move}
                onChange={edit}
              />
            </div>
          )}
        </aside>

        <div
          ref={area}
          onClick={e => {
            if (!preview && !(e.target as Element).closest("[data-tile], [data-region]"))
              setPicked(null);
          }}
          className={cn(
            "bg-tray pixels relative min-h-0 min-w-0 flex-1 transition-opacity duration-150 [--fade-at:70dvh] [--fade:var(--tray)] motion-reduce:transition-none",
            preview ? "overflow-hidden" : "overflow-x-hidden overflow-y-auto",
            !ready && "opacity-0",
          )}
        >
          {preview ? (
            <Run doc={doc} width={Number(device)} />
          ) : (
            <Fit
              width={Number(device)}
              doc={doc}
              className="px-3 pt-4 pb-10 min-[700px]:px-6 min-[700px]:pt-6"
            >
              <Canvas
                doc={doc}
                grid={grid}
                dragging={dragging}
                picked={picked}
                onPick={setPicked}
                onMove={move}
                onCopy={copy}
                onRemove={remove}
              />
            </Fit>
          )}
        </div>

        <aside
          aria-label={`Settings: ${title}`}
          className={cn(
            panel,
            "min-[700px]:right-0 min-[700px]:w-74 min-[700px]:border-l",
            (side !== "right" || dragging.drag) && [
              shut,
              "min-[700px]:max-[1100px]:translate-x-full",
            ],
            preview && "min-[1100px]:hidden",
          )}
        >
          <div className="absolute top-2.5 right-2 z-10">{close}</div>
          <div
            // A new selection starts at the top of its form.
            key={picked ?? "dashboard"}
            className="min-h-0 flex-1 overflow-y-auto overscroll-contain"
          >
            {tile ? (
              <TileForm
                tile={tile}
                onChange={t => setTiles(all => all.map(o => (o.id === t.id ? t : o)), `e${t.id}`)}
              />
            ) : isRegion(picked) ? (
              <RegionForm region={picked} doc={doc} onChange={edit} />
            ) : (
              <DashboardForm doc={doc} onChange={edit} onPick={setPicked} />
            )}
          </div>
        </aside>

        <p
          role="status"
          className={cn(
            "bg-foreground text-background shadow-float pointer-events-none absolute bottom-4 left-1/2 z-40 w-max max-w-[calc(100%-2rem)] -translate-x-1/2 rounded-md px-3 py-2 text-[13px] transition-opacity duration-150",
            !note && "opacity-0",
          )}
        >
          {note}
        </p>
      </div>

      {/* The same things as thumb-sized buttons on a phone. */}
      <nav
        aria-label="Panels"
        className="bg-card relative z-40 grid shrink-0 grid-cols-4 border-t min-[700px]:hidden"
      >
        {tabs.map(t => (
          <button
            key={t.label}
            type="button"
            aria-pressed={t.on}
            onClick={() => press(t.label)}
            className="text-muted-foreground aria-pressed:text-primary-text flex h-14 flex-col items-center justify-center gap-1 text-[11px]"
          >
            <PikaIcon icon={t.icon} size={20} /> {t.label}
          </button>
        ))}
      </nav>
      <Take
        open={code}
        doc={doc}
        picked={picked}
        note={note}
        onClose={() => setCode(false)}
        onPick={id => {
          setPicked(id);
          show(id);
        }}
        onCopy={toClipboard}
      />
      {dragging.drag && <Ghost ref={ghost} drag={dragging.drag} doc={doc} />}
    </div>
  );
}
