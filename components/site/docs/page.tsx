import Link from "next/link";
import { PikaIcon } from "@pikaicons/react";
import { ChevronRightIcon } from "@pikaicons/core-free";
import { Toc } from "@/components/site/docs/toc";
import { cn } from "@/lib/utils";

export type Crumb = readonly [label: string, href?: string];

/** Every page of the documentation: where you are, a title, the text and a list of its headings. */
export function DocPage({
  crumbs,
  title,
  about,
  actions,
  toc,
  children,
}: {
  crumbs: Crumb[];
  title: string;
  about: React.ReactNode;
  actions?: React.ReactNode;
  /** Headings by id. Sections with these ids are in the text. */
  toc?: (readonly [id: string, label: string])[];
  children: React.ReactNode;
}) {
  return (
    <div className={toc && "gap-14 xl:grid xl:grid-cols-[minmax(0,1fr)_11rem]"}>
      <article className="min-w-0">
        <nav aria-label="You are here" className="text-muted-foreground text-[13px]">
          <ol className="flex flex-wrap items-center gap-1.5">
            {crumbs.map(([label, href], i) => (
              <li key={label} className="flex items-center gap-1.5">
                {i > 0 && <PikaIcon icon={ChevronRightIcon} size={12} aria-hidden />}
                {href ? (
                  <Link href={href} className="hover:text-foreground rounded-xs">
                    {label}
                  </Link>
                ) : (
                  <span aria-current="page" className="text-foreground">
                    {label}
                  </span>
                )}
              </li>
            ))}
          </ol>
        </nav>
        <header className="mt-5 flex flex-wrap items-end justify-between gap-x-10 gap-y-5">
          <div>
            <h1 className="font-display text-3xl leading-tight font-medium tracking-[-0.03em] sm:text-[2.25rem]">
              {title}
            </h1>
            <p className="text-muted-foreground mt-2.5 max-w-[60ch] text-[15px] leading-relaxed text-pretty">
              {about}
            </p>
          </div>
          {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
        </header>
        {children}
      </article>
      {toc && <Toc items={toc} />}
    </div>
  );
}

/** A heading that can be linked to, with its text. */
export const DocSection = ({
  id,
  title,
  about,
  className,
  children,
}: {
  id: string;
  title: string;
  about?: React.ReactNode;
  className?: string;
  children: React.ReactNode;
}) => (
  <section id={id} aria-labelledby={`${id}-title`} className={cn("mt-16 scroll-mt-24", className)}>
    <h2
      id={`${id}-title`}
      className="font-display text-[1.375rem] leading-tight font-medium tracking-[-0.02em]"
    >
      <a href={`#${id}`} className="rounded-xs hover:underline hover:underline-offset-4">
        {title}
      </a>
    </h2>
    {about && (
      <p className="text-muted-foreground mt-2 max-w-[64ch] text-[15px] leading-relaxed text-pretty">
        {about}
      </p>
    )}
    <div className="mt-5">{children}</div>
  </section>
);

/** A link inside a sentence. */
export const Go = ({ href, children }: { href: string; children: React.ReactNode }) => (
  <Link
    href={href}
    className="text-foreground decoration-foreground/30 rounded-xs underline underline-offset-4 hover:decoration-current"
  >
    {children}
  </Link>
);

/** Steps with a line between their numbers. */
export const Steps = ({ children }: { children: React.ReactNode }) => (
  <ol className="[counter-reset:step]">{children}</ol>
);
export const Step = ({
  title,
  about,
  children,
}: {
  title: string;
  about: React.ReactNode;
  children?: React.ReactNode;
}) => (
  <li className="group relative pb-9 pl-11 [counter-increment:step] last:pb-0">
    <span
      aria-hidden
      className="bg-card font-figure shadow-raised absolute top-0 left-0 grid size-7 place-items-center rounded-full text-xs font-medium before:content-[counter(step)]"
    />
    <span
      aria-hidden
      className="absolute top-9 bottom-2 left-3.5 border-l border-dashed group-last:hidden"
    />
    <h3 className="pt-0.5 text-[15px] leading-6 font-medium">{title}</h3>
    <p className="text-muted-foreground mt-1 max-w-[62ch] text-sm leading-relaxed text-pretty">
      {about}
    </p>
    {children && <div className="mt-4">{children}</div>}
  </li>
);
