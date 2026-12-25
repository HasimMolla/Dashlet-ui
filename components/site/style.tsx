"use client";

import * as React from "react";
import { PikaIcon } from "@pikaicons/react";
import { MoonIcon, PaintBrushIcon, RefreshIcon, SunIcon } from "@pikaicons/core-free";
import {
  colors,
  corners,
  fonts,
  looks,
  type Color,
  type Corner,
  type Font,
  type Look,
} from "@/config/catalog";
import type { CardLook } from "@/components/dashlet/panel";
import { Popover } from "@/components/dashlet/popover";
import { cn } from "@/lib/utils";

type Style = { color: Color; font: Font; cards: Look; corner: Corner };
const initial: Style = { color: "blue", font: "funnel", cards: "line", corner: "soft" };

const listen = (fn: () => void) => {
  addEventListener("style", fn);
  return () => removeEventListener("style", fn);
};

/** One choice, kept on <html> and in the browser. The script in app/layout.tsx puts it back on the next visit. */
export function useStyle<K extends keyof Style>(key: K) {
  const value = React.useSyncExternalStore(
    listen,
    () => (document.documentElement.dataset[key] as Style[K] | undefined) ?? initial[key],
    () => initial[key],
  );
  const set = (v: Style[K]) => {
    if (v === initial[key]) {
      delete document.documentElement.dataset[key];
      localStorage.removeItem(key);
    } else {
      document.documentElement.dataset[key] = v;
      localStorage[key] = v;
    }
    dispatchEvent(new Event("style"));
  };
  return [value, set] as const;
}

const bars = 9;
/** The new look rises like the bars of a chart, first where you pressed. */
export function reveal(change: () => void, from: Element) {
  if (!document.startViewTransition || matchMedia("(prefers-reduced-motion: reduce)").matches)
    return change();
  const box = from.getBoundingClientRect();
  const first = ((box.x + box.width / 2) / innerWidth) * bars - 0.5;
  const clipPath = Array.from({ length: 31 }, (_, frame) => {
    const tops = Array.from({ length: bars }, (_, i) => {
      const t = Math.min(1, Math.max(0, frame / 30 / 0.6 - Math.abs(i - first) * 0.075));
      const top = Math.round((1 - t) ** 3 * 1000) / 10;
      return `${(i * 100) / bars}% ${top}%, ${((i + 1) * 100) / bars}% ${top}%`;
    });
    return `polygon(0% 100%, ${tops.join(", ")}, 100% 100%)`;
  });
  document.startViewTransition(change).ready.then(
    () =>
      document.documentElement.animate(
        { clipPath },
        { duration: 700, pseudoElement: "::view-transition-new(root)" },
      ),
    () => {},
  );
}

export const flipTheme = (e: React.MouseEvent) =>
  reveal(() => {
    const dark = document.documentElement.classList.toggle("dark");
    localStorage.theme = dark ? "dark" : "light";
  }, e.currentTarget);

function Radios<T extends string>({
  label,
  options,
  value,
  onChange,
  className,
  itemClassName,
  children,
}: {
  label: string;
  options: readonly T[];
  value: T;
  /** The second argument is what was pressed, so a change can start from there. */
  onChange: (v: T, from: Element) => void;
  className?: string;
  itemClassName?: string;
  children: (v: T) => React.ReactNode;
}) {
  const name = React.useId();
  return (
    <div role="radiogroup" aria-label={label} className={className}>
      {options.map(o => (
        <label
          key={o}
          className={cn(
            "has-focus-visible:outline-ring relative cursor-pointer has-focus-visible:outline-2 has-focus-visible:outline-offset-2",
            itemClassName,
          )}
        >
          <input
            type="radio"
            name={name}
            value={o}
            checked={o === value}
            onChange={e => onChange(o, e.currentTarget)}
            className="absolute inset-0 z-10 cursor-pointer opacity-0"
          />
          {children(o)}
        </label>
      ))}
    </div>
  );
}

export function ColorPicker({
  value,
  onChange,
  className,
}: {
  value: Color;
  onChange: (c: Color, from: Element) => void;
  className?: string;
}) {
  return (
    <Radios
      label="Colour"
      options={colors}
      value={value}
      onChange={onChange}
      className={cn("flex gap-1.5", className)}
      itemClassName="rounded-full p-[3px] ring-1 ring-transparent transition-shadow has-checked:ring-foreground"
    >
      {c => (
        <span data-color={c} title={c} className="block rounded-full bg-transparent">
          <span className="bg-primary block size-5 rounded-full bg-linear-to-b from-white/35 to-transparent shadow-[inset_0_0_0_1px_rgb(0_0_0/0.12)]" />
          <span className="sr-only">{c}</span>
        </span>
      )}
    </Radios>
  );
}

export function CornerPicker({
  value,
  onChange,
  className,
}: {
  value: Corner;
  onChange: (c: Corner) => void;
  className?: string;
}) {
  return (
    <Radios
      label="Corners"
      options={corners.map(c => c.id)}
      value={value}
      onChange={onChange}
      className={cn("flex", className)}
      itemClassName="text-muted-foreground hover:text-foreground has-checked:text-primary-text has-checked:bg-soft grid size-8 place-items-center rounded-sm transition-colors"
    >
      {id => (
        <span data-corner={id} title={corners.find(c => c.id === id)!.name}>
          <span className="block size-3.5 rounded-tl-lg border-t-2 border-l-2 border-current" />
          <span className="sr-only">{id}</span>
        </span>
      )}
    </Radios>
  );
}

export function FontPicker({
  value,
  onChange,
  className,
}: {
  value: Font;
  onChange: (f: Font) => void;
  className?: string;
}) {
  return (
    <Radios
      label="Font"
      options={fonts.map(f => f.id)}
      value={value}
      onChange={onChange}
      className={cn("grid grid-cols-4 gap-1.5", className)}
      itemClassName="has-checked:ring-primary has-checked:bg-soft hover:bg-accent rounded-md ring-1 ring-border transition"
    >
      {id => (
        <span data-font={id} className="flex flex-col items-center gap-1 px-1 py-2 text-center">
          <span className="font-display text-xl leading-none font-medium">Aa</span>
          <span className="text-muted-foreground w-full truncate text-[10px] leading-tight">
            {fonts.find(f => f.id === id)!.name}
          </span>
        </span>
      )}
    </Radios>
  );
}

/** A panel at a third of its size, so the picture is the real thing. */
export const LookThumb = ({ look }: { look: CardLook }) => (
  <span className="relative block h-7 w-12" inert>
    <span
      data-panel
      data-look={look}
      className="absolute top-0 left-0 h-14 w-24 origin-top-left scale-50"
    >
      <span data-panel-head>
        <span data-panel-title>
          <span className="bg-foreground/50 h-1.5 w-9 rounded-full" />
        </span>
      </span>
      <span data-panel-body />
    </span>
  </span>
);

export function LookPicker({
  value,
  onChange,
  className,
}: {
  value: Look;
  onChange: (l: Look) => void;
  className?: string;
}) {
  return (
    <Radios
      label="Cards"
      options={looks.map(l => l.id)}
      value={value}
      onChange={onChange}
      className={cn("grid grid-cols-4 gap-1.5", className)}
      itemClassName="has-checked:ring-primary has-checked:bg-soft hover:bg-accent rounded-md ring-1 ring-border transition"
    >
      {id => (
        <span className="flex flex-col items-center gap-1.5 px-2 pt-3 pb-2">
          <LookThumb look={id} />
          <span className="text-muted-foreground text-[10px] leading-tight">
            {looks.find(l => l.id === id)!.name}
          </span>
        </span>
      )}
    </Radios>
  );
}

const Part = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <div>
    <p className="mb-2 text-xs font-medium">{title}</p>
    {children}
  </div>
);

export const ThemeIcon = ({ size = 16 }: { size?: number }) => (
  <>
    <PikaIcon icon={MoonIcon} size={size} className="dark:hidden" />
    <PikaIcon icon={SunIcon} size={size} className="hidden dark:block" />
  </>
);

/** Colour, font, corners and card style for the whole site. Every preview follows. */
export function Customize() {
  const [color, setColor] = useStyle("color");
  const [font, setFont] = useStyle("font");
  const [cards, setCards] = useStyle("cards");
  const [corner, setCorner] = useStyle("corner");
  const changed = color !== "blue" || font !== "funnel" || cards !== "line" || corner !== "soft";
  return (
    <Popover
      button={
        <>
          <PikaIcon icon={PaintBrushIcon} /> <span className="sr-only">Style</span>
        </>
      }
      variant="ghost"
      size="icon"
      align="end"
      panelClassName="w-80 max-w-[calc(100vw-1rem)] space-y-4 p-4"
    >
      <div className="flex items-end justify-between">
        <Part title="Colour">
          <ColorPicker value={color} onChange={(c, from) => reveal(() => setColor(c), from)} />
        </Part>
        <button
          type="button"
          disabled={!changed}
          onClick={() => {
            setColor("blue");
            setFont("funnel");
            setCards("line");
            setCorner("soft");
          }}
          title="Start over"
          className="text-muted-foreground hover:bg-accent hover:text-foreground grid size-8 place-items-center rounded-md disabled:invisible"
        >
          <PikaIcon icon={RefreshIcon} size={15} />
          <span className="sr-only">Start over</span>
        </button>
      </div>
      <Part title="Corners">
        <CornerPicker value={corner} onChange={setCorner} />
      </Part>
      <Part title="Font">
        <FontPicker value={font} onChange={setFont} />
      </Part>
      <Part title="Cards">
        <LookPicker value={cards} onChange={setCards} />
      </Part>
    </Popover>
  );
}

const Line = ({ className }: { className?: string }) => (
  <span className={cn("bg-border h-5 w-px shrink-0", className)} />
);

/** The same choices in one bar, for the first page. */
export function StyleDock({ className }: { className?: string }) {
  const [color, setColor] = useStyle("color");
  const [font, setFont] = useStyle("font");
  const [cards, setCards] = useStyle("cards");
  const [corner, setCorner] = useStyle("corner");
  return (
    <div
      role="group"
      aria-label="Make it yours"
      className={cn(
        "bg-card/95 shadow-float flex h-13 items-center gap-2 rounded-full px-3 backdrop-blur-md sm:gap-3 sm:px-4",
        className,
      )}
    >
      <ColorPicker
        value={color}
        onChange={(c, from) => reveal(() => setColor(c), from)}
        className="gap-1 sm:gap-1.5"
      />
      <Line />
      <CornerPicker value={corner} onChange={setCorner} className="max-sm:hidden" />
      <Line className="max-sm:hidden" />
      <Popover
        variant="ghost"
        button={
          <>
            <span className="font-display text-base">Aa</span>
            <span className="max-md:sr-only">Font</span>
          </>
        }
        panelClassName="w-80 max-w-[calc(100vw-1rem)] p-3"
      >
        <FontPicker value={font} onChange={setFont} />
      </Popover>
      <Popover
        variant="ghost"
        button={
          <>
            <LookThumb look={cards} />
            <span className="max-md:sr-only">Cards</span>
          </>
        }
        className="max-sm:hidden"
        panelClassName="w-80 max-w-[calc(100vw-1rem)] p-3"
      >
        <LookPicker value={cards} onChange={setCards} />
      </Popover>
      <Line />
      <button
        type="button"
        onClick={flipTheme}
        aria-label="Switch between light and dark"
        className="text-muted-foreground hover:bg-accent hover:text-foreground grid size-8 place-items-center rounded-full"
      >
        <ThemeIcon />
      </button>
    </div>
  );
}
