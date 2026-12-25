import { readFileSync } from "node:fs";
import ts from "typescript";
import { catalog, components, dashboards, looks, titleOf } from "@/config/catalog";
import { site } from "@/config/site";

/* Everything here runs at build time. The source files are the only truth: names of
   props, defaults, descriptions and dependencies are read from the code itself. */

// Every page that calls this is static, so the server never needs the files.
export const read = (path: string) =>
  readFileSync(/* turbopackIgnore: true */ `${process.cwd()}/${path}`, "utf8");
export const fileOf = (slug: string) => `components/dashlet/${slug}.tsx`;

const parsed = new Map<string, ts.SourceFile>();
const parse = (path: string) => {
  if (!parsed.has(path))
    parsed.set(
      path,
      ts.createSourceFile(path, read(path), ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX),
    );
  return parsed.get(path)!;
};

export const importsOf = (path: string) =>
  parse(path)
    .statements.filter(ts.isImportDeclaration)
    .map(s => (s.moduleSpecifier as ts.StringLiteral).text);

const partsIn = (path: string) =>
  importsOf(path)
    .filter(i => i.startsWith("@/components/dashlet/"))
    .map(i => i.slice("@/components/dashlet/".length));

/** Components a dashboard imports, in catalog order. */
export const partsOf = (slug: string) => {
  const used = partsIn(`components/dashboards/${slug}.tsx`);
  return components.filter(c => used.includes(c));
};
export const usedIn = (component: string) =>
  dashboards.filter(d => partsOf(d.slug).includes(component as never));

/* ---- props ---- */

export interface Prop {
  name: string;
  type: string;
  about: string;
  required: boolean;
  initial?: string;
}
export interface Part {
  name: string;
  about: string;
  props: Prop[];
  /** Props taken over from somewhere else: an HTML element or another component. */
  also?: string;
}

const common: Record<string, string> = {
  className: "Classes for the outer element.",
  format: "Turns a value into text.",
  height: "Height in pixels.",
  label: "Name shown on the frame and read to screen readers.",
  value: "The current value.",
  onChange: "Called with the new value.",
  size: "How big it is.",
  items: "What to show, in order.",
  data: "What to plot, one entry per row.",
  title: "The heading.",
  description: "A line under the heading.",
  min: "Lowest value.",
  max: "Highest value.",
  step: "Smallest change.",
  options: "The choices.",
  curve: "How points are joined. “linear” and “step” draw exactly what was measured.",
  criticalAt: "Turns red from this value up.",
  criticalBelow: "Turns red below this value.",
  open: "Whether it is showing.",
  onClose: "Called when someone asks to close it.",
  series: "The fields to draw, each with a label.",
  columns: "The columns, from left to right.",
  rows: "The rows, from top to bottom.",
  status: "Sets the lamp and its colour.",
  color: "Any CSS colour. Defaults to the first chart colour.",
  filters: "The filters to offer, each with its options.",
  align: "Which edge of the button the panel lines up with.",
  side: "Where it appears.",
};

const note = (node: ts.Node) =>
  ts
    .getJSDocCommentsAndTags(node)
    .map(d =>
      typeof d.comment === "string" ? d.comment : (ts.getTextOfJSDocComment(d.comment) ?? ""),
    )
    .join(" ")
    .replace(/\s+/g, " ")
    .trim();

const interfaces = (path: string) =>
  new Map(
    parse(path)
      .statements.filter(ts.isInterfaceDeclaration)
      .map(i => [i.name.text, i]),
  );
const members = (i: ts.InterfaceDeclaration | ts.TypeLiteralNode): Prop[] =>
  [...i.members].filter(ts.isPropertySignature).map(m => {
    const name = m.name.getText();
    return {
      name,
      type: (m.type?.getText() ?? "")
        .replace(/\/\*\*[\s\S]*?\*\//g, "")
        .replace(/\s+/g, " ")
        .replace("keyof typeof ", "")
        .replace(/^\| /, ""),
      about: note(m) || common[name] || "",
      required: !m.questionToken,
    };
  });

/** Lookup tables such as `sizes` are printed as the choices they contain. */
const choices = (path: string, type: string) => {
  const table = parse(path)
    .statements.filter(ts.isVariableStatement)
    .flatMap(s => [...s.declarationList.declarations])
    .find(d => d.name.getText() === type)?.initializer;
  if (!table || !ts.isObjectLiteralExpression(table)) return type;
  return table.properties.map(p => `"${p.name?.getText().replaceAll('"', "")}"`).join(" | ");
};
const aliases: Record<string, [string, string]> = {
  ButtonVariant: ["button", "variants"],
  ButtonSize: ["button", "sizes"],
};

export function describe(slug: string): Part[] {
  const path = fileOf(slug);
  const own = interfaces(path);
  return parse(path)
    .statements.filter(ts.isFunctionDeclaration)
    .filter(
      f =>
        /^[A-Z]/.test(f.name?.text ?? "") &&
        f.modifiers?.some(m => m.kind === ts.SyntaxKind.ExportKeyword),
    )
    .map(f => {
      const arg = f.parameters[0];
      const face = own.get(`${f.name!.text}Props`);
      const initial = new Map(
        arg && ts.isObjectBindingPattern(arg.name)
          ? arg.name.elements
              .filter(e => e.initializer)
              .map(e => [(e.propertyName ?? e.name).getText(), e.initializer!.getText()])
          : [],
      );
      const base = face?.heritageClauses?.[0]?.types[0].getText() ?? arg?.type?.getText() ?? "";
      const props = face ? members(face) : [];
      if (arg?.type && ts.isIntersectionTypeNode(arg.type))
        props.push(...arg.type.types.filter(ts.isTypeLiteralNode).flatMap(members));
      let also = base.match(/ComponentProps<"(\w+)">/)?.[1];
      if (also) also = `every prop of <${also}>`;
      if (base.includes("PlotProps")) {
        const shared = members(interfaces(fileOf("chart")).get("PlotProps")!);
        const only = base.startsWith("Pick")
          ? [...base.matchAll(/"(\w+)"/g)].map(m => m[1])
          : shared.map(p => p.name);
        props.push(
          ...shared.filter(p => only.includes(p.name) && !props.some(q => q.name === p.name)),
        );
      } else if (base.includes("PanelProps")) also = "every prop of <Panel>";
      else if (base.includes("PopoverProps")) also = "every prop of <Popover>";
      return {
        name: f.name!.text,
        about: note(f),
        also,
        props: props
          .map(p => {
            const alias = aliases[p.type];
            return {
              ...p,
              initial: initial.get(p.name),
              type: alias ? choices(fileOf(alias[0]), alias[1]) : choices(path, p.type),
            };
          })
          .sort((a, b) => Number(b.required) - Number(a.required)),
      };
    })
    .filter(p => p.about || p.props.length);
}

/** The first sentence of the component's own comment. */
export const aboutOf = (slug: string) => {
  const parts = describe(slug);
  const wanted = slug.replaceAll("-", "");
  return (
    (parts.find(p => p.name.toLowerCase() === wanted) ?? parts.find(p => p.about))?.about ?? ""
  );
};

/** One group of parts as plain text, for coding agents: what each is for and what it takes. */
export const referenceOf = (group: (typeof catalog)[number]) =>
  [
    `# ${group.group}`,
    group.about,
    ...group.items.flatMap(slug => [
      `## ${slug}`,
      ...describe(slug)
        .filter(p => p.about || p.props.length)
        .flatMap(p => [
          `**\`${p.name}\`** ${p.about}`,
          p.props
            .map(
              q =>
                `- \`${q.name}${q.required ? "" : "?"}: ${q.type}\`${q.initial ? ` = \`${q.initial}\`` : ""}${q.about ? `. ${q.about}` : ""}`,
            )
            .join("\n"),
          p.also ? `Also takes ${p.also}.` : "",
        ]),
    ]),
  ]
    .filter(Boolean)
    .join("\n\n") + "\n";

/* ---- registry for the shadcn CLI ---- */

type Rules = { [key: string]: string | Rules };

/** CSS as nested objects. Rules with the same selector are merged. */
export function cssTree(css: string): Rules {
  const text = css.replace(/\/\*[\s\S]*?\*\//g, "");
  let i = 0;
  const block = (): Rules => {
    const out: Rules = {};
    let word = "";
    for (; i < text.length; i++) {
      const c = text[i];
      if (c === "{") {
        i++;
        const key = word.trim().replace(/\s+/g, " ");
        out[key] = { ...(out[key] as Rules), ...block() };
        word = "";
      } else if (c === "}") return out;
      else if (c === ";") {
        const line = word.trim().replace(/\s+/g, " ");
        const cut = line.startsWith("@") ? -1 : line.indexOf(":");
        if (cut < 0) out[line] = {};
        else out[line.slice(0, cut)] = line.slice(cut + 1).trim();
        word = "";
      } else word += c;
    }
    return out;
  };
  return block();
}

const pick = (rules: Rules, test: (key: string) => boolean) =>
  Object.fromEntries(Object.entries(rules).filter(([k]) => test(k))) as Record<string, string>;
/** The CLI wants the names of variables without the two dashes. */
const vars = (rules: Record<string, string>, value = (v: string) => v) =>
  Object.fromEntries(Object.entries(rules).map(([k, v]) => [k.slice(2), value(v)]));

/** light-dark(a, b) as [a, b]. Any other value is the same by day and by night. */
export const sides = (value: string): [light: string, dark: string] => {
  const inner = value.match(/^light-dark\((.*)\)$/)?.[1] ?? "";
  let open = 0;
  const cut = [...inner].findIndex(c => {
    open += c === "(" ? 1 : c === ")" ? -1 : 0;
    return c === "," && !open;
  });
  return cut < 0 ? [value, value] : [inner.slice(0, cut).trim(), inner.slice(cut + 1).trim()];
};

/** Names the parts use and shadcn does not have. They come with every part. */
const extra =
  /^--(color-)?(tray|soft|primary-text|good|warn|critical|chart-6|blue|teal|orange|violet|rose|gold|green)|^--(animate|shadow|radius-xs|font-figure|font-display)/;

/**
 * app/globals.css as two items. "core" has what the parts need in any app: it never touches a
 * colour the app already has. "theme" is the rest. A name is set by one of them or, for colours,
 * by both, and then the theme wins: its rules are written below the :root and .dark of the app.
 */
function styles() {
  const css = cssTree(read("app/globals.css")) as Record<string, Rules>;
  const inline = css["@theme inline"];
  const base = css["@layer base"];
  const colors = {
    ...css[":root, .light, .dark"],
    ...css[":root, .light, .dark, [data-color]"],
  };
  // Without the theme there is no tint, and these two follow the colours of the app.
  const own = [
    { "primary-text": "oklch(from var(--primary) min(l, 0.52) c h)" },
    { "primary-text": "oklch(from var(--primary) max(l, 0.77) min(c, 0.13) h)" },
  ];
  const loose = (side: 0 | 1) => ({
    ...vars(
      pick(colors, k => extra.test(k)),
      v => sides(v)[side].replace(/var\(--(tint|hue)\)/g, "var(--$1, 0)"),
    ),
    ...own[side],
    "chart-6": "oklch(from color-mix(in oklab, var(--chart-1), var(--chart-2)) l c h)",
  });
  const { ".dark": night, ...rules } = pick(css as Rules, k => !k.startsWith("@"));
  return {
    core: {
      cssVars: {
        theme: vars(
          pick(inline, k => extra.test(k)),
          // Numbers and titles keep the font of the app until the theme sets another one.
          v => v.replace(/^(var\(--font-\w+), .*$/, "$1, inherit)"),
        ),
        light: loose(0),
        dark: loose(1),
      },
      css: {
        ...pick(inline, k => k.startsWith("@keyframes")),
        ...pick(css as Rules, k => /^@(utility|layer components)/.test(k)),
        "@layer base": pick(base, k => k.includes("dialog")),
      },
    },
    theme: {
      cssVars: { theme: vars(pick(inline, k => k.startsWith("--") && !extra.test(k))) },
      css: {
        ...rules,
        // Not ".dark": the CLI would add this to the app's own block, above our :root, and lose.
        "html.dark, .dark": night,
        "@layer base": base,
      },
    },
  };
}

/** The Google fonts of app/layout.tsx. "font-onest" adds Onest to the layout of an app. */
const fonts = Object.fromEntries(
  [...read("app/layout.tsx").matchAll(/= ([A-Z]\w+)\(\{(.*?)\}\)/gs)].map(([, name, options]) => {
    const variable = options.match(/variable: "(--[\w-]+)"/)![1];
    const weight = options.match(/weight: "(\d+)"/)?.[1];
    return [variable.slice(2), { name, variable, weight }];
  }),
);
const fontItem = (key: string) => {
  const { name, variable, weight } = fonts[key];
  const family = name.replaceAll("_", " ");
  return {
    $schema: schema,
    name: key,
    type: "registry:font",
    title: family,
    description: `${family} from Google Fonts. Switch it on with data-font.`,
    files: [],
    font: {
      provider: "google",
      import: name,
      variable,
      subsets: ["latin"],
      ...(weight && { weight: [weight] }),
      // For apps without next/font.
      family: `'${family}${weight ? "" : " Variable"}', ${/Serif/.test(name) ? "serif" : /Mono/.test(name) ? "monospace" : "sans-serif"}`,
      dependency: `@fontsource${weight ? "" : "-variable"}/${name.toLowerCase().replaceAll("_", "-")}`,
    },
  };
};

/** The fonts behind a value of data-font. The theme brings the default ones. */
const fontsOf = (id?: string) => {
  const css = cssTree(read("app/globals.css"));
  const rule = css[`[data-font="${id}"]`] ?? css[":root, [data-font]"];
  return [...new Set([...JSON.stringify(rule).matchAll(/--(font-[\w-]+)\)/g)].map(m => m[1]))];
};

/** How a dashboard is dressed, read from the attributes of its frame. */
export const styleOf = (slug: string) => {
  const code = read(`components/dashboards/${slug}.tsx`);
  const value = (name: string) => code.match(new RegExp(`\\s${name}="([\\w-]+)"`))?.[1];
  const cards = value("data-cards") ?? "line";
  const worn = [...code.matchAll(/\slook=("\w+"|\{.*?\})/g)].flatMap(
    m => m[1].match(/\w+(?=")/g) ?? [],
  );
  return {
    color: value("data-color") ?? "blue",
    font: value("data-font") ?? "funnel",
    cards,
    /** Card styles that single panels wear instead. */
    others: ["solid", ...looks.map(l => l.id)].filter(l => l !== cards && worn.includes(l)),
    layout: value("layout") ?? "sidebar",
    dark: value("theme") === "dark",
  };
};

/** What to install, in order, for a screen to look the way it does on this site. */
export const kitOf = (slug: string) => [
  "theme",
  ...fontsOf(styleOf(slug).font).filter(f => !fontsOf().includes(f)),
  slug,
];

export const at = (name: string) => `${site.url}/r/${name}.json`;
const schema = "https://ui.shadcn.com/schema/registry-item.json";
const file = (path: string, type: string) => ({ path, type, target: path, content: read(path) });

/** Outside packages, in the version this site runs on, and other registry items. */
const needs = (paths: string[]) => {
  const all = [...new Set(paths.flatMap(importsOf))];
  const versions = JSON.parse(read("package.json")).dependencies;
  return {
    dependencies: all.filter(i => !/^(@\/|react$|next)/.test(i)).map(i => `${i}@${versions[i]}`),
    registryDependencies: [
      "core",
      ...all.filter(i => i.startsWith("@/components/dashlet/")).map(i => i.split("/").pop()!),
    ].map(at),
  };
};

export const registryNames = [
  "core",
  "theme",
  ...components,
  ...dashboards.map(d => d.slug),
  ...Object.keys(fonts),
] as const;

export function registryItem(name: string) {
  const board = dashboards.find(d => d.slug === name);
  if (name in fonts) return fontItem(name);
  if (name === "core")
    return {
      $schema: schema,
      name,
      type: "registry:lib",
      title: "Core",
      description:
        "Helpers, the twelve card styles and the extra colours. It comes with every part.",
      files: [file("lib/dashlet.ts", "registry:lib")],
      ...styles().core,
    };
  if (name === "theme")
    return {
      $schema: schema,
      name,
      type: "registry:style",
      title: "Dashlet theme",
      description: "The full look: seven colours, eight fonts, and a light and a dark side.",
      registryDependencies: ["core", ...fontsOf()].map(at),
      files: [],
      ...styles().theme,
      docs: `Set the look on any element with data-color, data-font and data-cards. See ${site.url}/docs/theming`,
    };
  if (board) {
    const main = `components/dashboards/${name}.tsx`;
    const local = importsOf(main).filter(
      i => i === "@/lib/demo" || i.startsWith("@/components/dashboards/"),
    );
    const paths = [main, ...local.map(i => `${i.slice(2)}.ts`)];
    return {
      $schema: schema,
      name,
      type: "registry:block",
      title: `${board.title} dashboard`,
      description: board.about,
      categories: ["dashboard", board.area.toLowerCase()],
      ...needs(paths),
      files: paths.map(p => file(p, p.startsWith("lib") ? "registry:lib" : "registry:component")),
      docs: `The ${board.title} screen is drawn for this theme and font: npx shadcn@latest add ${kitOf(name).slice(0, -1).map(at).join(" ")}`,
    };
  }
  if (!components.includes(name as never)) return null;
  return {
    $schema: schema,
    name,
    type: "registry:component",
    title: titleOf(name),
    description: aboutOf(name),
    ...needs([fileOf(name)]),
    files: [file(fileOf(name), "registry:component")],
  };
}
