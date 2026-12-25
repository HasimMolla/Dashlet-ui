import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import test from "node:test";
import { components, dashboards } from "../config/catalog.ts";

const list = (dir: string) =>
  readdirSync(dir)
    .filter(f => f.endsWith(".tsx"))
    .map(f => f.slice(0, -4))
    .sort();

test("every component file is in the catalog and has a demo", () => {
  assert.deepEqual([...components].sort(), list("components/dashlet"));
  assert.deepEqual([...components].sort(), list("components/demos"));
});

test("every dashboard file is in the catalog", () => {
  assert.deepEqual(dashboards.map(d => d.slug).sort(), list("components/dashboards"));
});

test("shipped files import only what the registry can deliver", () => {
  const files = ["components/dashlet", "components/dashboards"].flatMap(d =>
    readdirSync(d).map(f => `${d}/${f}`),
  );
  for (const f of files)
    for (const [, from] of readFileSync(f, "utf8").matchAll(/ from "([^"]+)";$/gm)) {
      const ok =
        from === "react" ||
        from.startsWith("@pikaicons/") ||
        from === "@/lib/utils" ||
        (from.startsWith("@/") && ["ts", "tsx"].some(e => existsSync(`${from.slice(2)}.${e}`)));
      assert.ok(ok, `${f} imports ${from}`);
      if (f.startsWith("components/dashlet"))
        assert.ok(!/demo|dashboards|site/.test(from), `${f} must not import ${from}`);
    }
});
