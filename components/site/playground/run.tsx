"use client";

import * as React from "react";
import { PikaIcon } from "@pikaicons/react";
import { ExternalLinkSquareIcon } from "@pikaicons/core-free";
import { kinds, type Props } from "@/config/playground";
import type { Doc } from "@/lib/playground";
import { Button } from "@/components/dashlet/button";
import { follow } from "@/components/site/playground/drag";
import { Screen } from "@/components/site/playground/screen";

const wander = (v: number, lo: number, hi: number, step: number) =>
  Math.round(Math.min(hi, Math.max(lo, v + (Math.random() - 0.5) * (hi - lo) * step)) * 10) / 10;
const clock = () => new Date().toTimeString().slice(0, 8);

/** What a part that watches something shows a moment later. */
const live: Record<string, (p: Props, n: number) => Props> = {
  gauge: p => ({ ...p, value: wander(+p.value!, +p.min!, +p.max!, 0.05) }),
  tank: p => ({ ...p, value: wander(+p.value!, 0, +p.max!, 0.03) }),
  "live-chart": p => {
    const values = p.values as number[];
    const top = Math.max(...values) * 1.25;
    return { ...p, values: [...values.slice(1), wander(values[values.length - 1], 0, top, 0.16)] };
  },
  "order-book": p => {
    const side = (rows: number[][]) =>
      rows.map(([price, size]) => [price, Math.round(wander(size, 1, size * 1.5 + 4, 0.3))]);
    return { ...p, asks: side(p.asks as number[][]), bids: side(p.bids as number[][]) };
  },
  "log-table": (p, n) => {
    const all = p.entries as Props[];
    const again = all[(n * 3) % all.length];
    return n % 2
      ? p
      : { ...p, entries: [...all.slice(-40), { ...again, id: `live-${n}`, time: clock() }] };
  },
  "departure-board": (p, n) => {
    const [first, ...rest] = p.rows as Props[][];
    return n % 5 ? p : { ...p, rows: [...rest, first] };
  },
  readout: (p, n) => ({
    ...p,
    value:
      n % 4
        ? p.value
        : String(p.value).replace(/\d+$/, d => String(Number(d) + 1).padStart(d.length, "0")),
  }),
};

/** The finished dashboard: everything works, live parts move, and the edge can be dragged. */
export function Run({ doc, width }: { doc: Doc; width: number }) {
  const [now, setNow] = React.useState(doc);
  const [own, setOwn] = React.useState<number | null>(null);
  const frame = React.useRef<HTMLDivElement>(null);
  React.useEffect(() => {
    let n = 0;
    const timer = setInterval(() => {
      n++;
      setNow(d => ({
        ...d,
        tiles: d.tiles.map(t => {
          const step = live[kinds[t.kind].part];
          return step ? { ...t, props: step(t.props, n) } : t;
        }),
      }));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const pull = (e: React.PointerEvent) => {
    e.preventDefault();
    const box = frame.current!.getBoundingClientRect();
    const middle = box.x + box.width / 2;
    follow(
      e => setOwn(Math.max(320, Math.round((e.clientX - middle) * 2))),
      () => {},
    );
  };

  const full = width >= 1280 ? "100%" : width;
  return (
    <div className="flex h-full justify-center p-3 sm:p-5">
      <div ref={frame} className="relative max-w-full" style={{ width: own ?? full }}>
        <div
          onClickCapture={e => {
            const link = (e.target as Element).closest("a");
            if (link?.getAttribute("href") === "#") e.preventDefault();
          }}
          className="bg-background shadow-float h-full overflow-auto rounded-xl [&:fullscreen]:rounded-none"
          data-full
        >
          <Screen doc={now} />
        </div>
        <span
          role="separator"
          aria-orientation="vertical"
          aria-label="Drag to change the width"
          onPointerDown={pull}
          onDoubleClick={() => setOwn(null)}
          className="absolute top-1/2 -right-4 grid h-24 w-5 -translate-y-1/2 cursor-ew-resize touch-none place-items-center max-sm:hidden"
        >
          <span className="bg-foreground/30 h-12 w-1.5 rounded-full" />
        </span>
        <Button
          variant="secondary"
          size="sm"
          className="absolute right-3 bottom-3 opacity-90"
          onClick={() => frame.current!.querySelector("[data-full]")!.requestFullscreen()}
        >
          <PikaIcon icon={ExternalLinkSquareIcon} /> Full screen
        </Button>
      </div>
    </div>
  );
}
