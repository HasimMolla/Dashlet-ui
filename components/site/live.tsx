"use client";

import * as React from "react";
import dynamic from "next/dynamic";
import { components, dashboards } from "@/config/catalog";
import { useWidth } from "@/components/dashlet/chart";
import type { DashboardProps } from "@/components/dashlet/dashboard-shell";
import { cn } from "@/lib/utils";

/* Every demo and dashboard is its own chunk, loaded when it is shown. Dashboards use
   React.lazy without a boundary of their own, so a switch can wait for the next one. */
const demos = Object.fromEntries(
  components.map(n => [n, dynamic(() => import(`@/components/demos/${n}`))]),
);
const boards: Record<string, React.ComponentType<DashboardProps>> = Object.fromEntries(
  dashboards.map(d => [d.slug, React.lazy(() => import(`@/components/dashboards/${d.slug}`))]),
);

export const Demo = ({ name }: { name: string }) => React.createElement(demos[name]);
/** A finished dashboard. Anything passed on goes to its frame, so a page can change its colour or font. */
export const Board = ({ slug, ...props }: { slug: string } & DashboardProps) =>
  React.createElement(boards[slug], props);

/** True while the element is on or close to the screen. */
export function useNear() {
  const box = React.useRef<HTMLDivElement>(null);
  const [near, setNear] = React.useState(false);
  React.useEffect(() => {
    const watch = new IntersectionObserver(([e]) => setNear(e.isIntersecting), {
      rootMargin: "500px",
    });
    watch.observe(box.current!);
    return () => watch.disconnect();
  }, []);
  return [box, near] as const;
}

/** A demo at its real size, made smaller only when it does not fit. A picture, so it cannot be clicked. */
export function DemoTile({
  name,
  min = 0.6,
  className,
}: {
  name: string;
  /** It never gets smaller than this share of its real size, and is cropped instead. */
  min?: number;
  className?: string;
}) {
  const [box, near] = useNear();
  const inner = React.useRef<HTMLDivElement>(null);
  const [at, setAt] = React.useState({ scale: 1, top: 0 });
  React.useEffect(() => {
    if (!near) return;
    const fit = () => {
      const [b, demo] = [box.current!, inner.current?.firstElementChild as HTMLElement | null];
      if (!demo) return;
      const [w, h] = [demo.offsetWidth, demo.offsetHeight];
      const scale = Math.max(min, Math.min(1, (b.clientWidth - 32) / w, (b.clientHeight - 32) / h));
      setAt({ scale, top: Math.max(16, (b.clientHeight - h * scale) / 2) });
    };
    const watch = new ResizeObserver(fit);
    watch.observe(box.current!);
    watch.observe(inner.current!);
    return () => watch.disconnect();
  }, [near, box, min]);
  return (
    <div ref={box} className={cn("relative overflow-hidden", className)} inert aria-hidden>
      {near && (
        <div
          ref={inner}
          className="absolute left-1/2 flex w-[600px] origin-top justify-center"
          style={{ top: at.top, transform: `translateX(-50%) scale(${at.scale})` }}
        >
          <Demo name={name} />
        </div>
      )}
    </div>
  );
}

/** A live picture: drawn at full width, scaled down, not clickable, and only alive near the screen. */
export function Thumb({
  width: full,
  className,
  children,
}: {
  width: number;
  className?: string;
  children: React.ReactNode;
}) {
  const [ref, width] = useWidth();
  const [box, near] = useNear();
  const scale = width / full;
  return (
    <div ref={box} className={cn("relative overflow-hidden", className)} inert aria-hidden>
      <div ref={ref} className="absolute inset-0">
        {near && (
          <div
            className="origin-top-left"
            style={{ width: full, height: `${100 / scale}%`, transform: `scale(${scale})` }}
          >
            <React.Suspense>{children}</React.Suspense>
          </div>
        )}
      </div>
    </div>
  );
}
