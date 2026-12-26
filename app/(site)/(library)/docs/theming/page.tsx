import type { Metadata } from "next";
import { colors, corners, fonts, looks } from "@/config/catalog";
import { site } from "@/config/site";
import { Panel } from "@/components/dashlet/panel";
import { Code } from "@/components/site/code";
import { DocPage, DocSection, Go } from "@/components/site/docs/page";
import { ThemeLab } from "@/components/site/docs/theme-lab";

export const metadata: Metadata = {
  title: "Theming",
  description: "Change the colour, corners, font and card style of every part with one line.",
};

const tokens = [
  ["--primary", "The main colour: buttons, the open page, links"],
  ["--background", "Behind everything"],
  ["--card", "Cards, menus and dialogs"],
  ["--tray", "The sidebar and the trays around cards"],
  ["--muted", "Quiet fills, such as a selected row"],
  ["--foreground, --muted-foreground", "Text, and text that can wait"],
  ["--border, --input", "Lines, and the outline of fields"],
  ["--chart-1 to --chart-6", "Series in a chart, in this order"],
  ["--good, --warn, --critical", "What a figure means. Always used with a sign or a word"],
  ["--radius", "The corner of a card. Smaller things follow it"],
];
const mono = "font-mono text-[12.5px]";

export default function Theming() {
  return (
    <DocPage
      crumbs={[["Components", "/components"], ["Theming"]]}
      title="Theming"
      about="Four choices change every part at once. Each is one attribute, on the whole page or on a single box. Try them here: this site follows along."
      toc={[
        ["colour", "Colour"],
        ["corners", "Corners"],
        ["cards", "Cards"],
        ["fonts", "Fonts"],
        ["dark", "Light and dark"],
        ["tokens", "Variables"],
      ]}
    >
      <ThemeLab />

      <DocSection
        id="colour"
        title="Colour"
        about={
          <>
            Seven palettes come with the theme: {colors.join(", ")}. Each one sets the main colour,
            a slight tint of the greys and six chart colours that stay apart for people with colour
            blindness. For your own brand, set two variables:
          </>
        }
      >
        <Code lang="css">{`:root {
  --primary: light-dark(#0b6e4f, #2fa57c);
  --chart-1: var(--primary);
}`}</Code>
      </DocSection>

      <DocSection
        id="corners"
        title="Corners"
        about={`Choose ${corners.map(c => c.name.toLowerCase()).join(", ")} with data-corner, or give --radius a size of your own.`}
      >
        <Code lang="css">{`:root {
  --radius: 10px;
}`}</Code>
      </DocSection>

      <DocSection
        id="cards"
        title="Cards"
        about={
          <>
            Set <code className={mono}>data-cards</code> on a box and every panel inside it follows.
            Set <code className={mono}>look</code> on one panel to make only that one different.
          </>
        }
      >
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {looks.map(l => (
            <li key={l.id}>
              <Panel title={l.name} hint={`"${l.id}"`} look={l.id} className="h-full">
                <p className="text-muted-foreground text-[13px] text-pretty">{l.about}</p>
              </Panel>
            </li>
          ))}
        </ul>
      </DocSection>

      <DocSection
        id="fonts"
        title="Fonts"
        about={
          <>
            Load the font under the name in the list, then set{" "}
            <code className={mono}>data-font</code>. All figures have the same width in all of them,
            so columns of numbers line up.
          </>
        }
      >
        <div className="bg-tray ring-foreground/6 rounded-xl p-1.5 ring-1 ring-inset">
          <ul className="bg-card shadow-raised divide-y rounded-lg">
            {fonts.map(f => (
              <li
                key={f.id}
                data-font={f.id}
                className="flex flex-wrap items-baseline gap-x-6 gap-y-1 px-4 py-3"
              >
                <span className="font-display w-44 text-lg">{f.name}</span>
                <span className="font-figure text-muted-foreground text-sm">$48,210.50 up 12%</span>
                <code className="text-muted-foreground ml-auto font-mono text-xs">
                  {`data-font="${f.id}"`}
                </code>
              </li>
            ))}
          </ul>
        </div>
      </DocSection>

      <DocSection
        id="dark"
        title="Light and dark"
        about="Every colour has two values. The nearest box with the class light or dark decides, so a dark sidebar can stand in a light page."
      >
        <Code>{`<html className="dark">
  {/* This card stays light. */}
  <Panel className="light" title="Invoice 2041">…</Panel>
</html>`}</Code>
      </DocSection>

      <DocSection
        id="tokens"
        title="Variables"
        about={
          <>
            They use the names of shadcn themes, so an existing theme carries over. The full list is
            in the CSS file that <Go href="/docs">step 2 of the installation</Go> writes.
          </>
        }
      >
        <div className="bg-tray ring-foreground/6 rounded-xl p-1.5 ring-1 ring-inset">
          <dl className="bg-card shadow-raised divide-y rounded-lg text-[13.5px]">
            {tokens.map(([name, about]) => (
              <div
                key={name}
                className="grid gap-x-6 gap-y-0.5 px-4 py-2.5 sm:grid-cols-[17rem_minmax(0,1fr)]"
              >
                <dt className={mono}>{name}</dt>
                <dd className="text-muted-foreground">{about}</dd>
              </div>
            ))}
          </dl>
        </div>
        <p className="text-muted-foreground mt-4 text-sm">
          {site.name} has no theme provider and no context. It is CSS, so it also works in a server
          component.
        </p>
      </DocSection>
    </DocPage>
  );
}
