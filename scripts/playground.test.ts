import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import test from "node:test";
import prettier from "prettier";
import ts from "typescript";

const root = new URL("..", import.meta.url).href;
registerHooks({
  resolve: (name, context, next) =>
    next(name.startsWith("@/") ? `${root}${name.slice(2)}.ts` : name, context),
});
const { choiceOf, choices, kinds } = await import("../config/playground.ts");
const { clean, frames, fromLink, fromRecipe, newTile, partsNeeded, plain, toCode, toLink } =
  await import("../lib/playground.ts");
const { recipes } = await import("../config/recipes.ts");
type Doc = import("../lib/playground.ts").Doc;
type KindName = keyof typeof kinds;

const icons = ["HomeSimpleIcon", "WalletIcon", "Package01Icon", "CarFrontViewIcon"];
const doc = (names: KindName[], more: Partial<Doc> = {}): Doc => ({
  ...plain,
  name: "Corner Bakery",
  title: "Good morning",
  about: "Friday, 25 December",
  action: "New order",
  icon: "HomeSimpleIcon",
  pages: [
    { label: "Today", icon: "HomeSimpleIcon" },
    { label: "Orders", icon: "Package01Icon" },
  ],
  color: "blue",
  font: "funnel",
  cards: "line",
  tiles: names.map((k, i) => newTile(k, `t${i + 1}`)),
  ...more,
});
const text = (d: Doc) =>
  toCode(d)
    .map(l => l.text)
    .join("\n") + "\n";

const names = Object.keys(kinds) as KindName[];
const awkward = doc(["stat-card", "insight-card", "bar-list", "alert", "heading"], {
  name: 'Zoë\'s "Café" & Co',
  title: "It's {open} <now>",
  about: 'She said "hi" & left \\ {`${x}`}',
  pages: [{ label: 'The "best" page', icon: "WalletIcon" }],
});
awkward.tiles[0].props.label = 'A "quoted" `label` ${x} </StatCard>';
awkward.tiles[1].props.children = "Braces {} and <tags> & more";
awkward.tiles[2].panel!.title = "class";
awkward.tiles[2].props.format = "`${v}` \\ #";
awkward.tiles[4].props.children = "{alert(1)}";

/** Every kind once more for each value people can choose in the form. */
type Json = import("../config/playground.ts").Json;
const choose = (v: Json, part: string, n: number, key = ""): Json => {
  const list = choiceOf(part, key, v);
  if (list) return list[n % list.length];
  if (Array.isArray(v)) return v.map(x => choose(x, part, n));
  if (v && typeof v === "object")
    return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, choose(x, part, n, k)]));
  return v;
};
const chosen = Array.from(
  { length: Math.max(...Object.values(choices).map(c => c.length)) },
  (_, n) => {
    const d = doc(names);
    for (const t of d.tiles) t.props = choose(t.props, kinds[t.kind].part, n) as typeof t.props;
    return [`choice_${n}`, d] as const;
  },
);

const docs: Record<string, Doc> = {
  ...Object.fromEntries(
    Object.entries(frames).flatMap(([key, list]) =>
      list.map(v => [`${key}_${v}`, doc(["stat-card"], { [key]: v })]),
    ),
  ),
  ...Object.fromEntries(Object.entries(recipes).map(([n, r]) => [`recipe_${n}`, fromRecipe(r)])),
  ...Object.fromEntries(names.map(n => [n, doc([n])])),
  everything: doc(names, { layout: "rail", dark: true }),
  frame: doc(["stat-card"], {
    side: "right",
    navLook: "dark",
    mark: "bar",
    spacing: "roomy",
    corner: "small",
    bar: "full",
    search: true,
    user: "Mina Park",
    role: "Owner of the shop and head baker",
    tabs: ["Overview", "Orders", "Customers", "Reports"],
    status: "Updated 09:40",
    pages: [
      { label: "Today", icon: "HomeSimpleIcon", badge: 3 },
      { label: "Orders", icon: "Package01Icon" },
      { label: "Settings", icon: "WalletIcon", group: "Workspace" },
    ],
  }),
  short: doc([], { layout: "top", bar: "path", user: "Mina", tabs: ["All"], action: "" }),
  empty: doc([], { action: "", about: "", pages: [{ label: "Home", icon: "HomeSimpleIcon" }] }),
};

test("the code reads as if Prettier had formatted it", async () => {
  const config = await prettier.resolveConfig("lib/playground.ts");
  for (const [name, d] of Object.entries(docs)) {
    const code = text(d);
    assert.equal(code, await prettier.format(code, { ...config, parser: "typescript" }), name);
  }
});

test("the code compiles, whatever people type", () => {
  const files = new Map(
    Object.entries({ ...docs, ...Object.fromEntries(chosen), awkward }).map(([n, d]) => [
      `${process.cwd()}/__${n.replaceAll("-", "_")}.tsx`,
      text(d),
    ]),
  );
  const { config } = ts.readConfigFile("tsconfig.json", ts.sys.readFile);
  const { options } = ts.parseJsonConfigFileContent(config, ts.sys, process.cwd());
  const host = ts.createCompilerHost({ ...options, incremental: false });
  const { fileExists, readFile } = host;
  host.fileExists = f => files.has(f) || fileExists(f);
  host.readFile = f => files.get(f) ?? readFile(f);
  const program = ts.createProgram([...files.keys()], { ...options, incremental: false }, host);
  const errors = [...files.keys()].flatMap(f => {
    const source = program.getSourceFile(f)!;
    return [
      ...program.getSyntacticDiagnostics(source),
      ...program.getSemanticDiagnostics(source),
    ].map(d => {
      const { line } = source.getLineAndCharacterOfPosition(d.start ?? 0);
      const at = source.text.split("\n")[line].trim();
      return `${f.split("/").pop()}:${line + 1} ${ts.flattenDiagnosticMessageText(d.messageText, " ")}\n    ${at}`;
    });
  });
  assert.deepEqual(errors, []);
});

test("a document survives a link, and nothing unknown comes in", async () => {
  const plain = JSON.parse(JSON.stringify(docs.everything));
  assert.deepEqual(clean(await fromLink(await toLink(docs.everything)), icons), plain);
  assert.equal(clean("hello", icons), null);
  assert.equal(clean({ tiles: "no" }, icons), null);
  const bomb = await new Response(
    new Blob([JSON.stringify("a".repeat(2_000_000))])
      .stream()
      .pipeThrough(new CompressionStream("deflate-raw")),
  ).arrayBuffer();
  await assert.rejects(fromLink(Buffer.from(bomb).toString("base64url")));
  const bad = clean(
    {
      name: 7,
      color: "url(x)",
      font: "constructor",
      icon: "Nope",
      tiles: [
        { kind: "constructor", w: 3 },
        { kind: "stat-card", w: 99, look: "x", props: { label: 5, value: "1", onClick: "x" } },
        {
          kind: "bar-list",
          w: "4",
          props: { items: [{ label: "A", value: 1, href: "javascript:alert(1)" }] },
        },
        {
          kind: "donut-chart",
          w: 4,
          props: { data: [{ label: "A", value: "x", color: "url(x)" }] },
        },
      ],
    },
    icons,
  )!;
  assert.equal(bad.name, "Dashboard");
  assert.equal(bad.color, "blue");
  assert.equal(bad.icon, "HomeSimpleIcon");
  assert.equal(bad.tiles.length, 3);
  assert.equal(bad.tiles[0].w, 12);
  assert.equal(bad.tiles[0].look, undefined);
  assert.equal(bad.tiles[0].props.label, "Takings today");
  assert.ok(!("onClick" in bad.tiles[0].props));
  assert.deepEqual(bad.tiles[1].props.items, [{ label: "A", value: 1 }]);
  assert.ok(partsNeeded(docs.everything).includes("sankey-chart"));
});
