"use client";

import * as React from "react";
import { PikaIcon } from "@pikaicons/react";
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  CheckTickCircleIcon,
  ChevronDownIcon,
  CodeIcon,
  CopyIcon,
  DownloadBarDownIcon,
  FileIcon,
  GridDashboard02Icon,
  LaptopIcon,
  LayerThreeIcon,
  LinkChainHorizontalIcon,
  MultipleCrossCancelIcon,
  PencilEditIcon,
  PhoneIcon,
  PlayCircleIcon,
  PlusIcon,
  RefreshIcon,
  SparkleAi01Icon,
  TvIcon,
} from "@pikaicons/core-free";
import { colors, fonts, looks } from "@/config/catalog";
import { kinds, type KindName } from "@/config/playground";
import { recipes } from "@/config/recipes";
import { site } from "@/config/site";
import {
  clean,
  fileName,
  fromLink,
  fromRecipe,
  newTile,
  partsNeeded,
  toCode,
  toLink,
  type Doc,
  type Tile,
} from "@/lib/playground";
import { cn } from "@/lib/utils";
import { Button } from "@/components/dashlet/button";
import { Menu } from "@/components/dashlet/menu";
import { Segmented } from "@/components/dashlet/segmented";
import { Apart } from "@/components/site/playground/apart";
import { Canvas, Fit, Ghost, nameOf } from "@/components/site/playground/canvas";
import { useDrag } from "@/components/site/playground/drag";
import { iconNames } from "@/components/site/playground/icons";
import { ScreenForm, TileForm } from "@/components/site/playground/inspector";
import { Run } from "@/components/site/playground/run";
import { icon } from "@/components/site/playground/screen";
import { Shelf } from "@/components/site/playground/shelf";
import { Source } from "@/components/site/playground/source";

type Mode = "build" | "apart" | "run";
type Side = "parts" | "edit" | "screen";
const first = fromRecipe(recipes.bakery);
const saved = () => {
  try {
    return clean(JSON.parse(localStorage.playground), iconNames);
  } catch {
    return null;
  }
};
const pickOne = <T,>(all: readonly T[]) => all[Math.floor(Math.random() * all.length)];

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
  return { ...all, change, undo, redo };
}

export function Workspace() {
  const { past, doc, next, change, undo, redo } = useHistory();
  const [ready, setReady] = React.useState(false);
  const [picked, setPicked] = React.useState<string | null>(null);
  const [hot, setHot] = React.useState<string | null>(null);
  const [fresh, setFresh] = React.useState<string | null>(null);
  const [mode, setMode] = React.useState<Mode>("build");
  const [side, setSide] = React.useState<Side>("parts");
  /** On a phone the sides are sheets that open from below. */
  const [open, setOpen] = React.useState(false);
  const [code, setCode] = React.useState(false);
  const [width, setWidth] = React.useState(1280);
  const [touched, setTouched] = React.useState(false);
  const [note, setNote] = React.useState("");
  const grid = React.useRef<HTMLDivElement>(null);
  const area = React.useRef<HTMLDivElement>(null);
  const ghost = React.useRef<HTMLDivElement>(null);
  const tile = doc.tiles.find(t => t.id === picked);

  const say = React.useCallback((text: string) => setNote(text), []);
  React.useEffect(() => {
    if (!note) return;
    const timer = setTimeout(() => setNote(""), 3200);
    return () => clearTimeout(timer);
  }, [note]);

  const pick = React.useCallback((id: string | null) => {
    setPicked(id);
    setSide(id ? "edit" : "screen");
    if (id) setTouched(true);
  }, []);
  const show = (id: string) =>
    requestAnimationFrame(() => {
      const el = grid.current?.querySelector<HTMLElement>(`[data-tile="${id}"]`);
      el?.scrollIntoView({ block: "nearest", behavior: "smooth" });
      el?.querySelector<HTMLElement>(":scope > button")?.focus({ preventScroll: true });
    });

  const setTiles = React.useCallback(
    (to: (tiles: Tile[]) => Tile[], tag?: string) =>
      change(d => ({ ...d, tiles: to(d.tiles) }), tag),
    [change],
  );
  const freeId = (tiles: Tile[]) => {
    let n = tiles.length + 1;
    while (tiles.some(t => t.id === `t${n}`)) n++;
    return `t${n}`;
  };
  const put = (t: Tile, index: number) => {
    setTiles(tiles => tiles.filter(o => o.id !== t.id).toSpliced(index, 0, t));
    pick(t.id);
    if (!doc.tiles.some(o => o.id === t.id)) {
      setFresh(t.id);
      say(`${kinds[t.kind].title} added`);
    }
    show(t.id);
  };
  const add = (kind: KindName) => {
    const at = doc.tiles.findIndex(t => t.id === picked);
    put(newTile(kind, freeId(doc.tiles)), at < 0 ? doc.tiles.length : at + 1);
    setMode("build");
    setOpen(false);
  };
  const setW = (id: string, w: number) =>
    setTiles(
      tiles => tiles.map(t => (t.id === id ? { ...t, w: Math.min(12, Math.max(2, w)) } : t)),
      `w${id}`,
    );
  const copy = (id: string) => {
    const at = doc.tiles.findIndex(t => t.id === id);
    put({ ...structuredClone(doc.tiles[at]), id: freeId(doc.tiles) }, at + 1);
  };
  const remove = (id: string) => {
    const at = doc.tiles.findIndex(t => t.id === id);
    const near = doc.tiles[at + 1] ?? doc.tiles[at - 1];
    setTiles(tiles => tiles.filter(t => t.id !== id));
    setPicked(near?.id ?? null);
    if (!near) setSide("parts");
    say(`${nameOf(doc.tiles[at])} removed. Undo brings it back.`);
  };
  const dragging = useDrag({ grid, area, ghost, tiles: doc.tiles, onDrop: put, onResize: setW });

  const load = (to: Doc, text: string) => {
    change(to);
    setPicked(null);
    setSide("parts");
    setFresh(null);
    say(text);
  };
  const surprise = () => {
    const recipe = pickOne(Object.values(recipes).filter(r => r.name !== doc.name));
    load(
      {
        ...fromRecipe(recipe ?? recipes.bakery),
        color: pickOne(colors),
        font: pickOne(fonts).id,
        cards: pickOne(looks).id,
        layout: pickOne(["sidebar", "rail", "top"] as const),
      },
      "Something new. Undo brings yours back.",
    );
  };

  /* A link can hold a whole dashboard (#d=) or one part to add (#add=). */
  React.useEffect(() => {
    const start = async () => {
      const hash = new URLSearchParams(location.hash.slice(1));
      const mine = saved();
      if (mine) change(mine, "open");
      const link = hash.get("d");
      if (link) {
        const shared = clean(await fromLink(link).catch(() => null), iconNames);
        if (shared) change(shared);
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
      if (kind)
        change(d => {
          const t = newTile(kind, freeId(d.tiles));
          setPicked(t.id);
          setSide("edit");
          setTouched(true);
          setFresh(t.id);
          setTimeout(() => show(t.id), 300);
          return { ...d, tiles: [...d.tiles, t] };
        });
      if (location.hash) history.replaceState(null, "", location.pathname);
      if (innerWidth < 640) setWidth(390);
      setReady(true);
    };
    start();
    addEventListener("hashchange", start);
    return () => removeEventListener("hashchange", start);
  }, [change, say]);
  React.useEffect(() => {
    if (ready) localStorage.playground = JSON.stringify(doc);
  }, [doc, ready]);

  const keys = (e: KeyboardEvent) => {
    const at = e.target as HTMLElement;
    if (at.closest("input:not([type=radio], [type=checkbox]), textarea, select, dialog")) return;
    const mod = e.metaKey || e.ctrlKey;
    const run = (what: () => void) => {
      e.preventDefault();
      what();
    };
    if (mod && e.key.toLowerCase() === "z") return run(e.shiftKey ? redo : undo);
    if (mode !== "build" || !tile) return;
    if (mod && e.key.toLowerCase() === "d") return run(() => copy(tile.id));
    if (mod || !(at === document.body || grid.current?.contains(at))) return;
    if (e.key === "Escape")
      return run(() => {
        setPicked(null);
        setSide("parts");
      });
    if (e.key === "Delete" || e.key === "Backspace") return run(() => remove(tile.id));
    const by = { ArrowLeft: -1, ArrowUp: -1, ArrowRight: 1, ArrowDown: 1 }[e.key];
    if (!by) return;
    run(() => {
      if (e.shiftKey) {
        const w = Math.min(12, Math.max(2, tile.w + by));
        setW(tile.id, w);
        return say(`${nameOf(tile)} is ${w} of 12 wide`);
      }
      const from = doc.tiles.indexOf(tile);
      const to = Math.min(doc.tiles.length - 1, Math.max(0, from + by));
      if (to === from) return;
      setTiles(tiles => tiles.filter(t => t.id !== tile.id).toSpliced(to, 0, tile), `m${tile.id}`);
      say(`${nameOf(tile)} is now ${to + 1} of ${doc.tiles.length}`);
      show(tile.id);
    });
  };
  const onKeys = React.useEffectEvent(keys);
  React.useEffect(() => {
    const listen = (e: KeyboardEvent) => onKeys(e);
    addEventListener("keydown", listen);
    return () => removeEventListener("keydown", listen);
  }, []);

  /* ---- taking it home ---- */
  const calm = React.useDeferredValue(doc);
  const lines = React.useMemo(() => toCode(calm), [calm]);
  const text = () =>
    toCode(doc)
      .map(l => l.text)
      .join("\n") + "\n";
  const file = `components/${fileName(doc)}.tsx`;
  const toClipboard = async (what: string | Promise<string>, done: string) => {
    await navigator.clipboard.writeText(await what);
    say(done);
  };
  const command = async () =>
    `npx shadcn@latest add "${site.url}/r/play/${await toLink(doc)}.json"`;
  const prompt = async () =>
    `Add this dashboard to my project.

1. Run: ${await command()}
   It adds ${file} and the ${partsNeeded(doc).length} parts it needs (React, Tailwind CSS 4).
2. Show <${text().match(/function (\w+)/)![1]} /> on a page of its own.
3. The numbers at the top of the file are samples. Ask me where ours come from, then load them there and keep the shape of the data.
4. Look at the page at 390 and 1440 pixels wide, in light and dark.

The file, if the command cannot run:

\`\`\`tsx
${text()}\`\`\`
`;
  const download = () => {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([text()], { type: "text/plain" }));
    a.download = `${fileName(doc)}.tsx`;
    a.click();
    URL.revokeObjectURL(a.href);
    say(`${a.download} saved`);
  };
  const copied = note === "Code copied";

  const sides: { id: Side; label: string; icon: typeof PlusIcon }[] = [
    { id: "parts", label: "Parts", icon: PlusIcon },
    { id: "edit", label: "Edit", icon: PencilEditIcon },
    { id: "screen", label: "Screen", icon: GridDashboard02Icon },
  ];

  return (
    <div className="flex h-[calc(100dvh-3.5rem-1px)] flex-col overflow-hidden">
      <h1 className="sr-only">Playground: build a dashboard and copy its code</h1>
      <div className="flex h-12 shrink-0 items-center gap-1 border-b px-2 sm:px-3">
        <Menu
          button={
            <>
              {icon(doc.icon, "text-primary-text")}
              <span className="max-w-32 truncate max-sm:hidden">{doc.name || "Dashboard"}</span>
              <PikaIcon icon={ChevronDownIcon} />
            </>
          }
          aria-label="Start from another dashboard"
          variant="ghost"
          items={[
            ...Object.entries(recipes).map(([, r]) => ({
              label: r.name,
              icon: icon(r.icon),
              hint: `${r.tiles.length} cards`,
              onSelect: () => load(fromRecipe(r), `${r.name} opened. Undo brings yours back.`),
            })),
            "divider" as const,
            {
              label: "Empty page",
              icon: <PikaIcon icon={FileIcon} />,
              onSelect: () =>
                load({ ...doc, tiles: [] }, "All cards removed. Undo brings them back."),
            },
          ]}
        />
        <Button
          variant="ghost"
          size="sm"
          onClick={surprise}
          title="Another dashboard in another style"
        >
          <PikaIcon icon={SparkleAi01Icon} />
          <span className="max-xl:sr-only">Surprise me</span>
        </Button>
        <span className="mx-1 h-4 border-l max-sm:hidden" />
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label="Undo"
          title="Undo"
          disabled={!past.length}
          onClick={undo}
        >
          <PikaIcon icon={ArrowLeftIcon} />
        </Button>
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label="Redo"
          title="Redo"
          disabled={!next.length}
          onClick={redo}
        >
          <PikaIcon icon={ArrowRightIcon} />
        </Button>
        <Segmented
          label="View"
          options={[
            { value: "build", label: "Build" },
            {
              value: "apart",
              label: (
                <>
                  <PikaIcon icon={LayerThreeIcon} className="max-sm:hidden" />
                  <span className="max-sm:hidden">Take</span> apart
                </>
              ),
            },
            {
              value: "run",
              label: (
                <>
                  <PikaIcon icon={PlayCircleIcon} className="max-sm:hidden" /> Run
                </>
              ),
            },
          ]}
          value={mode}
          onChange={setMode}
          className="mx-auto"
        />
        <Segmented
          label="Size of the screen"
          options={[
            { value: "1280", label: <Device icon={TvIcon} name="Desktop" /> },
            { value: "820", label: <Device icon={LaptopIcon} name="Tablet" /> },
            { value: "390", label: <Device icon={PhoneIcon} name="Phone" /> },
          ]}
          value={String(width)}
          onChange={v => setWidth(Number(v))}
          className="mr-2 max-md:hidden"
        />
        <Button
          variant="ghost"
          size="sm"
          aria-pressed={code}
          onClick={() => setCode(!code)}
          className="aria-pressed:bg-accent max-lg:hidden"
        >
          <PikaIcon icon={CodeIcon} /> Code
        </Button>
        <Button
          size="sm"
          onClick={() => toClipboard(text(), "Code copied")}
          className="rounded-r-none"
        >
          <PikaIcon icon={copied ? CheckTickCircleIcon : CopyIcon} />
          <span className="max-sm:sr-only">{copied ? "Copied" : "Copy code"}</span>
        </Button>
        <Menu
          button={<PikaIcon icon={ChevronDownIcon} />}
          aria-label="Other ways to take it home"
          variant="primary"
          align="end"
          className="ml-px rounded-l-none px-1.5"
          items={[
            {
              label: "Copy the install command",
              icon: <PikaIcon icon={CodeIcon} />,
              onSelect: () =>
                toClipboard(command(), "Command copied. It adds the file and its parts."),
            },
            {
              label: "Copy a prompt for an agent",
              icon: <PikaIcon icon={SparkleAi01Icon} />,
              onSelect: () => toClipboard(prompt(), "Prompt copied"),
            },
            {
              label: "Save the file",
              icon: <PikaIcon icon={DownloadBarDownIcon} />,
              onSelect: download,
            },
            "divider",
            {
              label: "Copy a link to share",
              icon: <PikaIcon icon={LinkChainHorizontalIcon} />,
              onSelect: () =>
                toClipboard(
                  toLink(doc).then(d => `${location.origin}/playground#d=${d}`),
                  "Link copied. The dashboard is in the link itself.",
                ),
            },
            {
              label: "Start over",
              icon: <PikaIcon icon={RefreshIcon} />,
              onSelect: () => load(first, "Back to the first one. Undo brings yours back."),
            },
          ]}
        />
      </div>

      <div className="relative flex min-h-0 flex-1">
        <aside
          aria-label="Parts and settings"
          className={cn(
            "bg-tray z-30 flex min-h-0 flex-col",
            "max-lg:shadow-float motion-reduce:transition-none max-lg:absolute max-lg:inset-x-0 max-lg:bottom-0 max-lg:h-[62%] max-lg:rounded-t-2xl max-lg:transition-[translate,visibility] max-lg:duration-300",
            "lg:w-80 lg:shrink-0 lg:border-r",
            !open && "max-lg:invisible max-lg:translate-y-full",
            mode !== "build" && "lg:hidden",
          )}
        >
          <div className="flex shrink-0 items-center border-b px-2">
            {sides.map(s => (
              <button
                key={s.id}
                type="button"
                aria-pressed={side === s.id}
                onClick={() => setSide(s.id)}
                className="text-muted-foreground hover:text-foreground aria-pressed:text-foreground aria-pressed:after:bg-primary relative h-10 px-2.5 text-[13px] font-medium after:absolute after:inset-x-2.5 after:-bottom-px after:h-0.5"
              >
                {s.label}
              </button>
            ))}
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label="Close"
              onClick={() => setOpen(false)}
              className="ml-auto lg:hidden"
            >
              <PikaIcon icon={MultipleCrossCancelIcon} />
            </Button>
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
            <div hidden={side !== "parts"}>
              <Shelf
                doc={calm}
                onAdd={add}
                onDrag={(e, kind) =>
                  mode === "build" && dragging.start(e, newTile(kind, freeId(doc.tiles)), true)
                }
              />
            </div>
            {side === "edit" &&
              (tile ? (
                <TileForm
                  key={tile.id}
                  tile={tile}
                  onChange={t =>
                    setTiles(tiles => tiles.map(o => (o.id === t.id ? t : o)), `e${t.id}`)
                  }
                />
              ) : (
                <p className="text-muted-foreground p-4 text-[13px] leading-relaxed">
                  Press a card on the canvas. Its words, numbers and style show up here.
                </p>
              ))}
            {side === "screen" && (
              <ScreenForm
                doc={doc}
                onChange={c => change(d => ({ ...d, ...c }), Object.keys(c)[0])}
              />
            )}
          </div>
        </aside>

        <div className="flex min-w-0 flex-1 flex-col">
          <div
            ref={area}
            className={cn(
              "bg-tray bg-dots relative min-h-0 flex-1 transition-opacity duration-300",
              mode === "build" ? "overflow-x-hidden overflow-y-auto" : "overflow-hidden",
              !ready && "opacity-0",
            )}
          >
            {mode === "build" && (
              <Fit width={width} className="px-3 pt-4 pb-24 sm:px-7 sm:pt-6">
                <Canvas
                  doc={doc}
                  grid={grid}
                  dragging={dragging}
                  picked={picked}
                  hot={hot}
                  hint={!touched}
                  onPick={pick}
                  onHot={setHot}
                  onWidth={setW}
                  onCopy={copy}
                  onRemove={remove}
                />
              </Fit>
            )}
            {mode === "apart" && <Apart doc={doc} width={width} />}
            {mode === "run" && <Run doc={doc} width={width} />}
          </div>
          {code && (
            <section aria-label="Code" className="bg-card flex h-[44%] shrink-0 flex-col border-t">
              <header className="text-muted-foreground flex h-9 shrink-0 items-center gap-3 border-b px-4 text-xs">
                <span className="text-foreground font-mono">{file}</span>
                <span>{lines.length} lines</span>
                <span className="ml-auto max-xl:hidden">
                  Point at a line to see its card, press it to change it
                </span>
                <Button
                  variant="ghost"
                  size="icon-sm"
                  aria-label="Close the code"
                  onClick={() => setCode(false)}
                  className="-mr-2 max-xl:ml-auto"
                >
                  <PikaIcon icon={MultipleCrossCancelIcon} />
                </Button>
              </header>
              <Source
                lines={lines}
                picked={picked}
                hot={hot}
                fresh={fresh}
                onHot={setHot}
                onPick={pick}
                className="min-h-0 flex-1"
              />
            </section>
          )}
        </div>
        <p
          role="status"
          className={cn(
            "bg-foreground text-background shadow-float pointer-events-none absolute bottom-4 left-1/2 z-40 w-max max-w-[calc(100%-2rem)] -translate-x-1/2 rounded-lg px-3 py-2 text-[13px] transition-opacity",
            !note && "opacity-0",
          )}
        >
          {note}
        </p>
      </div>

      {/* The same things as thumb-sized buttons on a phone. */}
      <nav
        aria-label="Panels"
        className="bg-background grid shrink-0 grid-cols-4 border-t lg:hidden"
      >
        {sides.map(s => (
          <button
            key={s.id}
            type="button"
            aria-pressed={open && side === s.id}
            onClick={() => {
              setOpen(!(open && side === s.id));
              setSide(s.id);
              setMode("build");
            }}
            className="text-muted-foreground aria-pressed:text-primary-text flex h-14 flex-col items-center justify-center gap-1 text-[11px]"
          >
            <PikaIcon icon={s.icon} size={20} /> {s.label}
          </button>
        ))}
        <button
          type="button"
          aria-pressed={code}
          onClick={() => {
            setCode(!code);
            setOpen(false);
          }}
          className="text-muted-foreground aria-pressed:text-primary-text flex h-14 flex-col items-center justify-center gap-1 text-[11px]"
        >
          <PikaIcon icon={CodeIcon} size={20} /> Code
        </button>
      </nav>
      {dragging.drag && <Ghost ref={ghost} drag={dragging.drag} doc={doc} />}
    </div>
  );
}

const Device = ({ icon: i, name }: { icon: typeof TvIcon; name: string }) => (
  <>
    <PikaIcon icon={i} />
    <span className="sr-only">{name}</span>
  </>
);
