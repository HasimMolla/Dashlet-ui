import Link from "next/link";
import { components, type ComponentName } from "@/config/catalog";
import { aboutOf, at, registryItem } from "@/lib/registry";
import { buttonStyles } from "@/components/dashlet/button";
import { Heading, Section } from "@/components/site/frame";
import { Boards } from "@/components/site/home/boards";
import { Canvas } from "@/components/site/home/canvas";
import { Charts } from "@/components/site/home/charts";
import { Hero } from "@/components/site/home/hero";
import { Close } from "@/components/site/home/close";
import { Agent } from "@/components/site/home/agent";
import { Connect } from "@/components/site/home/connect";
import { Questions } from "@/components/site/home/questions";
import { Studio } from "@/components/site/home/studio";
import { Install, type Pick } from "@/components/site/home/install";

const picks: ComponentName[] = [
  "stat-card",
  "data-table",
  "area-chart",
  "heatmap",
  "board",
  "sankey-chart",
  "candlestick-chart",
  "org-chart",
  "timeline-chart",
  "treemap",
];

/** Every file one install writes, the parts it is made of included. */
function filesOf(name: string, seen = new Set<string>()): Pick["files"] {
  if (seen.has(name)) return [];
  seen.add(name);
  const item = registryItem(name);
  if (!item) return [];
  const own = item.files.map(f => ({ path: f.path, lines: f.content.split("\n").length - 1 }));
  const needs = "registryDependencies" in item ? item.registryDependencies : [];
  return [
    ...own,
    ...needs!.flatMap(url => filesOf(url.split("/").pop()!.replace(".json", ""), seen)),
  ];
}

export function Landing() {
  return (
    <>
      <Hero />
      <Canvas />
      <Section className="border-t-0">
        <Heading
          title="Take one part, or a whole screen"
          action={
            <>
              <Link href="/components" className={buttonStyles()}>
                All {components.length} components
              </Link>
              <Link href="/docs" className={buttonStyles({ variant: "secondary" })}>
                How installing works
              </Link>
            </>
          }
        >
          One command puts the source into your project. From then on it is your code: read it,
          change it, and no update can break it.
        </Heading>
        <Install
          picks={picks.map(name => ({
            name,
            about: aboutOf(name),
            at: at(name),
            files: filesOf(name),
          }))}
        />
      </Section>
      <Section>
        <Heading title="A finished screen for your trade">
          A hospital watches beds, a warehouse watches trucks. Each screen starts from what people
          in that job look at first, and adapts from a wall display down to a phone.
        </Heading>
        <Boards />
      </Section>
      <Section>
        <Heading title="Charts that answer a question">
          Drawn as plain SVG, with no chart library behind them. Every one can be read with the
          arrow keys, turned into a table with one click, and told apart by colour-blind readers.
        </Heading>
        <Charts />
      </Section>
      <Section>
        <Heading title="Design the whole screen, then take the code">
          Choose where the navigation stands, how cards look and how much air there is. Drag cards,
          type in your own numbers, and copy a page that runs. No account.
        </Heading>
        <Studio />
      </Section>
      <Section>
        <Agent />
      </Section>
      <Section className="dark bg-background text-foreground">
        <Connect />
      </Section>
      <Section>
        <Questions />
      </Section>
      <Section>
        <Close />
      </Section>
    </>
  );
}
