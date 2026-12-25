"use client";

import * as React from "react";
import { colors, fonts, looks, type Color, type Font, type Look } from "@/config/catalog";
import { Board } from "@/components/site/live";

const listen = (fn: () => void) => {
  addEventListener("hashchange", fn);
  return () => removeEventListener("hashchange", fn);
};

/** The part of the address after "#", as state. A link to it brings people to the same view. */
export function useHash() {
  const hash = React.useSyncExternalStore(
    listen,
    () => location.hash.slice(1),
    () => "",
  );
  const set = (next: string) => {
    history.replaceState(null, "", next ? `#${next}` : location.pathname + location.search);
    dispatchEvent(new Event("hashchange"));
  };
  return [hash, set] as const;
}

/** How a screen was designed. */
export type Design = { color: Color; font: Font; cards: Look };
/** What the visitor changed about it. */
export type Dress = Partial<Design> & { theme?: "light" | "dark" };

const choices: Record<string, readonly string[]> = {
  color: colors,
  font: fonts.map(f => f.id),
  cards: looks.map(l => l.id),
  theme: ["light", "dark"],
};

export function useDress(design: Design) {
  const [hash, setHash] = useHash();
  const known = [...new URLSearchParams(hash)].filter(
    ([k, v]) => Object.hasOwn(choices, k) && choices[k].includes(v),
  );
  const dress: Dress = Object.fromEntries(known);
  const change = (next: Dress) => {
    const all = Object.entries({ ...dress, ...next }) as [string, string | undefined][];
    const changed = all.filter(([k, v]) => v && v !== design[k as keyof Design]);
    setHash(new URLSearchParams(changed as [string, string][]).toString());
  };
  return [dress, change, () => setHash("")] as const;
}

/** A working screen in the style the address asks for. */
export function Dressed({
  slug,
  design,
  className,
}: {
  slug: string;
  design: Design;
  className?: string;
}) {
  const [{ theme, ...dress }] = useDress(design);
  const { color, font, cards } = { ...design, ...dress };
  return (
    <div
      className={className}
      onClickCapture={e => {
        // The menus of the screens lead nowhere. Following one would clear the choices in the address.
        if ((e.target as Element).closest('a[href="#"]')) e.preventDefault();
      }}
    >
      <React.Suspense>
        <Board
          slug={slug}
          data-color={color}
          data-font={font}
          data-cards={cards}
          {...(theme && { theme })}
        />
      </React.Suspense>
    </div>
  );
}
