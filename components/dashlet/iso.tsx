import * as React from "react";
import { cn } from "@/lib/utils";

/** x runs down to the right, y down to the left, z up. One unit is the same length on all three. */
export type Vec = readonly [x: number, y: number, z?: number];

export interface Box {
  /** The corner at the back, on the floor. */
  at: Vec;
  size: readonly [width: number, depth: number, height: number];
  /** Any CSS colour. The three visible sides are shaded from it. */
  color?: string;
  /** SVG drawn flat on a side, in scene units, from the side's top left corner. */
  top?: React.ReactNode;
  left?: React.ReactNode;
  right?: React.ReactNode;
  /** Goes on the group around the box: a class, a style or a handler. */
  group?: React.ComponentProps<"g">;
}

const C = Math.round(Math.cos(Math.PI / 6) * 1e4) / 1e4;
const round = (n: number) => Math.round(n * 100) / 100;

/** Where a point in space lands on the drawing. */
export const project = ([x, y, z = 0]: Vec): [number, number] => [
  round((x - y) * C),
  round((x + y) / 2 - z),
];

const z0 = (b: Box) => b.at[2] ?? 0;

/** Back to front, so nearer boxes cover the ones behind. Boxes must not run through each other. */
export function depthSort(boxes: Box[]): Box[] {
  const span = (b: Box) => {
    const [x, y] = b.at;
    const z = z0(b);
    const [w, d, h] = b.size;
    // Three ranges that overlap only if the two outlines can touch on the drawing.
    return [
      [x - y - d, x + w - y],
      [x - z - h, x + w - z],
      [y - z - h, y + d - z],
    ];
  };
  const spans = boxes.map(span);
  const touch = (a: number, b: number) =>
    spans[a].every(([lo, hi], i) => lo < spans[b][i][1] && spans[b][i][0] < hi);
  const behind = (a: Box, b: Box) =>
    a.at[0] + a.size[0] <= b.at[0] ||
    a.at[1] + a.size[1] <= b.at[1] ||
    z0(a) + a.size[2] <= z0(b);
  const out: Box[] = [];
  const seen = new Set<number>();
  const visit = (i: number) => {
    if (seen.has(i)) return;
    seen.add(i);
    boxes.forEach((b, j) => j !== i && touch(i, j) && behind(b, boxes[i]) && visit(j));
    out.push(boxes[i]);
  };
  boxes.forEach((_, i) => visit(i));
  return out;
}

export interface IsoProps extends React.ComponentProps<"svg"> {
  boxes: Box[];
  /** Space around the drawing, in scene units. */
  pad?: number;
  /** Fix the drawn area, so it does not move when boxes change height: two opposite corners in space. */
  frame?: readonly [Vec, Vec];
}

/**
 * Blocks in space, drawn as plain SVG. Give it boxes and it works out what covers what.
 * Colours follow the theme, so the same scene works on white and on black.
 */
export function Iso({ boxes, pad = 0.5, frame, className, children, ...props }: IsoProps) {
  const corners = (frame ? [{ at: frame[0], size: minus(frame[1], frame[0]) }] : boxes).flatMap(
    ({ at: [x, y, z = 0], size: [w, d, h] }) =>
      [
        [x, y, z + h],
        [x + w, y, z],
        [x, y + d, z],
        [x + w, y + d, z],
        [x + w, y, z + h],
        [x, y + d, z + h],
      ].map(p => project(p as unknown as Vec)),
  );
  const xs = corners.map(p => p[0]);
  const ys = corners.map(p => p[1]);
  const [l, t] = [Math.min(...xs) - pad, Math.min(...ys) - pad];
  const box = [l, t, Math.max(...xs) + pad - l, Math.max(...ys) + pad - t].map(round);
  return (
    <svg
      viewBox={box.join(" ")}
      strokeLinejoin="round"
      className={cn("block w-full overflow-visible", className)}
      {...props}
    >
      {depthSort(boxes).map((b, i) => (
        <IsoBox key={i} {...b} />
      ))}
      {children}
    </svg>
  );
}

const minus = (a: Vec, b: Vec) =>
  [a[0] - b[0], a[1] - b[1], (a[2] ?? 0) - (b[2] ?? 0)] as [number, number, number];

const shade = (color: string, by: string) => `color-mix(in oklab, ${color}, ${by})`;

/** One block. Iso places these for you. */
export function IsoBox({
  at: [x, y, z = 0],
  size: [w, d, h],
  color = "var(--card)",
  top,
  left,
  right,
  group,
}: Box) {
  const face = (a: Vec, u: number, v: number, m: string, fill: string, art: React.ReactNode) => {
    const [px, py] = project(a);
    return (
      <g transform={`matrix(${m} ${px} ${py})`}>
        <path
          d={`M0 0h${round(u)}v${round(v)}h${round(-u)}z`}
          fill={fill}
          stroke={fill}
          strokeWidth={0.6}
          vectorEffect="non-scaling-stroke"
        />
        {art}
      </g>
    );
  };
  const ink = "oklch(0.34 0.07 var(--hue, 258))";
  return (
    <g {...group}>
      {h > 0 && (
        <>
          {face([x, y + d, z + h], w, h, `${C} 0.5 0 1`, shade(color, `${ink} 9%`), left)}
          {face([x + w, y + d, z + h], d, h, `${C} -0.5 0 1`, shade(color, `${ink} 24%`), right)}
        </>
      )}
      {face([x, y, z + h], w, d, `${C} 0.5 ${-C} 0.5`, shade(color, "white 16%"), top)}
    </g>
  );
}
