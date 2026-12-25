"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import type { Status } from "@/lib/dashlet";
import { ChartView, Tip, useTip, useWidth } from "@/components/dashlet/chart";

/* Land as a 140 x 64 bitmap, sampled from Natural Earth (public domain) in a
   Miller projection from 78N to 57S. Odd rows sit half a dot to the right. */
const COLS = 140;
const ROWS = 64;
const CELL = (2 * Math.PI) / COLS;
const miller = (lat: number) =>
  1.25 * Math.log(Math.tan(Math.PI / 4 + (0.4 * lat * Math.PI) / 180));
const TOP = miller(78);
const LAND =
  "AAAAgA4P//4AGAAAAAIAAAAAAAAsJAH//8AAAABwAPwAAAAAAAAw/gH//AAAAAgA/8ANAAAAAHC9YA//gAAAAQB//0CAAAAABvsfgH/4AAAAME///w8AAAgAH438B/+AABgDH///9/4BAf9+feTwf/AAB+AG3/////7of//43scH+AAB/5f9///////x/////Hx/AAAf7/////////R/////nwfA8APef////////gH////gODwAAHv/////////8H////gcA4AAHz////////74B/H//4DgAAAA+H///////8QADAf/+B+AAAEDH///////AYAAAB//8PwAAAhT///////wGABAAf//n+AAAoT///////4DAAAAD//9/wAALv////////wQAAAA////0AAAv////////wAAAAAH///pgAAP////////9AAAAAB///+AAAB///v////+AAAAAAP///gAAAfvhz/////kAAAAAH///AAAA+JwM/////CAAAAAA///gAAAHEp/3////wgAAAAAP//wAAADgS/7///+MAAAAAAB//+AAAADwA/////5GAAAAAAP/+AAAAP8Af////8MAAAAAAA//AAAAD/zn/////gAAAAAAAPwQAAAB///9////4AAAAAAAD8DAAAAf//vz///+AAAAAAAAvAAAAAf//79D//+gAAAAAAABwEAAAH///f4f7/AAAAAAAAAcgQAAB///38D4+gAAAAAAAAB8AAAAP//+eAcHwQAAAAAAAADgAAAH///+AOA8IAAAAAAAAAIAAAA///+ABgLAAAAAAAAAABvwAAP///4AQAhIAAAAAAAAAD+AAA///+ABAQSAAAAAAAAAB/8AAAH//AAAUIAAAAAAAAAAf/gAAA//gAADvAAAAAAAAAAP/4AAAf/wAAATgwAAAAAAAAB//4AAD/8AAACDDwAAAAAAAA///AAA/+AAAAAAeAAAAAAAAH//wAAH/gAAAAUBQAAAAAAAB//4AAB/4AAAAAAAAAAAAAAAP/+AAAf/AAAAADkAAAAAAAAB//AAAP/mAAAAD7AAQAAAAAAH/4AAB/xgAAAB/4AAAAAAAAD/8AAAf4wAAAB//AAAAAAAAAf8AAAD/EAAAA//4AAAAAAAAP+AAAB/AAAAAP/+AAAAAAAAD/gAAAP4AAAAB//wAAAAAAAA/wAAAD4AAAAA//4AAAAAAAAP8AAAAeAAAAAHC+AAAAAAAAH4AAAAAAAAAAAAfAAAAAAAAB/AAAAAAAAAAAABwAgAAAAAAeAAAAAAAAAAAAAAAAAAAAAAHgAAAAAAAAAAAABAEAAAAAABwAAAAAAAAAAAAAAEAAAAAAAcAAAAAAAAAAAAAABAAAAAAAPAAAAAAAAAAAAAAAAAAAAAABgAAAAAAAAAAAAAAAAAAAAAA4AAAAAAAAAAAAAAAAAAAAAADAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA==";

const dots = (() => {
  const bytes = atob(LAND);
  let d = "";
  for (let i = 0; i < COLS * ROWS; i++)
    if ((bytes.charCodeAt(i >> 3) >> (7 - (i & 7))) & 1) {
      const row = Math.floor(i / COLS);
      d += `M${(i % COLS) + (row % 2 ? 1 : 0.5)},${row + 0.5}h.01`;
    }
  return d;
})();

type LngLat = readonly [lng: number, lat: number];
// Rounded, because the server and the browser can differ in the last digit of a logarithm.
const round = (n: number) => Math.round(n * 1000) / 1000;
const project = ([lng, lat]: LngLat) =>
  [round(((lng + 180) / 360) * COLS), round((TOP - miller(lat)) / CELL)] as const;

const inks: Record<Status, string> = {
  good: "var(--chart-1)",
  warn: "var(--warn)",
  critical: "var(--critical)",
  idle: "var(--muted-foreground)",
};

export interface DotMapProps {
  /** Names the map for screen readers and titles its table. */
  label: string;
  /** Places, as longitude then latitude. */
  points: { label: string; at: LngLat; value?: number; status?: Status }[];
  /** Curved lines between places. `progress` puts a marker along the way, from 0 to 1. */
  routes?: { label: string; from: LngLat; to: LngLat; progress?: number; status?: Status }[];
  format?: (v: number) => string;
  /** Crop to [west, south, east, north] in degrees. */
  bounds?: [number, number, number, number];
  className?: string;
}

/** A dot-matrix world with places, sizes and routes. No tiles, no API key. */
export function DotMap({
  label,
  points,
  routes = [],
  format = v => v.toLocaleString("en-US"),
  bounds = [-169, -56, 177, 78],
  className,
}: DotMapProps) {
  const [ref, width] = useWidth(720);
  const [tip, bind] = useTip();
  const [x0, y0] = project([bounds[0], bounds[3]]);
  const [x1, y1] = project([bounds[2], bounds[1]]);
  const px = round((x1 - x0) / width); // map units per screen pixel
  const most = Math.max(...points.map(p => p.value ?? 0), 1);
  const arcs = routes.map(l => {
    const [ax, ay] = project(l.from);
    const [bx, by] = project(l.to);
    const cx = (ax + bx) / 2;
    const cy = round((ay + by) / 2 - Math.sqrt((bx - ax) ** 2 + (by - ay) ** 2) * 0.22);
    const t = l.progress ?? 0;
    const at = (a: number, c: number, b: number) =>
      (1 - t) ** 2 * a + 2 * (1 - t) * t * c + t ** 2 * b;
    return {
      ...l,
      d: `M${ax},${ay}Q${cx},${cy},${bx},${by}`,
      mx: round(at(ax, cx, bx)),
      my: round(at(ay, cy, by)),
    };
  });
  return (
    <ChartView
      label={label}
      className={className}
      columns={["", "Value"]}
      rows={[
        ...points.map(p => [p.label, p.value === undefined ? (p.status ?? "–") : format(p.value)]),
        ...routes.map(l => [
          l.label,
          l.progress === undefined ? "–" : `${Math.round(l.progress * 100)}% of the way`,
        ]),
      ]}
    >
      <div ref={ref} data-tip className="relative">
        <svg
          viewBox={`${x0} ${y0} ${round(x1 - x0)} ${round(y1 - y0)}`}
          className="block w-full"
          fill="none"
          strokeLinecap="round"
          aria-hidden
        >
          <path d={dots} strokeWidth={0.62} className="stroke-input" />
          {arcs.map(l => {
            const ink = inks[l.status ?? "good"];
            return (
              <g
                key={l.label}
                {...bind(
                  l.label,
                  l.progress === undefined
                    ? undefined
                    : [{ label: "of the way", value: `${Math.round(l.progress * 100)}%` }],
                )}
              >
                <path d={l.d} stroke="transparent" strokeWidth={14 * px} />
                <path d={l.d} stroke={ink} strokeWidth={1.5 * px} opacity={0.35} />
                {l.progress !== undefined && (
                  <>
                    <path
                      d={l.d}
                      stroke={ink}
                      strokeWidth={2 * px}
                      pathLength={1}
                      strokeDasharray={`${l.progress} 2`}
                      strokeLinecap="butt"
                    />
                    <circle
                      cx={l.mx}
                      cy={l.my}
                      r={4.5 * px}
                      fill={ink}
                      stroke="var(--card)"
                      strokeWidth={2 * px}
                    />
                  </>
                )}
              </g>
            );
          })}
          {points.map(p => {
            const [x, y] = project(p.at);
            const ink = inks[p.status ?? "good"];
            const rad = p.value ? 3 + Math.sqrt(p.value / most) * 15 : 3.5;
            return (
              <g
                key={p.label}
                {...bind(
                  p.label,
                  p.value === undefined ? undefined : [{ label: "", value: format(p.value) }],
                )}
              >
                <circle cx={x} cy={y} r={Math.max(12, rad) * px} fill="transparent" />
                <circle
                  cx={x}
                  cy={y}
                  r={rad * px}
                  fill={ink}
                  fillOpacity={p.value ? 0.3 : 1}
                  stroke={p.value ? ink : "var(--card)"}
                  strokeWidth={1.5 * px}
                />
                {p.value !== undefined && <circle cx={x} cy={y} r={2 * px} fill={ink} />}
                {p.status === "critical" && (
                  <circle
                    cx={x}
                    cy={y}
                    r={8 * px}
                    stroke={ink}
                    strokeWidth={1.5 * px}
                    className={cn(
                      "[transform-origin:center] animate-ping [transform-box:fill-box] motion-reduce:animate-none",
                    )}
                  />
                )}
              </g>
            );
          })}
        </svg>
        <Tip tip={tip} width={width} />
      </div>
    </ChartView>
  );
}
