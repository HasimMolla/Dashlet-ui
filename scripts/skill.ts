/* Writes what agents read about the parts, from the source code: the reference files of the
   skill and the list behind the MCP server. Run it with: pnpm skill */
import { mkdirSync, writeFileSync } from "node:fs";
import { registerHooks } from "node:module";

const root = new URL("..", import.meta.url).href;
// Teaches Node the "@/" paths of this project.
registerHooks({
  resolve: (name, context, next) =>
    next(name.startsWith("@/") ? `${root}${name.slice(2)}.ts` : name, context),
});

const { anchorOf, catalog, titleOf } = await import("../config/catalog.ts");
const { aboutOf, read, referenceOf } = await import("../lib/registry.ts");
const out = "skills/dashlet/references";
mkdirSync(out, { recursive: true });
for (const g of catalog) writeFileSync(`${out}/${anchorOf(g.group)}.md`, referenceOf(g));

const parts = catalog.flatMap(g =>
  g.items.map(name => ({
    name,
    title: titleOf(name),
    group: g.group,
    about: aboutOf(name),
    // One part of the reference file: its heading, props and types.
    props: referenceOf({ ...g, items: [name] } as never)
      .split(/\n(?=## )/)
      .slice(1)
      .join("\n")
      .trim(),
    example: read(`components/demos/${name}.tsx`).trim(),
  })),
);
writeFileSync("config/parts.json", JSON.stringify(parts, null, 1) + "\n");
