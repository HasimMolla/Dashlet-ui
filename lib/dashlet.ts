/** Shared maths and formatting for Dashlet components. No React, no dependencies. */

export type Status = "good" | "warn" | "critical" | "idle";
export type Point = readonly [x: number, y: number];
export type Curve = "smooth" | "linear" | "step";

/**
 * Two decimals is sub-pixel and keeps the HTML small. It also matters for hydration:
 * Node and browsers can disagree on the last digit of Math.log, sin or exp.
 */
const r = (n: number) => Math.round(n * 100) / 100;

/** Linear map from a data range to a pixel range. */
export const scale = (d0: number, d1: number, r0: number, r1: number) => (v: number) =>
  r(r0 + ((v - d0) / (d1 - d0 || 1)) * (r1 - r0));

export const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

/** Round tick values that fully cover [min, max]. */
export function ticks(min: number, max: number, count = 4): number[] {
  if (!(max > min)) max = min + 1;
  const raw = (max - min) / count;
  const mag = 10 ** Math.floor(Math.log10(raw));
  const step = ([1, 2, 2.5, 5].find(m => m * mag >= raw) ?? 10) * mag;
  const first = Math.floor(min / step);
  const last = Math.ceil(max / step - 1e-9);
  return Array.from({ length: last - first + 1 }, (_, i) =>
    Number(((first + i) * step).toPrecision(12)),
  );
}

function segment(p: Point[], curve: Curve): string {
  const n = p.length;
  if (n === 1) return `${r(p[0][0])},${r(p[0][1])}h.01`;
  const head = `${r(p[0][0])},${r(p[0][1])}`;
  if (curve === "linear")
    return (
      head +
      p
        .slice(1)
        .map(q => `L${r(q[0])},${r(q[1])}`)
        .join("")
    );
  if (curve === "step")
    return (
      head +
      p
        .slice(1)
        .map(q => `H${r(q[0])}V${r(q[1])}`)
        .join("")
    );

  // Monotone cubic: passes through every point and never overshoots the data.
  const h = (i: number) => p[i + 1][0] - p[i][0];
  const s = (i: number) => (p[i + 1][1] - p[i][1]) / (h(i) || 1);
  const m = p.map((_, i) => {
    if (i === 0 || i === n - 1) return 0;
    const q = (s(i - 1) * h(i) + s(i) * h(i - 1)) / (h(i - 1) + h(i) || 1);
    return (
      (Math.sign(s(i - 1)) + Math.sign(s(i))) *
      Math.min(Math.abs(s(i - 1)), Math.abs(s(i)), Math.abs(q) / 2)
    );
  });
  m[0] = n > 2 ? (3 * s(0) - m[1]) / 2 : s(0);
  m[n - 1] = n > 2 ? (3 * s(n - 2) - m[n - 2]) / 2 : s(0);
  let d = head;
  for (let i = 0; i < n - 1; i++) {
    const t = h(i) / 3;
    d += `C${r(p[i][0] + t)},${r(p[i][1] + m[i] * t)},${r(p[i + 1][0] - t)},${r(p[i + 1][1] - m[i + 1] * t)},${r(p[i + 1][0])},${r(p[i + 1][1])}`;
  }
  return d;
}

/** Split at nulls, so missing data shows as a gap rather than a guess. */
function runs(points: (Point | null)[]): Point[][] {
  const out: Point[][] = [[]];
  for (const p of points) {
    if (p) out[out.length - 1].push(p);
    else if (out[out.length - 1].length) out.push([]);
  }
  return out.filter(run => run.length);
}

export const linePath = (points: (Point | null)[], curve: Curve = "smooth") =>
  runs(points)
    .map(run => "M" + segment(run, curve))
    .join("");

/** Area between a line and a baseline: a y value, or another line for stacks. */
export function areaPath(
  points: (Point | null)[],
  base: number | Point[],
  curve: Curve = "smooth",
) {
  if (typeof base !== "number")
    return `M${segment(points as Point[], curve)}L${segment([...base].reverse(), curve)}Z`;
  return runs(points)
    .map(run => `M${segment(run, curve)}L${r(run[run.length - 1][0])},${r(base)}H${r(run[0][0])}Z`)
    .join("");
}

/** Column with a rounded data end and a square foot. `h` may be negative. */
export function barPath(x: number, y0: number, w: number, h: number, radius = 3) {
  const k = Math.min(radius, w / 2, Math.abs(h));
  const dir = h < 0 ? -1 : 1;
  const top = y0 - h;
  return `M${r(x)},${r(y0)}V${r(top + k * dir)}Q${r(x)},${r(top)},${r(x + k)},${r(top)}H${r(x + w - k)}Q${r(x + w)},${r(top)},${r(x + w)},${r(top + k * dir)}V${r(y0)}Z`;
}

/** Degrees run clockwise from 12 o'clock. */
export function polar(cx: number, cy: number, radius: number, deg: number): Point {
  const a = ((deg - 90) * Math.PI) / 180;
  return [r(cx + radius * Math.cos(a)), r(cy + radius * Math.sin(a))];
}

export function arcPath(cx: number, cy: number, radius: number, from: number, to: number) {
  const end = Math.min(to, from + 359.99);
  const [x0, y0] = polar(cx, cy, radius, from);
  const [x1, y1] = polar(cx, cy, radius, end);
  return `M${x0},${y0}A${radius},${radius},0,${end - from > 180 ? 1 : 0},1,${x1},${y1}`;
}

/* Formatting. The locale is fixed so server and browser render the same text. */
const short = new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 });
export const compact = (n: number) => short.format(n);
export const number = (n: number, digits = 0) =>
  n.toLocaleString("en-US", { minimumFractionDigits: digits, maximumFractionDigits: digits });
export const money = (n: number, digits = 0) => (n < 0 ? "-$" : "$") + number(Math.abs(n), digits);
export const moneyShort = (n: number) => (n < 0 ? "-$" : "$") + compact(Math.abs(n));
export const percent = (n: number, digits = 0) => `${number(n, digits)}%`;
export const sum = (list: number[]) => list.reduce((a, b) => a + b, 0);

/** Largest items first; everything past `limit` becomes "Other". */
export function foldTail<T extends { label: string; value: number }>(items: T[], limit = 6) {
  const sorted = [...items].sort((a, b) => b.value - a.value);
  if (sorted.length <= limit) return sorted;
  const tail = sorted.slice(limit - 1);
  return [
    ...sorted.slice(0, limit - 1),
    { label: "Other", value: sum(tail.map(t => t.value)), color: "var(--input)" } as unknown as T,
  ];
}

/** Black or white text, whichever reads on a fill, worked out by the browser. */
export const inkOn = (fill: string) =>
  `color(from ${fill} xyz-d65 calc((0.179 - y) * 1000) calc((0.179 - y) * 1000) calc((0.179 - y) * 1000))`;

/** Squarified treemap: fills w by h with tiles in the order given, largest first. */
export function squarify(values: number[], w: number, h: number) {
  const k = (w * h) / (sum(values) || 1);
  const areas = values.map(v => v * k);
  const out: { x: number; y: number; w: number; h: number }[] = [];
  let x = 0;
  let y = 0;
  let i = 0;
  while (i < areas.length) {
    const side = Math.min(w, h);
    const worst = (row: number[]) => {
      const s = sum(row);
      return Math.max(
        (side * side * Math.max(...row)) / (s * s),
        (s * s) / (side * side * Math.min(...row)),
      );
    };
    let row = [areas[i]];
    while (i + row.length < areas.length && worst([...row, areas[i + row.length]]) <= worst(row))
      row = [...row, areas[i + row.length]];
    const thick = sum(row) / side;
    let along = 0;
    for (const a of row) {
      const len = a / thick;
      out.push(
        w >= h ? { x, y: y + along, w: thick, h: len } : { x: x + along, y, w: len, h: thick },
      );
      along += len;
    }
    if (w >= h) {
      x += thick;
      w -= thick;
    } else {
      y += thick;
      h -= thick;
    }
    i += row.length;
  }
  return out;
}
