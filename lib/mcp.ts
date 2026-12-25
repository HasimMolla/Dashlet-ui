import { catalog, colors, corners, fonts, looks } from "@/config/catalog";
import { kinds, shelf, type KindName } from "@/config/playground";
import parts from "@/config/parts.json" with { type: "json" };
import { site } from "@/config/site";
import { clean, fileName, frames, toCode, toLink } from "@/lib/playground";
import { iconNames } from "@/components/site/playground/icons";

/* What a coding agent can ask the library. Everything is read-only: no accounts, nothing is
   stored, and the only thing that comes in is the name of a part or a description of a screen. */

const add = (names: string[]) =>
  `npx shadcn@latest add ${names.map(n => `${site.url}/r/${n}.json`).join(" ")}`;
const words = (text: string) =>
  text
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter(Boolean);
const group = (name: string) =>
  parts
    .filter(p => p.group === name)
    .map(p => `- ${p.name}: ${p.about}`)
    .join("\n");
const oneOf = (list: readonly string[]) => ({ type: "string", enum: list });
const ids = (list: readonly { id: string }[]) => list.map(x => x.id);

export class Hint extends Error {}

interface Tool {
  title: string;
  description: string;
  properties: Record<string, object>;
  required?: string[];
  run: (input: Record<string, unknown>) => string | Promise<string>;
}

const list = (v: unknown): string[] =>
  (Array.isArray(v) ? v : typeof v === "string" ? [v] : []).map(String);

/** Places in `given` that did not make it into `kept`, so an agent learns what it got wrong. */
function lost(given: unknown, kept: unknown, at = ""): string[] {
  if (Array.isArray(given) && Array.isArray(kept))
    return given.length === kept.length
      ? given.flatMap((v, i) => lost(v, kept[i], `${at}[${i}]`))
      : [`${at}: ${given.length - kept.length} of ${given.length} entries were not understood`];
  if (given && typeof given === "object" && kept && typeof kept === "object")
    return Object.entries(given).flatMap(([k, v]) =>
      k in kept ? lost(v, kept[k as never], at ? `${at}.${k}` : k) : [`${at}.${k} is not known`],
    );
  return given === kept || given === "" ? [] : [`${at}: ${JSON.stringify(given)} was not used`];
}

export const tools: Record<string, Tool> = {
  list_parts: {
    title: "Find parts",
    description:
      "Lists the parts of Dashlet UI (charts, cards, tables, agent parts, controls, layout) with what each one is for. Search in plain words, such as 'where do customers leave' or 'approve an agent action', or leave everything out for the whole list.",
    properties: {
      search: { type: "string", description: "What you need, in plain words." },
      group: { ...oneOf(catalog.map(g => g.group)), description: "Only this group." },
    },
    run({ search, group: only }) {
      const wanted = words(String(search ?? ""));
      if (!wanted.length)
        return catalog
          .filter(g => !only || g.group === only)
          .map(g => `## ${g.group}\n${g.about}\n${group(g.group)}`)
          .join("\n\n");
      const found = parts
        .filter(p => !only || p.group === only)
        .map(p => {
          const name = words(p.name);
          const rest = words(`${p.group} ${p.about} ${p.props}`);
          const score = wanted.reduce(
            (sum, w) =>
              sum +
              (name.includes(w) ? 6 : name.some(n => n.startsWith(w) || w.startsWith(n)) ? 3 : 0) +
              Math.min(3, rest.filter(r => r === w || (w.length > 3 && r.startsWith(w))).length),
            0,
          );
          return { p, score };
        })
        .filter(x => x.score > 0)
        .sort((a, b) => b.score - a.score)
        .slice(0, 12);
      if (!found.length)
        throw new Hint("Nothing matches these words. Try others, or call list_parts without them.");
      return found.map(({ p }) => `- ${p.name} (${p.group}): ${p.about}`).join("\n");
    },
  },

  get_part: {
    title: "Read parts",
    description:
      "Returns the props, a working example and the install command of one to five parts. Call it before you write code with a part: props are never guessed.",
    properties: {
      names: {
        type: "array",
        items: { type: "string" },
        minItems: 1,
        maxItems: 5,
        description: "Names from list_parts, such as stat-card.",
      },
    },
    required: ["names"],
    run({ names }) {
      const wanted = list(names).slice(0, 5);
      if (!wanted.length)
        throw new Hint('Say which parts to read, such as {"names": ["stat-card"]}.');
      const found = wanted.flatMap(n => parts.find(p => p.name === n) ?? []);
      const missing = wanted.filter(n => !found.some(p => p.name === n));
      if (!found.length)
        throw new Hint(`No part is called ${missing.join(", ")}. list_parts has the names.`);
      return [
        `Install, in the folder of the project:\n${add(found.map(p => p.name))}`,
        ...found.map(
          p =>
            `${p.props}\n\nDocumentation: ${site.url}/docs/${p.name}\n\nExample, with sample data to replace:\n\`\`\`tsx\n${p.example}\n\`\`\``,
        ),
        ...(missing.length ? [`Not found: ${missing.join(", ")}`] : []),
      ].join("\n\n");
    },
  },

  get_theme: {
    title: "Read the theme",
    description:
      "How to set colours, corners, fonts, card styles and dark mode, and which layouts the dashboard frame has.",
    properties: {},
    run: () =>
      `Install once: ${add(["theme"])}

Set these on <html>, or on any element to change only what is inside:
- data-color: ${colors.join(", ")}. For a brand colour set --primary and --chart-1 in CSS.
- data-corner: ${ids(corners).join(", ")}. Or set --radius.
- data-font: ${ids(fonts).join(", ")}. The font has to be loaded first: ${site.url}/docs/theming#fonts
- data-cards: ${looks.map(l => `${l.id} (${l.about})`).join(" ")} One <Panel look="…"> can differ.
- class "dark" or "light". The nearest one decides.

The frame of a screen is <DashboardShell>:
${Object.entries(frames)
  .filter(([k]) => k !== "bar")
  .map(([k, v]) => `- ${k}: ${v.join(", ")}`)
  .join("\n")}

Colours in your own code: bg-background, bg-card, bg-tray, bg-muted, text-foreground, text-muted-foreground, text-primary-text, border, and good, warn, critical for meaning. Always put a sign or a word next to those three.`,
  },

  list_cards: {
    title: "Read cards for build_dashboard",
    description:
      "The cards that build_dashboard can place. Without kinds: their names by the question they answer. With kinds: sample props of each, to copy the shape from.",
    properties: {
      kinds: { type: "array", items: oneOf(Object.keys(kinds)), maxItems: 12 },
    },
    run({ kinds: wanted }) {
      const names = list(wanted).filter((n): n is KindName => Object.hasOwn(kinds, n));
      if (!names.length)
        return shelf
          .map(
            s =>
              `## ${s.ask}\n${Object.entries(s.kinds)
                .map(([k, v]) => `- ${k}: ${v.title} (width ${v.w} of 12)`)
                .join("\n")}`,
          )
          .join("\n\n");
      return names
        .map(n => {
          const { w, panel, props } = kinds[n];
          return `## ${n}\n${JSON.stringify({ kind: n, w, ...(panel && { panel }), props })}`;
        })
        .join("\n\n");
    },
  },

  build_dashboard: {
    title: "Build a dashboard",
    description:
      "Turns a description of a screen into a link where the person sees it and changes it by hand, one install command, and the source code. Call list_cards for the shape of props first. Use it for a new screen; for a change to existing code, use get_part.",
    properties: {
      dashboard: {
        type: "object",
        properties: {
          name: { type: "string", description: "Name of the product, next to the logo." },
          title: { type: "string", description: "Heading of the page." },
          about: { type: "string", description: "A line under the heading, such as the period." },
          action: { type: "string", description: "Label of the main button. Empty for none." },
          layout: oneOf(frames.layout),
          side: oneOf(frames.side),
          navLook: { ...oneOf(frames.navLook), description: "How the navigation looks." },
          mark: { ...oneOf(frames.mark), description: "How the open page is marked." },
          spacing: oneOf(frames.spacing),
          bar: { ...oneOf(frames.bar), description: "Strip above the page." },
          search: { type: "boolean", description: "A search field in the navigation." },
          user: { type: "string", description: "Who is signed in. Empty for none." },
          role: { type: "string" },
          tabs: { type: "array", items: { type: "string" }, maxItems: 8 },
          status: { type: "string", description: "A line at the bottom." },
          icon: { ...oneOf(iconNames), description: "Logo." },
          pages: {
            type: "array",
            maxItems: 16,
            description: "Navigation. The first page is the open one.",
            items: {
              type: "object",
              properties: {
                label: { type: "string" },
                icon: { type: "string", description: "One of the names that the logo can have." },
                badge: { type: "integer", description: "A count that needs attention." },
                group: { type: "string", description: "Starts a group with this heading." },
              },
              required: ["label"],
            },
          },
          color: oneOf(colors),
          corner: oneOf(ids(corners)),
          font: oneOf(ids(fonts)),
          cards: { ...oneOf(ids(looks)), description: "Style of all cards." },
          dark: { type: "boolean" },
          tiles: {
            type: "array",
            maxItems: 80,
            description:
              "Cards in reading order on a grid of 12 columns. Let each row add up to 12.",
            items: {
              type: "object",
              properties: {
                kind: { type: "string", description: "From list_cards." },
                w: { type: "integer", minimum: 2, maximum: 12 },
                look: { ...oneOf([...ids(looks), "solid"]), description: "Only this card." },
                panel: {
                  type: "object",
                  properties: { title: { type: "string" }, hint: { type: "string" } },
                },
                props: { type: "object", description: "Same shape as the sample in list_cards." },
              },
              required: ["kind"],
            },
          },
        },
        required: ["name", "title", "tiles"],
      },
    },
    required: ["dashboard"],
    async run({ dashboard }) {
      const doc = clean(dashboard, iconNames);
      if (!doc?.tiles.length)
        throw new Hint("Give at least one card in tiles. Their names are in list_cards.");
      const code = toCode(doc)
        .map(l => l.text)
        .join("\n");
      const link = await toLink(doc);
      const wrong = lost(dashboard, doc).slice(0, 12);
      return [
        `Show it to the person and let them change it by hand:\n${site.url}/playground#d=${link}`,
        `Add it to the project, with everything it needs:\nnpx shadcn@latest add ${site.url}/r/play/${link}.json`,
        ...(wrong.length ? [`Left out or replaced by the default:\n- ${wrong.join("\n- ")}`] : []),
        `components/${fileName(doc)}.tsx:\n\`\`\`tsx\n${code}\n\`\`\``,
      ].join("\n\n");
    },
  },
};

export const instructions = `Dashlet UI is a React library for dashboards. Its parts are copied into the project as source files.
For a part: list_parts, then get_part, then run the install command and use the example.
For a whole screen: list_cards, then build_dashboard, then give the person the playground link before you install it.
Use the person's own data and words. Sample numbers never stay in a finished screen.`;
