import * as React from "react";
import { project, type Vec } from "@/components/dashlet/iso";

/**
 * Solids for the isometric drawings. x runs down to the right, y down to the left, z up.
 * Pieces are painted in the order they are written, so write the far ones first.
 */
type Point = readonly [u: number, v: number];
/** The side a flat shape lies on. u runs to the right on it and v down (on top: along x and y). */
type Side = "top" | "left" | "right";
/** paper is light, mid is grey, ink is dark, accent is the one coloured piece, ghost is dashed. */
type Look = "paper" | "mid" | "ink" | "accent" | "ghost";

const place: Record<Side, (u: number, v: number, w: number) => [number, number, number]> = {
  top: (u, v, w) => [u, v, w],
  left: (u, v, w) => [u, w, -v],
  right: (u, v, w) => [w, -u, -v],
};
const matrix: Record<Side, string> = {
  top: "0.866 0.5 -0.866 0.5",
  left: "0.866 0.5 0 1",
  right: "0.866 -0.5 0 1",
};
const add = (a: Vec, b: Vec) => [a[0] + b[0], a[1] + b[1], (a[2] ?? 0) + (b[2] ?? 0)] as const;
const draw = (points: (readonly [number, number])[]) =>
  `M${points.map(p => p.join(" ")).join("L")}`;

/** A path through points in space. */
export const line = (...points: Vec[]) => draw(points.map(project));

export const arc = (cx: number, cy: number, r: number, from: number, to: number, steps = 5) =>
  Array.from({ length: steps + 1 }, (_, i): Point => {
    const a = ((from + ((to - from) * i) / steps) * Math.PI) / 180;
    return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
  });
export const disc = (r: number, cx = 0, cy = 0) => arc(cx, cy, r, 0, 350, 35);
export const rect = (w: number, h: number, r = 0, x = 0, y = 0): Point[] =>
  r
    ? [
        ...arc(x + r, y + r, r, 180, 270),
        ...arc(x + w - r, y + r, r, 270, 360),
        ...arc(x + w - r, y + h - r, r, 0, 90),
        ...arc(x + r, y + h - r, r, 90, 180),
      ]
    : [
        [x, y],
        [x + w, y],
        [x + w, y + h],
        [x, y + h],
      ];

/** Light falls from above: 0 is the lit top, 8 the darkest side. */
const tone = ([x, y]: Vec) => Math.round(8 * x * x + 3.5 * y * y);

/** Draws flat on a side. The origin is `at`. */
export function On({
  side = "top",
  at,
  children,
}: {
  side?: Side;
  at: Vec;
  children: React.ReactNode;
}) {
  return <g transform={`matrix(${matrix[side]} ${project(at).join(" ")})`}>{children}</g>;
}

/** A flat shape pushed out of its side by `deep`. Children are drawn on the front of it. */
export function Solid({
  on = "top",
  at,
  shape,
  deep,
  look = "paper",
  children,
}: {
  on?: Side;
  at: Vec;
  shape: Point[];
  deep: number;
  look?: Look;
  children?: React.ReactNode;
}) {
  const spot = ([u, v]: Point, w: number) => project(add(at, place[on](u, v, w)));
  const n = shape.length;
  const area = shape.reduce((sum, [u, v], i) => {
    const [a, b] = shape[(i + 1) % n];
    return sum + u * b - a * v;
  }, 0);
  const edges = shape.map((a, i) => {
    const b = shape[(i + 1) % n];
    const long = Math.hypot(b[0] - a[0], b[1] - a[1]) * Math.sign(area) || 1;
    const out = place[on]((b[1] - a[1]) / long, (a[0] - b[0]) / long, 0);
    return { a, b, out, seen: out[0] + out[1] + out[2] > 0.01 };
  });
  const sharp = (i: number) => {
    const [p, q] = [edges[(i + n - 1) % n], edges[i]];
    return !p.seen || p.out[0] * q.out[0] + p.out[1] * q.out[1] + p.out[2] * q.out[2] < 0.85;
  };
  // Neighbouring edges that face us and bend softly make one wall.
  const walls = edges.flatMap((edge, start) => {
    if (!edge.seen || !sharp(start)) return [];
    const wall = [edge];
    for (let i = start + 1; edges[i % n].seen && !sharp(i % n); i++) wall.push(edges[i % n]);
    return [wall];
  });
  const outline = (wall: typeof edges) =>
    draw([
      spot(wall[0].a, deep),
      ...wall.map(e => spot(e.b, deep)),
      ...wall.map(e => spot(e.b, 0)).reverse(),
      spot(wall[0].a, 0),
    ]) + "z";
  const near = (wall: typeof edges) => {
    const [u, v] = wall[wall.length >> 1].a;
    return place[on](u, v, 0).reduce((s, c) => s + c, 0);
  };
  return (
    <g className={`art-${look}`}>
      {walls
        .sort((p, q) => near(p) - near(q))
        .map((wall, i) => {
          // Each band runs on under the next, so no seam shows between them.
          const bands = wall.flatMap((e, j) =>
            j && tone(e.out) === tone(wall[j - 1].out) ? [] : [j],
          );
          return (
            <React.Fragment key={i}>
              {look !== "ghost" &&
                bands.length > 1 &&
                bands.map(j => (
                  <path
                    key={j}
                    d={outline(wall.slice(j))}
                    className={`art-${tone(wall[j].out)} art-band`}
                  />
                ))}
              <path
                d={outline(wall)}
                className={bands.length > 1 ? "art-line" : `art-${tone(wall[0].out)}`}
              />
            </React.Fragment>
          );
        })}
      <path
        d={draw(shape.map(p => spot(p, deep))) + "z"}
        className={`art-${tone(place[on](0, 0, 1))}`}
      />
      {children && (
        <On side={on} at={add(at, place[on](0, 0, deep))}>
          {children}
        </On>
      )}
    </g>
  );
}

/** A box standing at its back corner. `round` rounds the upright edges. Children go on the top. */
export function Box({
  size: [w, d, h],
  round,
  ...props
}: { size: Vec; round?: number } & Omit<
  React.ComponentProps<typeof Solid>,
  "on" | "shape" | "deep"
>) {
  return <Solid shape={rect(w, d, round)} deep={h ?? 0} {...props} />;
}

/** Two discs on parallel sides and the skin between them: a cone, a funnel, a tapered mast. */
export function Cone({
  on = "top",
  at,
  r: [from, to],
  deep,
  look = "paper",
  shade = 5,
  children,
}: {
  on?: Side;
  at: Vec;
  r: [number, number];
  deep: number;
  look?: Look;
  shade?: number;
  children?: React.ReactNode;
}) {
  const ring = (r: number, w: number) =>
    disc(r).map(([u, v]) => project(add(at, place[on](u, v, w))));
  const front = ring(to, deep);
  const points = [...ring(from, 0), ...front].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const half = (list: typeof points) =>
    list
      .reduce<typeof points>((hull, p) => {
        const turn = () => {
          const [a, b] = hull.slice(-2);
          return (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]);
        };
        while (hull.length > 1 && turn() <= 0) hull.pop();
        hull.push(p);
        return hull;
      }, [])
      .slice(0, -1);
  return (
    <g className={`art-${look}`}>
      <path
        d={draw([...half(points), ...half([...points].reverse())]) + "z"}
        className={`art-${shade}`}
      />
      <path d={draw(front) + "z"} className={`art-${tone(place[on](0, 0, 1))}`} />
      {children && (
        <On side={on} at={add(at, place[on](0, 0, deep))}>
          {children}
        </On>
      )}
    </g>
  );
}

/** A ball, or with `half` a dome that stands on its rim. */
export function Ball({
  at,
  r,
  half,
  look = "paper",
}: {
  at: Vec;
  r: number;
  half?: boolean;
  look?: Look;
}) {
  const [x, y] = project(at);
  const R = r * 1.225;
  return (
    <path
      className={`art-${look} art-2`}
      d={`M${x - R} ${y}A${R} ${R} 0 0 1 ${x + R} ${y}A${R} ${half ? r * 0.707 : R} 0 0 1 ${x - R} ${y}z`}
    />
  );
}

/** A box that grows out of the floor. `from` is its smallest height as a share of the full one. */
export function Bar({
  at,
  size: [w, d, h],
  from,
  look = "paper",
  delay,
}: {
  at: Vec;
  size: readonly [number, number, number];
  from: number;
  look?: Look;
  delay?: number;
}) {
  const wall = (side: Side, corner: Vec, width: number, n: number) => (
    <On side={side} at={add(at, corner)}>
      <g {...go("grow", { from, delay })}>
        <path d={`M0 0V${-h}H${width}V0z`} className={`art-${n}`} />
      </g>
    </On>
  );
  return (
    <g className={`art-${look}`}>
      {wall("left", [0, d], w, 4)}
      {wall("right", [w, d], d, 8)}
      <g {...go("move", { by: [0, 0, h * (from - 1)], delay })}>
        <path d={line(...rect(w, d).map(p => add(at, [...p, h] as Vec))) + "z"} className="art-0" />
      </g>
    </g>
  );
}

/**
 * Motion for a group. Every kind starts and ends in the resting pose:
 * move goes to `by` and back, grow shrinks to `from` and back, fade does so with the opacity,
 * swing rocks by `angle`, turn goes round once, slide runs on to `by`, pass does so and fades out.
 */
export function go(
  kind: "move" | "grow" | "fade" | "swing" | "turn" | "slide" | "pass",
  {
    by,
    flat,
    from,
    angle,
    time,
    delay,
  }: {
    by?: Vec;
    /** Like `by`, for a group that already lies on a side. */
    flat?: Point;
    from?: number;
    angle?: number;
    time?: number;
    delay?: number;
  } = {},
) {
  const [x, y] = by ? project(by) : (flat ?? []);
  return {
    className: `art-go art-${kind}`,
    style: {
      "--x": x === undefined ? undefined : `${x}px`,
      "--y": y === undefined ? undefined : `${y}px`,
      "--from": from,
      "--angle": angle === undefined ? undefined : `${angle}deg`,
      "--time": time && `${time}s`,
      "--delay": delay && `${delay}s`,
    } as React.CSSProperties,
  };
}
