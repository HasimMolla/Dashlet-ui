"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export type Mood = "idle" | "happy" | "alert" | "sleep" | "lost" | "busy";
export type Outfit = "santa" | "party" | "builder" | "grad";

/* Everything is drawn in whole pixels on a 14 by 14 grid: [x, y, width, height]. */
type Px = readonly [x: number, y: number, w: number, h: number];
const path = (px: readonly Px[]) =>
  px.map(([x, y, w, h]) => `M${x} ${y}h${w}v${h}h${-w}z`).join("");

const eyes: Record<Mood, readonly Px[]> = {
  idle: [
    [3, 7, 2, 3],
    [9, 7, 2, 3],
  ],
  happy: [
    [2, 8, 1, 1],
    [3, 7, 1, 1],
    [4, 8, 1, 1],
    [9, 8, 1, 1],
    [10, 7, 1, 1],
    [11, 8, 1, 1],
  ],
  alert: [
    [2, 7, 3, 3],
    [9, 7, 3, 3],
  ],
  sleep: [
    [2, 9, 3, 1],
    [9, 9, 3, 1],
  ],
  lost: [
    [3, 7, 2, 3],
    [9, 8, 2, 1],
  ],
  busy: [
    [3, 8, 2, 2],
    [9, 8, 2, 2],
  ],
};

const says: Record<Mood, string> = {
  idle: "ready",
  happy: "happy",
  alert: "alarmed",
  sleep: "asleep",
  lost: "confused",
  busy: "at work",
};

/** Worn on the tallest bar. */
const outfits: Record<Outfit, readonly (readonly [color: string, px: readonly Px[]])[]> = {
  santa: [
    [
      "#e5383b",
      [
        [10, -3, 4, 2],
        [11, -4, 4, 1],
        [14, -3, 1, 1],
      ],
    ],
    [
      "#d9e4f8",
      [
        [9, -1, 6, 1],
        [15, -3, 1, 2],
      ],
    ],
  ],
  party: [
    [
      "#ffc531",
      [
        [11, -4, 2, 1],
        [10, -1, 4, 1],
        [10, -2, 1, 1],
        [13, -2, 1, 1],
      ],
    ],
    [
      "#e74783",
      [
        [11, -3, 2, 1],
        [11, -2, 2, 1],
      ],
    ],
  ],
  builder: [
    [
      "#ffc531",
      [
        [9, -1, 6, 1],
        [10, -3, 4, 2],
      ],
    ],
    ["#d99a00", [[11, -3, 2, 1]]],
  ],
  grad: [
    [
      "#1c2333",
      [
        [8, -3, 8, 1],
        [10, -2, 4, 2],
      ],
    ],
    ["#ffc531", [[15, -2, 1, 2]]],
  ],
};

const wardrobe = [undefined, "santa", "party", "builder", "grad"] as const;

export interface MascotProps extends React.ComponentProps<"svg"> {
  mood?: Mood;
  /** What it wears. Every poke puts on the next hat. */
  outfit?: Outfit;
  /** Legs and bars move, for when something carries it along. */
  running?: boolean;
  /** No blinking, no looking around: for logos. */
  still?: boolean;
}

/**
 * Dash, a bar chart that grew legs. It blinks, looks at the pointer, and jumps and puts
 * on a hat when poked. It takes the colour of the theme, or set --mascot.
 */
export function Mascot({
  mood = "idle",
  outfit,
  running,
  still,
  className,
  onPointerDown,
  ...props
}: MascotProps) {
  const root = React.useRef<SVGSVGElement>(null);
  const face = React.useRef<SVGGElement>(null);
  const [poked, setPoked] = React.useState(false);
  const [pokes, setPokes] = React.useState(0);
  const worn = wardrobe[(wardrobe.indexOf(outfit) + pokes) % wardrobe.length];
  const now = poked ? "happy" : mood;

  React.useEffect(() => {
    if (still || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let timer = 0;
    const blink = () => {
      face.current?.firstElementChild?.animate(
        { transform: ["none", "scaleY(0.34)", "none"] },
        { duration: 180, easing: "steps(2, jump-none)" },
      );
      timer = window.setTimeout(blink, 1800 + Math.random() * 3600);
    };
    timer = window.setTimeout(blink, 1200);
    const look = (e: PointerEvent) => {
      const box = root.current?.getBoundingClientRect();
      if (!box?.width || !face.current) return;
      const dx = e.clientX - box.x - box.width / 2;
      const dy = e.clientY - box.y - box.height / 2;
      const step = (d: number) => (Math.abs(d) < box.width * 0.6 ? 0 : Math.sign(d));
      // Under a mirrored parent the drawing's right is the screen's left.
      const side = Math.sign(new DOMMatrix(getComputedStyle(root.current!).transform).a);
      face.current.style.transform = `translate(${step(dx) * side}px, ${step(dy)}px)`;
    };
    addEventListener("pointermove", look, { passive: true });
    return () => {
      clearTimeout(timer);
      removeEventListener("pointermove", look);
    };
  }, [still]);

  React.useEffect(() => {
    if (!running || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const parts = [...root.current!.querySelectorAll<SVGElement>("[data-hop]")];
    const all = parts.map((el, i) =>
      el.animate(
        { transform: ["none", `translateY(${el.dataset.hop}px)`] },
        {
          duration: 110,
          iterations: Infinity,
          direction: "alternate",
          easing: "steps(2, jump-none)",
          delay: i * -73,
        },
      ),
    );
    return () => all.forEach(a => a.cancel());
  }, [running]);

  const poke = (e: React.PointerEvent<SVGSVGElement>) => {
    onPointerDown?.(e);
    if (still) return;
    setPoked(true);
    setPokes(n => n + 1);
    setTimeout(() => setPoked(false), 900);
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    root.current?.animate(
      { translate: ["0 0", "0 -45%", "0 0", "0 -12%", "0 0"] },
      { duration: 620, easing: "ease-out" },
    );
  };

  const ink = "var(--mascot, var(--primary))";
  return (
    <svg
      ref={root}
      viewBox="0 0 14 14"
      role="img"
      aria-label={`Dash, ${says[now]}`}
      shapeRendering="crispEdges"
      onPointerDown={poke}
      className={cn("block w-14 overflow-visible", className)}
      {...props}
    >
      <path data-hop="1" d="M0 4h4v3h-4z" fill={`color-mix(in oklab, ${ink} 48%, white)`} />
      <path data-hop="1" d="M5 2h4v5h-4z" fill={`color-mix(in oklab, ${ink} 74%, white)`} />
      <g data-hop="1">
        <path d="M10 0h4v7h-4z" fill={ink} />
        {worn && outfits[worn].map(([color, px]) => <path key={color} d={path(px)} fill={color} />)}
      </g>
      <path data-hop="-1" d="M2 11h2v3h-2z" fill={ink} />
      <path data-hop="-1" d="M10 11h2v3h-2z" fill={ink} />
      <path d="M0 6h14v6h-14z" fill={ink} />
      <g ref={face}>
        <path
          d={path(eyes[now])}
          fill="var(--mascot-eyes, white)"
          className="origin-center [transform-box:fill-box]"
        />
      </g>
      {now === "sleep" && <path d="M16 0h2v1h-1v1h1v1h-2v-1h1v-1h-1z" fill={ink} opacity={0.6} />}
      {now === "lost" && (
        <path d="M16 -4h3v3h-1v1h-1v-2h1v-1h-2zM17 1h1v1h-1z" fill={ink} opacity={0.6} />
      )}
      {now === "alert" && <path d="M16 -4h2v4h-2zM16 1h2v2h-2z" fill="var(--critical, #d33)" />}
    </svg>
  );
}
