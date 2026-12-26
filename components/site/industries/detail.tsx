import Link from "next/link";
import { PikaIcon } from "@pikaicons/react";
import {
  ArrowRightIcon,
  ChevronDownIcon,
  ChevronRightIcon,
  DownloadDownIcon,
  ExternalLinkSquareIcon,
} from "@pikaicons/core-free";
import { components, dashboards, fonts, titleOf } from "@/config/catalog";
import { site } from "@/config/site";
import { at, kitOf, partsOf, read, registryItem } from "@/lib/registry";
import { buttonStyles } from "@/components/dashlet/button";
import { Art } from "@/components/site/art";
import { Code } from "@/components/site/code";
import { Command } from "@/components/site/command";
import { Step, Steps } from "@/components/site/docs/page";
import { Heading, Section } from "@/components/site/frame";
import { ScreenCard } from "@/components/site/industries/card";
import { CopyText } from "@/components/site/industries/copy-text";
import { designOf } from "@/components/site/industries/design";
import { questions } from "@/components/site/industries/questions";
import { DemoTile } from "@/components/site/live";
import { Viewer } from "@/components/site/viewer";

type Screen = (typeof dashboards)[number];

const nameOf = (slug: string) =>
  read(`components/dashboards/${slug}.tsx`).match(/export default function (\w+)/)![1];

const promptFor = (d: Screen, add: string) => `Add the ${d.title} dashboard from ${
  site.name
} to this React project.

1. Run: npx shadcn@latest add ${add}
2. Show <${nameOf(d.slug)} /> from components/dashboards/${d.slug}.tsx on a page of its own.
3. The names and numbers in that file are examples. Replace them with our own data and keep the shape of each list, so the charts and tables keep working.
4. Take out the parts we have no data for. Do not make up numbers to fill them.
5. Change the look with data-color, data-font and data-cards on <${nameOf(d.slug)} />. The choices are listed at ${site.url}/docs/theming`;

export function Detail({ d }: { d: Screen }) {
  const design = designOf(d.slug);
  const name = nameOf(d.slug);
  const parts = partsOf(d.slug);
  const add = kitOf(d.slug).map(at).join(" ");
  const prompt = promptFor(d, add);
  const near = dashboards.filter(o => o.area === d.area && o !== d);
  const { files } = registryItem(d.slug) as { files: { path: string; content: string }[] };
  return (
    <>
      <Section className="border-t-0">
        <div className="pixels pointer-events-none absolute inset-x-0 top-0 h-80 [--fade-at:100%]" />
        <div className="relative px-4 pt-8 pb-16 sm:px-10 sm:pt-10 sm:pb-20">
          <nav aria-label="You are here" className="text-muted-foreground text-[13px]">
            <ol className="flex items-center gap-1.5">
              <li>
                <Link href="/industries" className="hover:text-foreground rounded-xs">
                  Industries
                </Link>
              </li>
              <PikaIcon icon={ChevronRightIcon} size={12} aria-hidden />
              <li>
                <Link
                  href={`/industries#${d.area.toLowerCase()}`}
                  className="hover:text-foreground rounded-xs"
                >
                  {d.area}
                </Link>
              </li>
            </ol>
          </nav>
          <header className="mt-6 mb-10 flex flex-wrap items-end justify-between gap-x-10 gap-y-6">
            <div>
              <Art name={d.slug} playing className="mb-5 -ml-2 size-28 sm:size-36" />
              <h1 className="font-display text-[2.5rem] leading-none font-medium tracking-[-0.04em] sm:text-[3.25rem]">
                {d.title}
              </h1>
              <p className="text-muted-foreground mt-4 max-w-[52ch] text-base leading-relaxed text-pretty">
                {d.about}
              </p>
            </div>
            <div className="flex flex-wrap gap-2.5">
              <a href="#install" className={buttonStyles()}>
                <PikaIcon icon={DownloadDownIcon} /> Get this screen
              </a>
              <a href={`/view/${d.slug}`} className={buttonStyles({ variant: "secondary" })}>
                <PikaIcon icon={ExternalLinkSquareIcon} /> Full screen
              </a>
            </div>
          </header>
          <Viewer slug={d.slug} name={name} design={design} />
          <dl className="mt-10 grid gap-x-10 gap-y-6 sm:grid-cols-3">
            {questions[d.slug].map((q, i) => (
              <div key={q} className="border-t pt-4">
                <dt className="text-muted-foreground font-figure text-xs">Question {i + 1}</dt>
                <dd className="mt-1.5 text-[17px] font-medium tracking-tight text-balance">{q}</dd>
              </div>
            ))}
          </dl>
        </div>
      </Section>

      <Section id="install" className="bg-tray scroll-mt-14">
        <Heading title="Take it into your project">
          The screen, its {parts.length} parts, the theme and the{" "}
          {fonts.find(f => f.id === design.font)!.name} font come with one command. Everything on it
          is an example until you put your own data in.
        </Heading>
        <div className="grid grid-cols-[minmax(0,1fr)] gap-x-14 gap-y-12 px-4 pb-20 sm:px-10 sm:pb-28 lg:grid-cols-2">
          <div className="min-w-0">
            <Steps>
              <Step title="Add it" about="Run this in a React project with Tailwind CSS 4.">
                <Command add={add} />
              </Step>
              <Step title="Show it" about="The screen fills the page it stands on.">
                <Code>{`import ${name} from "@/components/dashboards/${d.slug}";

export default function Page() {
  return <${name} />;
}`}</Code>
              </Step>
              <Step
                title="Put your own data in"
                about="Every list is at the top of the file. Keep its shape and the charts and tables keep working."
              />
            </Steps>
          </div>
          <div className="min-w-0">
            <div className="bg-card shadow-raised rounded-xl">
              <div className="flex items-center justify-between gap-4 border-b py-2 pr-2 pl-4">
                <h3 className="text-[13px] font-medium">Or give this to your coding agent</h3>
                <CopyText text={prompt} size="sm" variant="secondary">
                  Copy
                </CopyText>
              </div>
              <pre className="text-muted-foreground p-4 font-mono text-[12.5px] leading-relaxed wrap-anywhere whitespace-pre-wrap">
                {prompt}
              </pre>
            </div>
          </div>
        </div>
      </Section>

      <Section>
        <Heading
          title="What it is made of"
          action={
            <Link href="/components" className={buttonStyles({ variant: "secondary" })}>
              All {components.length} components <PikaIcon icon={ArrowRightIcon} />
            </Link>
          }
        >
          {parts.length} parts, all in your project after the install. Each one also works on its
          own.
        </Heading>
        <ul className="grid gap-4 px-4 pb-20 sm:grid-cols-2 sm:px-10 sm:pb-28 lg:grid-cols-4">
          {parts.map(p => (
            <li
              key={p}
              className="group bg-tray ring-foreground/6 relative min-w-0 rounded-xl p-1.5 ring-1 ring-inset"
            >
              <DemoTile
                name={p}
                min={0.45}
                className="bg-background shadow-raised h-44 rounded-lg max-sm:hidden"
              />
              <h3 className="flex items-center justify-between gap-2 px-2.5 pt-2.5 pb-1.5 text-[13px] font-medium">
                <Link href={`/docs/${p}`} className="after:absolute after:inset-0">
                  {titleOf(p)}
                </Link>
                <PikaIcon
                  icon={ArrowRightIcon}
                  size={14}
                  aria-hidden
                  className="text-muted-foreground transition-transform group-hover:translate-x-0.5"
                />
              </h3>
            </li>
          ))}
        </ul>
      </Section>

      <Section aria-labelledby="source">
        <div className="px-4 pt-16 pb-16 sm:px-10 sm:pt-20 sm:pb-24">
          <h2 id="source" className="mb-6 text-xl font-medium tracking-tight">
            Source code
          </h2>
          <div className="bg-tray ring-foreground/6 grid gap-1.5 rounded-2xl p-1.5 ring-1 ring-inset">
            {files.map(f => (
              <details key={f.path} className="group bg-card shadow-raised min-w-0 rounded-xl">
                <summary className="flex cursor-pointer list-none items-center gap-3 rounded-xl px-4 py-3 text-[13px] [&::-webkit-details-marker]:hidden">
                  <PikaIcon
                    icon={ChevronDownIcon}
                    size={16}
                    aria-hidden
                    className="text-muted-foreground shrink-0 -rotate-90 transition-transform group-open:rotate-0 motion-reduce:transition-none"
                  />
                  <span className="min-w-0 font-mono break-all">{f.path}</span>
                  <span className="text-muted-foreground ml-auto whitespace-nowrap">
                    {f.content.trim().split("\n").length} lines
                  </span>
                </summary>
                <div className="border-t p-1.5">
                  <Code className="max-h-[40rem] shadow-none">{f.content}</Code>
                </div>
              </details>
            ))}
          </div>
        </div>
      </Section>

      <Section>
        <div className="px-4 pt-16 pb-20 sm:px-10 sm:pt-20 sm:pb-28">
          <h2 className="mb-6 text-xl font-medium tracking-tight">
            More for {d.area.toLowerCase()}
          </h2>
          <ul className="grid gap-4 lg:grid-cols-3">
            {near.map(o => (
              <ScreenCard key={o.slug} screen={o} small />
            ))}
          </ul>
        </div>
      </Section>
    </>
  );
}
