"use client";

import * as React from "react";
import Link from "next/link";
import { titleOf } from "@/config/catalog";
import { partsNeeded, type Doc } from "@/lib/playground";
import { useWidth } from "@/components/dashlet/chart";
import { Slider } from "@/components/dashlet/slider";
import { follow } from "@/components/site/playground/drag";
import { Screen } from "@/components/site/playground/screen";

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const layers = [
  { id: "frame", name: "Frame" },
  { id: "cards", name: "Cards" },
  { id: "content", name: "Content" },
];

/** The dashboard as three sheets above each other. Turn it with the pointer. */
export function Apart({ doc, width }: { doc: Doc; width: number }) {
  const [box, room] = useWidth(1000);
  const sheet = React.useRef<HTMLDivElement>(null);
  const [tall, setTall] = React.useState(800);
  const [gap, setGap] = React.useState(0);
  const [turn, setTurn] = React.useState({ z: -34, x: 56 });
  const [held, setHeld] = React.useState(false);

  React.useEffect(() => {
    const watch = new ResizeObserver(([e]) => setTall(e.contentRect.height));
    watch.observe(sheet.current!);
    const timer = setTimeout(() => setGap(55), 350);
    return () => {
      watch.disconnect();
      clearTimeout(timer);
    };
  }, []);

  // Only the upper part of a long dashboard, so that it stays large enough to read.
  const height = Math.min(tall, width * 0.8);
  const lift = (gap / 100) * width * 0.3;
  const scale =
    Math.min(0.62, (room - 80) / (width * 0.83 + height * 0.6)) * (width < 600 ? 1.2 : 1);
  const parts = partsNeeded(doc).filter(p => p !== "theme");

  const hold = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button) return;
    const from = { left: e.clientX, top: e.clientY, ...turn };
    setHeld(true);
    follow(
      e =>
        setTurn({
          z: clamp(from.z + (e.clientX - from.left) * 0.25, -80, 20),
          x: clamp(from.x - (e.clientY - from.top) * 0.2, 20, 74),
        }),
      () => setHeld(false),
    );
  };
  const ease = held ? "none" : "transform .8s cubic-bezier(.2,.85,.25,1)";

  return (
    <div ref={box} className="relative flex h-full flex-col overflow-hidden">
      <div
        onPointerDown={hold}
        className="relative min-h-0 flex-1 cursor-grab touch-none overflow-hidden active:cursor-grabbing"
        style={{ perspective: 2400, perspectiveOrigin: "50% 30%" }}
        role="img"
        aria-label={`${doc.name} taken apart into three sheets: the frame, the cards and their content.`}
      >
        <div
          className="absolute top-1/2 left-1/2 transform-3d motion-reduce:transition-none"
          style={{
            width,
            height,
            transition: ease,
            transform: `translate(-50%, -50%) translateY(${lift * scale * 0.72}px) scale(${scale}) rotateX(${turn.x}deg) rotateZ(${turn.z}deg)`,
          }}
          inert
        >
          {layers.map((l, i) => (
            <div
              key={l.id}
              data-layer={l.id}
              className="absolute inset-0 transform-3d motion-reduce:transition-none"
              style={{ transition: ease, transform: `translateZ(${i * lift}px)` }}
            >
              <div className="absolute inset-0 overflow-hidden rounded-xl" data-sheet>
                <div ref={i ? undefined : sheet}>
                  <Screen doc={doc} className="min-h-[640px]" />
                </div>
              </div>
              <p
                className="font-display text-foreground absolute right-full bottom-0 mr-10 text-5xl font-medium tracking-tight transition-opacity duration-500"
                style={{ opacity: gap > 8 ? 1 : 0 }}
              >
                {l.name}
              </p>
            </div>
          ))}
          {/* Dotted posts on the corners show where the sheets belong. */}
          {[
            [0, 0],
            [width, 0],
            [0, height],
            [width, height],
          ].map(([x, y]) => (
            <span
              key={`${x}-${y}`}
              className="border-primary absolute top-0 left-0 origin-top border-l-[3px] border-dashed motion-reduce:transition-none"
              style={{
                height: 2 * width * 0.3,
                transition: ease,
                transform: `translate3d(${x}px, ${y}px, 0) rotateZ(${-turn.z}deg) rotateX(90deg) scaleY(${gap / 100})`,
              }}
            />
          ))}
        </div>
      </div>
      <div className="bg-background/90 flex flex-wrap items-center gap-x-8 gap-y-3 border-t px-4 py-3 backdrop-blur-sm">
        <Slider
          label="How far apart"
          min={0}
          max={100}
          value={gap}
          onChange={e => setGap(e.currentTarget.valueAsNumber)}
          className="w-44"
        />
        <p className="text-muted-foreground min-w-0 flex-1 basis-80 text-[13px] leading-relaxed">
          <span className="text-foreground font-medium">
            {parts.length + 1} files and no chart library:
          </span>{" "}
          your page,{" "}
          {parts.map((p, i) => (
            <React.Fragment key={p}>
              {i > 0 && ", "}
              <Link
                href={`/docs/${p}`}
                target="_blank"
                className="hover:text-primary-text underline decoration-(--input) underline-offset-3"
              >
                {titleOf(p).toLowerCase()}
              </Link>
            </React.Fragment>
          ))}
          .
        </p>
      </div>
    </div>
  );
}
