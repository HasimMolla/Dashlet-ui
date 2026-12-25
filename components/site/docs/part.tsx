import Link from "next/link";
import { PikaIcon } from "@pikaicons/react";
import { ArrowRightIcon, ChevronDownIcon } from "@pikaicons/core-free";
import { anchorOf, catalog, components, titleOf, type ComponentName } from "@/config/catalog";
import { playable } from "@/config/playground";
import { site } from "@/config/site";
import { aboutOf, at, describe, fileOf, importsOf, read, usedIn } from "@/lib/registry";
import { buttonStyles } from "@/components/dashlet/button";
import { Code, Highlight } from "@/components/site/code";
import { Command } from "@/components/site/command";
import { CopyButton } from "@/components/site/copy-button";
import { Switcher } from "@/components/site/docs/switcher";
import { DocPage, DocSection, Go } from "@/components/site/docs/page";
import { CopyText } from "@/components/site/industries/copy-text";
import { designOf } from "@/components/site/industries/design";
import { Board, Demo, Thumb } from "@/components/site/live";
import { PropsTable, Words } from "@/components/site/props-table";
import { Stage } from "@/components/site/stage";
import { cn } from "@/lib/utils";

const promptFor = (
  slug: string,
  demo: string,
) => `Add the "${titleOf(slug)}" part from ${site.name} to this React project.

What it is for: ${aboutOf(slug).replaceAll("`", "")}

1. Run: npx shadcn@latest add ${at(slug)}
2. The part is then in ${fileOf(slug)}. The comments in that file explain its props.
3. Use it like the example below. The names and numbers are samples: replace them with our own data
   and keep the shape.

${demo}`;

const list = new Intl.ListFormat("en");

export function PartPage({ slug }: { slug: ComponentName }) {
  const title = titleOf(slug);
  const group = catalog.find(g => (g.items as readonly string[]).includes(slug))!;
  const demo = read(`components/demos/${slug}.tsx`).trim();
  const imports = importsOf(fileOf(slug));
  const files = [
    fileOf(slug),
    ...imports.filter(i => i.startsWith("@/lib/")).map(i => `${i.slice(2)}.ts`),
  ];
  const parts = imports
    .filter(i => i.startsWith("@/components/dashlet/"))
    .map(i => i.split("/").pop()!);
  const packages = imports.filter(i => !/^(@\/|react$)/.test(i));
  const props = describe(slug).filter(p => p.props.length || p.also);

  // Start at another screen on every page, so that they do not all show the same three.
  const place = components.indexOf(slug);
  const used = usedIn(slug);
  const first = used.length && place % used.length;
  const screens = [...used.slice(first), ...used.slice(0, first)];
  const [shown, others] = [screens.slice(0, 2), screens.slice(2)];
  const [before, after] = [components[place - 1], components[place + 1]];

  const command = `npx shadcn@latest add ${at(slug)}`;
  const toc = [
    ["demo", "Preview"],
    ["install", "Installation"],
    ...(props.length ? [["props", "Props"] as const] : []),
    ...(shown.length ? [["screens", "In use"] as const] : []),
  ] as const;

  return (
    <DocPage
      crumbs={[
        ["Components", "/components"],
        [group.group, `/components#${anchorOf(group.group)}`],
        [title],
      ]}
      title={title}
      about={<Words>{aboutOf(slug)}</Words>}
      actions={
        <>
          <CopyText text={promptFor(slug, demo)}>Copy prompt</CopyText>
          {playable.includes(slug) && (
            <Link
              href={`/playground#add=${slug}`}
              className={buttonStyles({ variant: "secondary" })}
            >
              Open in the playground
            </Link>
          )}
        </>
      }
      toc={[...toc]}
    >
      <section id="demo" aria-label="Preview" className="mt-9 scroll-mt-24">
        <Stage
          source={demo}
          fluid={demo.includes("w-full")}
          code={<Highlight className="sm:p-2">{demo}</Highlight>}
        >
          <Demo name={slug} />
        </Stage>
      </section>

      <DocSection
        id="install"
        title="Installation"
        about={
          <>
            {parts.length > 0 ? (
              <>
                Adds this part together with{" "}
                {list.formatToParts(parts).map(({ type, value }, i) =>
                  type === "element" ? (
                    <Go key={i} href={`/docs/${value}`}>
                      {titleOf(value)}
                    </Go>
                  ) : (
                    value
                  ),
                )}
                .
              </>
            ) : (
              "Adds one file."
            )}{" "}
            First time here? <Go href="/docs">Prepare your project</Go>.
          </>
        }
      >
        <Switcher
          label="How to install"
          items={[
            { label: "Command", content: <Command add={at(slug)} /> },
            {
              label: "By hand",
              content: (
                <>
                  <p className="text-muted-foreground max-w-[64ch] text-sm leading-relaxed text-pretty">
                    Put {files.length > 1 ? "these files" : "this file"} in the same place in your
                    project.
                    {packages.length > 0 && (
                      <>
                        {" "}
                        Install{" "}
                        <code className="text-foreground font-mono text-xs">
                          {packages.join(" ")}
                        </code>
                        .
                      </>
                    )}
                    {parts.length > 0 &&
                      " The parts named above have their file on their own page."}
                  </p>
                  <div className="bg-tray ring-foreground/6 mt-4 space-y-1.5 rounded-xl p-1.5 ring-1 ring-inset">
                    {files.map((path, i) => (
                      <details
                        key={path}
                        open={i === 0}
                        className="group bg-card shadow-raised overflow-hidden rounded-lg"
                      >
                        <summary className="hover:bg-muted flex list-none items-center gap-2.5 px-3.5 py-2.5 text-xs focus-visible:-outline-offset-2 [&::-webkit-details-marker]:hidden">
                          <PikaIcon
                            icon={ChevronDownIcon}
                            size={14}
                            aria-hidden
                            className="text-muted-foreground shrink-0 -rotate-90 transition-transform group-open:rotate-0 motion-reduce:transition-none"
                          />
                          <span className="min-w-0 font-mono break-all">{path}</span>
                          <span className="text-muted-foreground ml-auto whitespace-nowrap">
                            {read(path).trim().split("\n").length} lines
                          </span>
                        </summary>
                        <Code className="max-h-[32rem] rounded-none border-t shadow-none">
                          {read(path)}
                        </Code>
                      </details>
                    ))}
                  </div>
                </>
              ),
            },
            {
              label: "Ask your agent",
              content: (
                <div className="bg-tray ring-foreground/6 rounded-xl p-1.5 ring-1 ring-inset">
                  <div className="flex items-center justify-between pb-1.5 pl-2.5 text-[13px]">
                    <span className="text-muted-foreground">For any coding agent</span>
                    <CopyButton text={promptFor(slug, demo)} label="Copy the prompt" />
                  </div>
                  <pre className="bg-card shadow-raised max-h-80 overflow-auto rounded-lg px-4 py-3.5 font-mono text-xs leading-relaxed whitespace-pre-wrap">
                    {`Add the "${title}" part from ${site.name} to this React project.\n\n1. Run: ${command}\n2. Read the comments in ${fileOf(slug)}. They explain every prop.\n3. Start from the example that comes with this prompt, and put our own data in.`}
                  </pre>
                  <p className="text-muted-foreground px-2.5 pt-2.5 pb-1.5 text-[13px] text-pretty">
                    The copied text also holds the full example. With the{" "}
                    <Go href="/docs/mcp">MCP server</Go> connected, “Add the {title.toLowerCase()}{" "}
                    from Dashlet” is enough.
                  </p>
                </div>
              ),
            },
          ]}
        />
      </DocSection>

      {props.length > 0 && (
        <DocSection id="props" title="Props">
          <div className="space-y-10">
            {props.map(p => (
              <section key={p.name}>
                {props.length > 1 && (
                  <div className="mb-3">
                    <h3 className="font-mono text-sm font-medium break-words">{`<${p.name}>`}</h3>
                    <p className="text-muted-foreground mt-1 max-w-[64ch] text-sm text-pretty">
                      <Words>{p.about}</Words>
                    </p>
                  </div>
                )}
                <PropsTable part={p} />
              </section>
            ))}
          </div>
        </DocSection>
      )}

      {shown.length > 0 && (
        <DocSection
          id="screens"
          title={used.length === 1 ? "In use in one screen" : `In use in ${used.length} screens`}
        >
          <ul className={cn("grid gap-4", shown.length > 1 && "sm:grid-cols-2")}>
            {shown.map(d => {
              const s = designOf(d.slug);
              return (
                <li
                  key={d.slug}
                  className="group bg-tray ring-foreground/6 relative rounded-xl p-1.5 ring-1 ring-inset"
                >
                  <Thumb width={1180} className="bg-background shadow-raised h-52 rounded-lg">
                    <Board
                      slug={d.slug}
                      data-color={s.color}
                      data-font={s.font}
                      data-cards={s.cards}
                    />
                  </Thumb>
                  <p className="flex items-center gap-1.5 px-2.5 pt-2.5 pb-1.5 text-[13px] font-medium">
                    <Link href={`/industries/${d.slug}`} className="after:absolute after:inset-0">
                      {d.title}
                    </Link>
                    <PikaIcon
                      icon={ArrowRightIcon}
                      size={14}
                      aria-hidden
                      className="text-muted-foreground transition-transform group-hover:translate-x-0.5"
                    />
                  </p>
                </li>
              );
            })}
          </ul>
          {others.length > 0 && (
            <p className="text-muted-foreground mt-4 text-sm">
              Also in{" "}
              {list.formatToParts(others.map(d => d.slug)).map(({ type, value }, i) =>
                type === "element" ? (
                  <Go key={i} href={`/industries/${value}`}>
                    {others.find(d => d.slug === value)!.title}
                  </Go>
                ) : (
                  value
                ),
              )}
              .
            </p>
          )}
        </DocSection>
      )}

      <nav aria-label="Previous and next part" className="mt-20 grid gap-3 sm:grid-cols-2">
        {[before, after].map(
          (o, i) =>
            o && (
              <Link
                key={o}
                href={`/docs/${o}`}
                className={cn(
                  "bg-card hover:bg-muted shadow-raised rounded-lg px-4 py-3.5 transition-colors",
                  i && "text-right sm:col-start-2",
                )}
              >
                <span className="text-muted-foreground block text-xs">
                  {i ? "Next" : "Previous"}
                </span>
                <span className="mt-0.5 block text-sm font-medium">{titleOf(o)}</span>
              </Link>
            ),
        )}
      </nav>
    </DocPage>
  );
}
