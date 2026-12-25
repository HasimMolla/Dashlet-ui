import test from "node:test";
import assert from "node:assert/strict";
import {
  ticks,
  linePath,
  areaPath,
  barPath,
  arcPath,
  foldTail,
  money,
  moneyShort,
  scale,
  squarify,
  sum,
} from "../lib/dashlet.ts";

test("ticks cover the range with round steps", () => {
  assert.deepEqual(ticks(0, 97), [0, 25, 50, 75, 100]);
  assert.deepEqual(ticks(-12, 30), [-20, 0, 20, 40]);
  assert.deepEqual(ticks(0, 0.3), [0, 0.1, 0.2, 0.3]);
  assert.deepEqual(ticks(5, 5).at(0), 5);
  for (const [lo, hi] of [
    [0, 1],
    [3, 1287],
    [-0.04, 0.09],
    [1e6, 9e6],
  ]) {
    const t = ticks(lo, hi);
    assert.ok(t[0] <= lo && t.at(-1)! >= hi, `${lo}-${hi} -> ${t}`);
  }
});

test("smooth lines never overshoot the data", () => {
  const ys = [10, 10, 80, 80, 12, 60];
  const d = linePath(ys.map((y, i) => [i * 20, y] as const));
  const nums = [...d.matchAll(/[MC,]([-\d.]+),([-\d.]+)/g)].map(m => Number(m[2]));
  const controls = d
    .split("C")
    .slice(1)
    .flatMap(c =>
      c
        .split(",")
        .map(Number)
        .filter((_, i) => i % 2),
    );
  for (const y of [...nums.slice(0, 1), ...controls]) assert.ok(y >= 9.99 && y <= 80.01, String(y));
});

test("missing values leave a gap", () => {
  const d = linePath([[0, 1], [1, 2], null, [3, 2], [4, 1]], "linear");
  assert.equal(d.match(/M/g)?.length, 2);
  assert.equal(areaPath([[0, 1], [1, 2], null, [3, 2]], 9, "linear").match(/Z/g)?.length, 2);
  assert.equal(linePath([null, null]), "");
});

test("bars and arcs survive edge values", () => {
  for (const d of [
    barPath(0, 10, 8, 0),
    barPath(0, 10, 8, -5),
    barPath(0, 10, 8, 1),
    arcPath(5, 5, 4, 0, 360),
    arcPath(5, 5, 4, 0, 0),
  ])
    assert.ok(!/NaN|Infinity/.test(d), d);
  assert.equal(scale(4, 4, 0, 10)(4), 0);
});

test("money keeps the sign in front", () => {
  assert.equal(money(-1234.5, 2), "-$1,234.50");
  assert.equal(moneyShort(-4200000), "-$4.2M");
});

test("treemap tiles fill the box without overlapping", () => {
  const tiles = squarify([50, 25, 15, 7, 3], 300, 200);
  const area = tiles.map(t => t.w * t.h);
  assert.ok(Math.abs(area.reduce((a, b) => a + b, 0) - 300 * 200) < 0.01);
  assert.ok(Math.abs(area[0] - 30000) < 0.01);
  for (const t of tiles)
    assert.ok(t.x >= 0 && t.y >= 0 && t.x + t.w <= 300.01 && t.y + t.h <= 200.01);
  for (const [i, a] of tiles.entries())
    for (const b of tiles.slice(i + 1))
      assert.ok(
        a.x + a.w <= b.x + 0.01 ||
          b.x + b.w <= a.x + 0.01 ||
          a.y + a.h <= b.y + 0.01 ||
          b.y + b.h <= a.y + 0.01,
      );
});

test("small parts fold into Other and nothing is lost", () => {
  const parts = Array.from({ length: 9 }, (_, i) => ({ label: `p${i}`, value: 9 - i }));
  const folded = foldTail(parts);
  assert.ok(folded.length < parts.length);
  assert.equal(sum(folded.map(p => p.value)), sum(parts.map(p => p.value)));
  assert.equal(foldTail(parts.slice(0, 2)).length, 2);
});
