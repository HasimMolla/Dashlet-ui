import {
  colors,
  corners,
  fonts,
  looks,
  type Color,
  type Corner,
  type Font,
  type Look,
} from "@/config/catalog";
import type { ComponentName } from "@/config/catalog";
import { choiceOf, kinds, type Json, type KindName, type Props } from "@/config/playground";
import type { CardLook } from "@/components/dashlet/panel";
import { compact, money, moneyShort, number, percent } from "@/lib/dashlet";

/* A dashboard in the playground is one plain document. This file knows how to check it,
   how to turn it into source code, and how to put it into a link. */

export interface Tile {
  id: string;
  kind: KindName;
  /** Width on a grid of twelve columns. */
  w: number;
  look?: CardLook;
  panel?: { title: string; hint: string };
  props: Props;
}

/** What can be chosen about the frame of a dashboard. The first one is the default. */
export const frames = {
  layout: ["sidebar", "rail", "top"],
  side: ["left", "right"],
  navLook: ["card", "line", "tint", "dark", "solid"],
  mark: ["key", "soft", "bar"],
  spacing: ["normal", "tight", "roomy"],
  bar: ["none", "path", "full"],
} as const;
type Frame = { -readonly [K in keyof typeof frames]: (typeof frames)[K][number] };

export interface Page {
  label: string;
  icon: string;
  /** A count that needs attention. */
  badge?: number;
  /** Starts a new group with this heading. */
  group?: string;
}
/** `bar` is the strip above the page: nothing, the way to this page, or that with search and messages. */
export interface Doc extends Frame {
  /** Product name, next to the logo. */
  name: string;
  /** Page heading and the line under it. */
  title: string;
  about: string;
  /** Label of the main button. */
  action: string;
  /** A search field under the product name. */
  search: boolean;
  /** Who is signed in, and their role. */
  user: string;
  role: string;
  /** Views of the page, under the heading. */
  tabs: string[];
  /** The line at the bottom. */
  status: string;
  /** The first icon is the logo's, the others belong to the pages. */
  icon: string;
  pages: Page[];
  color: Color;
  corner: Corner;
  font: Font;
  cards: Look;
  dark: boolean;
  tiles: Tile[];
}

export const newTile = (kind: KindName, id: string): Tile => {
  const { w, panel, props } = kinds[kind];
  return {
    id,
    kind,
    w,
    ...(panel && { panel: { title: panel.title, hint: panel.hint ?? "" } }),
    props: structuredClone(props) as Props,
  };
};

/** The parts of a document that have an answer even when nobody chose one. */
export const plain = {
  layout: "sidebar",
  side: "left",
  navLook: "card",
  mark: "key",
  spacing: "normal",
  bar: "none",
  search: false,
  user: "",
  role: "",
  tabs: [] as string[],
  status: "",
  corner: "soft",
  dark: false,
} satisfies Partial<Doc>;

/** A starting point: only what differs from the defaults of each part. */
export interface Recipe
  extends Omit<Doc, "tiles" | keyof typeof plain>, Partial<Pick<Doc, keyof typeof plain>> {
  tiles: {
    kind: KindName;
    w?: number;
    look?: CardLook;
    panel?: { title: string; hint?: string };
    props?: Props;
  }[];
}
export const fromRecipe = ({ tiles, ...rest }: Recipe): Doc => ({
  ...structuredClone({ ...plain, ...rest }),
  tiles: tiles.map((t, i) => {
    const base = newTile(t.kind, `t${i + 1}`);
    return {
      ...base,
      w: t.w ?? base.w,
      ...(t.look && { look: t.look }),
      ...(t.panel && { panel: { title: t.panel.title, hint: t.panel.hint ?? "" } }),
      props: { ...base.props, ...structuredClone(t.props) } as Props,
    };
  }),
});

/* ---- values that are not plain data ---- */

const named: Record<string, (v: number) => string> = {
  money,
  moneyShort,
  compact,
  number,
  percent,
};
export const formats = Object.keys(named);
const isFormat = (key: string) => /^(format|\w+Format)$/.test(key);
export const isIcon = (key: string) => key === "icon";

/** "money" is a function of the library, "# kg" puts the number where the # is. */
const toFormat = (text: string) => {
  if (Object.hasOwn(named, text)) return (v: number) => named[text](v);
  if (text.includes("#")) return (v: number) => text.replace("#", String(v));
};

/** Plain values as the component takes them: formats become functions, icon names become icons. */
export function revive(value: Json, icon: (name: string) => React.ReactNode, key = ""): unknown {
  if (Array.isArray(value)) return value.map(v => revive(v, icon));
  if (value && typeof value === "object")
    return Object.fromEntries(
      Object.entries(value)
        .filter(([, v]) => !isEmpty(v))
        .map(([k, v]) => [k, revive(v, icon, k)]),
    );
  if (typeof value !== "string") return value;
  return isFormat(key) ? toFormat(value) : isIcon(key) ? icon(value) : value;
}

/** Left out of the code and never passed on. */
const isEmpty = (v: Json) => v === "" || v === false || v === null;

/** Pages in their groups. */
export const groupsOf = (pages: Page[]) =>
  pages.reduce<{ label?: string; items: Page[] }[]>((all, p) => {
    if (p.group || !all.length) all.push({ ...(p.group && { label: p.group }), items: [] });
    all[all.length - 1].items.push(p);
    return all;
  }, []);

/* ---- the grid ---- */

/** Full width on a phone, two or three in a row on a tablet, then the grid of twelve. */
export const spans: Record<number, string> = {
  2: "@2xl:col-span-2",
  3: "@2xl:col-span-3",
  4: "@2xl:col-span-3 @5xl:col-span-4",
  5: "@2xl:col-span-6 @5xl:col-span-5",
  6: "@2xl:col-span-6",
  7: "@2xl:col-span-6 @5xl:col-span-7",
  8: "@2xl:col-span-6 @5xl:col-span-8",
  9: "@2xl:col-span-6 @5xl:col-span-9",
  10: "@2xl:col-span-6 @5xl:col-span-10",
  11: "@2xl:col-span-6 @5xl:col-span-11",
  12: "col-span-full",
};
export const gridClass = "grid gap-(--gap) @2xl:grid-cols-6 @5xl:grid-cols-12";
export const headingClass = "pt-2 text-lg font-medium tracking-tight";

/* ---- source code ---- */

/** One line of code, and the tile it belongs to. */
export interface Line {
  text: string;
  tile?: string;
}

const WIDTH = 100;
const pascal = (text: string) =>
  text
    .normalize("NFD")
    .replace(/[^\w\s-]/g, "")
    .split(/[\s_-]+/)
    .filter(Boolean)
    .map(w => w[0].toUpperCase() + w.slice(1))
    .join("")
    .replace(/^\d+/, "");
const camel = (text: string) => {
  const p = pascal(text);
  return p && p[0].toLowerCase() + p.slice(1);
};

/** A string in quotes, with the kind of quote that needs less escaping. */
const quote = (s: string) => {
  const json = JSON.stringify(s);
  const [double, single] = [s.split('"').length, s.split("'").length];
  return double > single
    ? `'${json.slice(1, -1).replaceAll('\\"', '"').replaceAll("'", "\\'")}'`
    : json;
};
const keyOf = (k: string) => (/^[A-Za-z_$][\w$]*$/.test(k) ? k : quote(k));
const template = (text: string) =>
  `v => \`${text.replace(/[\\`]|\$(?=\{)/g, "\\$&").replace("#", "${v}")}\``;

class Writer {
  icons = new Set<string>();
  helpers = new Set<string>();

  private word(v: string, key: string, inside: boolean) {
    if (isIcon(key)) {
      this.icons.add(v);
      return `<PikaIcon icon={${v}} />`;
    }
    if (isFormat(key)) {
      if (!Object.hasOwn(named, v)) return template(v);
      this.helpers.add(v);
      // A table hands the whole row over as second argument, so the function is wrapped there.
      return inside ? `v => ${v}(v)` : v;
    }
    return quote(v);
  }

  /** On one line. */
  flat(v: Json, key = "", inside = false): string {
    if (typeof v === "string") return this.word(v, key, inside);
    if (Array.isArray(v)) return `[${v.map(x => this.flat(x)).join(", ")}]`;
    if (v && typeof v === "object") {
      const all = Object.entries(v).filter(([, x]) => !isEmpty(x));
      return all.length
        ? `{ ${all.map(([k, x]) => `${keyOf(k)}: ${this.flat(x, k, true)}`).join(", ")} }`
        : "{}";
    }
    return String(v);
  }

  /** On one line if it fits in what is left of the line, otherwise broken up like Prettier does. */
  value(v: Json, indent: number, used: number, key = "", inside = false): string {
    const line = this.flat(v, key, inside);
    if (!v || typeof v !== "object" || (used + line.length <= WIDTH && !crowded(v))) return line;
    const pad = " ".repeat(indent + 2);
    const end = " ".repeat(indent);
    if (Array.isArray(v)) {
      if (v.every(x => typeof x === "number")) {
        const lines = [pad];
        for (const x of v) {
          const last = lines[lines.length - 1];
          const next = (last === pad ? last : `${last} `) + `${x},`;
          if (next.length > WIDTH) lines.push(`${pad}${x},`);
          else lines[lines.length - 1] = next;
        }
        return `[\n${lines.join("\n")}\n${end}]`;
      }
      const items = v.map(x => `${pad}${this.value(x, indent + 2, indent + 3)},\n`);
      return `[\n${items.join("")}${end}]`;
    }
    const items = Object.entries(v)
      .filter(([, x]) => !isEmpty(x))
      .map(([k, x]) => {
        const head = `${pad}${keyOf(k)}: `;
        return `${head}${this.value(x, indent + 2, head.length + 1, k, true)},\n`;
      });
    return `{\n${items.join("")}${end}}`;
  }

  /** An element with its properties, on one line or one property per line. */
  tag(name: string, props: [string, Json | { code: string }][], indent: number, close: string) {
    const attr = ([k, v]: (typeof props)[number], flat: boolean) => {
      if (v === true) return k;
      if (typeof v === "string" && !isIcon(k) && !isFormat(k) && !/["\\\n&{}]/.test(v))
        return `${k}="${v}"`;
      const code = isCode(v)
        ? v.code
        : flat
          ? this.flat(v, k)
          : this.value(v, indent + 2, indent + 2 + k.length + 3, k);
      return `${k}={${code}}`;
    };
    const line = `<${name}${props.map(p => ` ${attr(p, true)}`).join("")}${close}`;
    const tall = props.some(([, v]) => !isCode(v) && crowded(v as Json));
    if (!tall && !line.includes("\n") && indent + line.length <= WIDTH) return line;
    const pad = " ".repeat(indent + 2);
    const lines = props.map(p => `${pad}${attr(p, false)}\n`).join("");
    return `<${name}\n${lines}${" ".repeat(indent)}${close.trim()}`;
  }
}
const isCode = (v: unknown): v is { code: string } =>
  !!v && typeof v === "object" && Object.keys(v).join() === "code";

/** Prettier always breaks a list of two or more objects or lists that have two or more entries. */
function crowded(v: Json): boolean {
  if (!v || typeof v !== "object") return false;
  if (!Array.isArray(v)) return Object.values(v).some(crowded);
  const size = (x: Json) =>
    x && typeof x === "object" ? Object.values(x).filter(y => !isEmpty(y)).length : 0;
  const lists = v.filter(Array.isArray).length;
  return (
    (v.length > 1 && v.every(x => size(x) > 1) && (lists === 0 || lists === v.length)) ||
    v.some(crowded)
  );
}

const importLine = (names: string[], from: string) => {
  const line = `import { ${names.join(", ")} } from "${from}";`;
  return line.length <= WIDTH
    ? line
    : `import {\n${names.map(n => `  ${n},`).join("\n")}\n} from "${from}";`;
};

/** Text between two tags, in braces when it has characters that mean something there. */
const words = (text: string) => (/[{}<>&]|^\s|\s$|\n|\s\s/.test(text) ? `{${quote(text)}}` : text);

/** These take rows of any shape, so their lists cannot carry a type of their own. */
const generic = ["area-chart", "line-chart", "bar-chart", "radar-chart", "data-table"];
/** Written where they are used: their type depends on the rows next to them. */
const inline = ["series", "columns"];

/** Parts that are a panel themselves and take its card style. */
const cards = [
  "stat-card",
  "compare-card",
  "goal-card",
  "breakdown-card",
  "quota-card",
  "person-card",
  "vitals-card",
  "incident-card",
  "checklist",
  "eval-table",
  "invoice-table",
];
export const hasLook = (kind: KindName) => !!kinds[kind].panel || cards.includes(kinds[kind].part);

export const componentOf = (kind: KindName) =>
  kind === "heading" ? "h3" : pascal(kinds[kind].part);

/** What the shell does when a property is left out. It depends on the layout. */
const frameOf = (layout: Doc["layout"]) => ({
  ...plain,
  layout: "sidebar",
  ...(layout === "top" && { navLook: "line", mark: "soft" }),
});
/** Parts that the frame around the page uses. */
const frameParts = (doc: Doc): ComponentName[] => [
  ...(doc.action ? (["button"] as const) : []),
  ...(doc.search ? (["input"] as const) : []),
  ...(doc.bar !== "none" ? (["page-bar"] as const) : []),
];

/** The whole dashboard as one file. */
export function toCode(doc: Doc): Line[] {
  const w = new Writer();
  const taken = new Set(["props", ...formats]);
  const types = new Map<string, string>();
  const consts: Line[] = [];
  const body: Line[] = [];
  const push = (to: Line[], text: string, tile?: string) =>
    to.push(...text.split("\n").map(t => ({ text: t, tile })));

  for (const t of doc.tiles) {
    const kind = kinds[t.kind];
    const name = componentOf(t.kind);
    const title = String(t.panel?.title || t.props.label || t.props.title || kind.title);
    const { children, ...rest } = t.props;
    const props: [string, Json | { code: string }][] = [];
    let first = true;
    for (const [k, v] of Object.entries(rest)) {
      if (isEmpty(v) || (Array.isArray(v) && !v.length)) continue;
      const long = v && typeof v === "object" && w.flat(v).length > 60;
      if (!long || (inline.includes(k) && generic.includes(kind.part))) {
        props.push([k, v]);
        continue;
      }
      // Longer data moves to the top of the file, where it is easy to replace.
      const base = camel(title) || camel(kind.title);
      let id = first ? base : base + pascal(k);
      for (let n = 2; taken.has(id) || reserved.has(id); n++) id = `${base}${n}`;
      taken.add(id);
      first = false;
      let head = `const ${id}`;
      if (!generic.includes(kind.part)) {
        types.set(kind.part, `${name}Props`);
        head += `: ${name}Props["${k}"]`;
      }
      head += " = ";
      push(consts, `${head}${w.value(v, 0, head.length + 1)};`, t.id);
      props.push([k, { code: id }]);
    }

    const place: [string, Json][] = [["className", spans[t.w]]];
    const text = typeof children === "string" && children ? words(children) : "";
    if (t.kind === "heading") {
      push(body, `        <h3 className="${spans[t.w]} ${headingClass}">${text}</h3>`, t.id);
      continue;
    }
    const look: [string, Json][] = t.look ? [["look", t.look]] : [];
    const part = (indent: number, extra: [string, Json][]) => {
      const pad = " ".repeat(indent);
      const all = [...extra, ...props];
      if (!text) return pad + w.tag(name, all, indent, " />");
      const open = w.tag(name, all, indent, ">");
      const short = `${open}${text}</${name}>`;
      return !open.includes("\n") && indent + short.length <= WIDTH
        ? pad + short
        : `${pad}${open}\n${fill(text, indent + 2)}\n${pad}</${name}>`;
    };
    if (!kind.panel) {
      push(body, part(8, [...place, ...look]), t.id);
      continue;
    }
    const frame: [string, Json][] = [
      ...place,
      ...look,
      ...(Object.entries(t.panel ?? {}) as [string, Json][]).filter(([, v]) => v),
      ...(kind.panel.flush ? [["flush", true] as [string, Json]] : []),
    ];
    push(body, `        ${w.tag("Panel", frame, 8, ">")}`, t.id);
    push(body, part(10, []), t.id);
    push(body, "        </Panel>", t.id);
  }

  const shell: string[] = [];
  const add = (k: string, v: string) => shell.push(`      ${k}${v}`);
  const string = (k: string, v: string) =>
    v && add(k, /["\\\n&{}]/.test(v) ? `={${quote(v)}}` : `="${v}"`);
  /** A property that holds an element, on lines of its own when it does not fit. */
  const element = (k: string, tag: string, props: [string, Json | { code: string }][]) => {
    const code = w.tag(tag, props, 8, " />");
    const line = `={${code}}`;
    add(
      k,
      !code.includes("\n") && 6 + k.length + line.length <= WIDTH
        ? line
        : `={\n        ${code}\n      }`,
    );
  };
  add("data-color", `="${doc.color}"`);
  if (doc.corner !== plain.corner) add("data-corner", `="${doc.corner}"`);
  add("data-font", `="${doc.font}"`);
  add("data-cards", `="${doc.cards}"`);
  if (doc.dark) add("theme", `="dark"`);
  for (const k of ["layout", "side", "navLook", "mark", "spacing"] as const)
    if (doc[k] !== frameOf(doc.layout)[k]) add(k, `="${doc[k]}"`);
  w.icons.add(doc.icon);
  add(
    "brand",
    `={\n        <>\n          <PikaIcon icon={${doc.icon}} className="text-primary-text" />\n          <span>${words(doc.name)}</span>\n        </>\n      }`,
  );
  if (doc.search) {
    w.icons.add("SearchBigIcon");
    element("tools", "Input", [
      ["type", "search"],
      ["aria-label", "Search"],
      ["placeholder", "Search"],
      ["before", { code: "<PikaIcon icon={SearchBigIcon} />" }],
    ]);
  }
  const groups = groupsOf(doc.pages).map(g => ({
    ...(g.label && { label: g.label }),
    items: g.items.map(({ label, icon, badge }) => ({
      label,
      icon,
      ...(doc.pages[0].label === label && doc.pages[0].icon === icon && { active: true }),
      ...(badge && { badge }),
    })),
  }));
  add("nav", `={${w.value(groups, 6, 12)}}`);
  if (doc.user)
    element("account", "Account", [
      ["name", doc.user],
      ...(doc.role ? [["detail", doc.role] as [string, Json]] : []),
    ]);
  if (doc.bar !== "none")
    element("bar", "PageBar", [
      [
        "path",
        [{ label: doc.name, href: "#" }, { label: doc.pages[0]?.label || doc.title }] as Json,
      ],
      ...(doc.bar === "full"
        ? ([
            ["onSearch", { code: "() => {}" }],
            ["notices", { code: "[]" }],
          ] as [string, { code: string }][])
        : []),
    ]);
  string("title", doc.title);
  string("description", doc.about);
  if (doc.action) add("actions", `={<Button>${words(doc.action)}</Button>}`);
  if (doc.tabs.length)
    add(
      "tabs",
      `={${w.value(doc.tabs.map((label, i) => ({ label, ...(!i && { active: true }) })) as Json, 6, 13)}}`,
    );
  string("status", doc.status);

  const used = [
    ...new Set(doc.tiles.filter(t => t.kind !== "heading").map(t => kinds[t.kind].part)),
  ];
  if (doc.tiles.some(t => kinds[t.kind].panel)) used.push("panel");
  for (const p of frameParts(doc)) if (!used.includes(p)) used.push(p);
  const icons = [...w.icons].sort();
  const out: Line[] = [];
  push(
    out,
    [
      `"use client";`,
      "",
      `import { PikaIcon } from "@pikaicons/react";`,
      importLine(icons, "@pikaicons/core-free"),
      ...(w.helpers.size
        ? [`import { ${[...w.helpers].sort().join(", ")} } from "@/lib/dashlet";`]
        : []),
      ...[...used, "dashboard-shell"].sort().map(p => {
        const names =
          p === "dashboard-shell"
            ? [...(doc.user ? ["Account"] : []), "DashboardShell", "type DashboardProps"]
            : [pascal(p), ...(types.has(p) ? [`type ${types.get(p)}`] : [])];
        return importLine(names, `@/components/dashlet/${p}`);
      }),
      "",
    ].join("\n"),
  );
  if (consts.length) out.push(...consts, { text: "" });
  push(
    out,
    [
      `export default function ${pascal(doc.name) || "Dashboard"}(props: DashboardProps) {`,
      "  return (",
      "    <DashboardShell",
      ...shell,
      "      {...props}",
      "    >",
      `      <div className="${gridClass}">${body.length ? "" : "</div>"}`,
    ].join("\n"),
  );
  out.push(...body);
  if (body.length) push(out, "      </div>");
  push(out, "    </DashboardShell>\n  );\n}");
  return out;
}

/** Text over several lines, cut at spaces. */
const fill = (text: string, indent: number) => {
  const pad = " ".repeat(indent);
  if (text.startsWith("{")) return pad + text;
  const lines = [pad];
  for (const word of text.split(" ")) {
    const last = lines[lines.length - 1];
    const next = last === pad ? pad + word : `${last} ${word}`;
    if (next.length > WIDTH && last !== pad) lines.push(pad + word);
    else lines[lines.length - 1] = next;
  }
  return lines.join("\n");
};

const reserved = new Set(
  "break case catch class const continue debugger default delete do else enum export extends false finally for function if implements import in instanceof interface let new null package private protected public return static super switch this throw true try typeof undefined var void while with yield await async of".split(
    " ",
  ),
);

/** "Corner Bakery" is saved as corner-bakery.tsx. */
export const fileName = (doc: Doc) =>
  (pascal(doc.name) || "Dashboard").replace(/(?<=[a-z0-9])(?=[A-Z])/g, "-").toLowerCase();

/** Registry items this dashboard needs, in the order to install them. */
export const partsNeeded = (doc: Doc) => [
  ...new Set([
    "theme",
    "dashboard-shell",
    ...frameParts(doc),
    ...(doc.tiles.some(t => kinds[t.kind].panel) ? ["panel"] : []),
    ...doc.tiles.filter(t => t.kind !== "heading").map(t => kinds[t.kind].part),
  ]),
];

/* ---- documents from outside: a link or the browser's storage ---- */

/** One entry with every key that any of the entries has. */
export const shapeOf = (list: readonly Json[]): Json =>
  list.length && list.every(v => v && typeof v === "object" && !Array.isArray(v))
    ? Object.assign({}, ...list)
    : (list[0] ?? null);

/** Keeps what has the same shape as the sample and drops the rest. */
function fit(v: unknown, sample: Json, part: string, key = "", free = false): Json | undefined {
  if (typeof v === "string") {
    const list = choiceOf(part, key, sample);
    const ok = list
      ? v === "" || list.includes(v)
      : key === "color"
        ? /^var\(--[\w-]+\)$/.test(v)
        : typeof sample === "string";
    return ok ? v.slice(0, 500) : undefined;
  }
  if (typeof v === "number")
    return typeof sample === "number" && Number.isFinite(v) ? v : undefined;
  if (typeof v === "boolean") return typeof sample === "boolean" ? v : undefined;
  if (Array.isArray(v)) {
    if (!Array.isArray(sample)) return undefined;
    const like = shapeOf(sample);
    return v.slice(0, 400).flatMap((x, i) => {
      const ok = fit(x, Array.isArray(like) ? (sample[i] ?? like) : like, part, key, free);
      return ok === undefined ? [] : [ok];
    });
  }
  if (
    v &&
    typeof v === "object" &&
    sample &&
    typeof sample === "object" &&
    !Array.isArray(sample)
  ) {
    const plain = (x: unknown) => typeof x === "string" || typeof x === "number";
    return Object.fromEntries(
      Object.entries(v).flatMap(([k, x]) => {
        const ok = Object.hasOwn(sample, k)
          ? fit(x, sample[k], part, k)
          : free && plain(x) && /^\w{1,40}$/.test(k)
            ? (x as Json)
            : undefined;
        return ok === undefined ? [] : [[k, ok]];
      }),
    );
  }
}

const text = (v: unknown, or = "") => (typeof v === "string" ? v.slice(0, 200) : or);
const oneOf = <T extends string>(v: unknown, list: readonly T[], or: T) =>
  list.includes(v as T) ? (v as T) : or;

/** A safe document from anything. Unknown parts and values of the wrong type are left out. */
export function clean(raw: unknown, icons: readonly string[]): Doc | null {
  if (!raw || typeof raw !== "object" || !Array.isArray((raw as Doc).tiles)) return null;
  const d = raw as Doc;
  const icon = (v: unknown) => oneOf(v, icons, icons[0]);
  const chosen = Object.fromEntries(
    Object.entries(frames).map(([k, list]) => [
      k,
      oneOf(d[k as keyof Frame], list as readonly string[], plain[k as keyof Frame]),
    ]),
  ) as unknown as Frame;
  return {
    ...chosen,
    name: text(d.name, "Dashboard"),
    title: text(d.title),
    about: text(d.about),
    action: text(d.action),
    search: d.search === true,
    user: text(d.user),
    role: text(d.role),
    tabs: (Array.isArray(d.tabs) ? d.tabs : []).slice(0, 8).flatMap(t => text(t) || []),
    status: text(d.status),
    icon: icon(d.icon),
    pages: (Array.isArray(d.pages) ? d.pages : []).slice(0, 16).map(p => {
      const badge = Math.round(Number(p?.badge)) || 0;
      return {
        label: text(p?.label, "Page"),
        icon: icon(p?.icon),
        ...(badge > 0 && { badge: Math.min(badge, 9999) }),
        ...(text(p?.group) && { group: text(p.group) }),
      };
    }),
    color: oneOf(d.color, colors, "blue"),
    corner: oneOf(
      d.corner,
      corners.map(c => c.id),
      "soft",
    ),
    font: oneOf(
      d.font,
      fonts.map(f => f.id),
      "funnel",
    ),
    cards: oneOf(
      d.cards,
      looks.map(l => l.id),
      "line",
    ),
    dark: d.dark === true,
    tiles: d.tiles.slice(0, 80).flatMap((t, i) => {
      if (!t || !Object.hasOwn(kinds, t.kind)) return [];
      const base = newTile(t.kind, `t${i + 1}`);
      const props = Object.entries(base.props).map(([k, sample]) => {
        const free = k === "data" || k === "rows" || k === "series" || k === "columns";
        const own = (t.props as Props | undefined)?.[k];
        const ok = own === undefined ? sample : fit(own, sample, kinds[t.kind].part, k, free);
        const icon = isIcon(k) && !icons.includes(String(ok)) ? "" : ok;
        return [k, icon ?? sample];
      });
      const look =
        hasLook(t.kind) && [...looks.map(l => l.id), "solid"].includes(t.look as never)
          ? t.look
          : undefined;
      return [
        {
          ...base,
          w: Math.min(12, Math.max(2, Math.round(Number(t.w)) || base.w)),
          ...(look && { look }),
          ...(base.panel && {
            panel: {
              title: text(t.panel?.title, base.panel.title),
              hint: text(t.panel?.hint, t.panel ? "" : base.panel.hint),
            },
          }),
          props: Object.fromEntries(props) as Props,
        },
      ];
    }),
  };
}

/* ---- links ---- */

const LIMIT = 400_000;

/** Stops at a size no dashboard needs, so a tiny link cannot unpack into something huge. */
async function pipe(bytes: Uint8Array<ArrayBuffer>, through: GenericTransformStream) {
  const chunks: Uint8Array[] = [];
  let size = 0;
  const reader = new Blob([bytes]).stream().pipeThrough(through).getReader();
  for (let r = await reader.read(); !r.done; r = await reader.read()) {
    size += r.value.length;
    if (size > LIMIT) throw new Error("Too large for a link");
    chunks.push(r.value);
  }
  const all = new Uint8Array(size);
  let at = 0;
  for (const c of chunks) {
    all.set(c, at);
    at += c.length;
  }
  return all;
}

export async function toLink(doc: Doc) {
  const small = await pipe(
    new TextEncoder().encode(JSON.stringify(doc)),
    new CompressionStream("deflate-raw"),
  );
  return btoa(Array.from(small, b => String.fromCharCode(b)).join(""))
    .replaceAll("+", "-")
    .replaceAll("/", "_")
    .replace(/=+$/, "");
}

export async function fromLink(code: string): Promise<unknown> {
  const bytes = Uint8Array.from(atob(code.replaceAll("-", "+").replaceAll("_", "/")), c =>
    c.charCodeAt(0),
  );
  return JSON.parse(
    new TextDecoder().decode(await pipe(bytes, new DecompressionStream("deflate-raw"))),
  );
}
