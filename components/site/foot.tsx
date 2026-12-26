"use client";

import Link from "next/link";
import { components, dashboards } from "@/config/catalog";
import { site } from "@/config/site";
import { buttonStyles } from "@/components/dashlet/button";
import { GitHubMark } from "@/components/dashlet/github-button";
import { MascotRun } from "@/components/dashlet/mascot-run";
import { Frame } from "@/components/site/frame";
import { Logo } from "@/components/site/logo";
import { ColorPicker, flipTheme, reveal, ThemeIcon, useStyle } from "@/components/site/style";

/** The name as a bar chart: how tall each letter's bar is, and how strong its colour. */
const letters: [letter: string, height: number, color: number][] = [
  ["d", 62, 62],
  ["a", 46, 40],
  ["s", 74, 78],
  ["h", 100, 100],
  ["l", 58, 52],
  ["e", 44, 34],
  ["t", 84, 90],
  ["u", 52, 0],
  ["i", 70, 0],
];

const to = (s: string) => ({
  label: dashboards.find(d => d.slug === s)?.title ?? s,
  href: `/industries/${s}`,
});
const slug = (group: string) => `/components#${group.toLowerCase().replaceAll(" ", "-")}`;
const columns = [
  {
    label: "Components",
    links: [
      ...["Cards", "Charts", "Tables", "AI agents", "Generated answers", "Pages"].map(g => ({
        label: g,
        href: slug(g),
      })),
      { label: `All ${components.length} components`, href: "/components" },
    ],
  },
  {
    label: "Business systems",
    links: ["admin", "crm", "erp", "assistant", "settings", "support", "projects"].map(to),
  },
  {
    label: "Industries",
    links: [
      ...["saas", "healthcare", "retail", "logistics", "banking", "manufacturing"].map(to),
      { label: `All ${dashboards.length} screens`, href: "/industries" },
    ],
  },
  {
    label: "Get started",
    links: [
      { label: "Installation", href: "/docs" },
      { label: "Playground", href: "/playground" },
      { label: "Theming", href: "/docs/theming" },
      { label: "MCP server", href: "/docs/mcp" },
      { label: "Agent skill", href: "/skill" },
      { label: "Contributing", href: `${site.repo}/blob/main/contributing.md` },
      { label: "Licence", href: `${site.repo}/blob/main/license.md` },
    ],
  },
];

export function Foot() {
  const [color, setColor] = useStyle("color");
  return (
    <footer className="border-t">
      <Frame className="overflow-hidden">
        <div className="grid gap-x-10 gap-y-12 px-4 pt-16 pb-14 sm:px-10 lg:grid-cols-[1.1fr_2fr]">
          <div>
            <Logo />
            <p className="text-muted-foreground mt-4 max-w-[34ch] text-sm leading-relaxed">
              React components and finished screens for the dashboards companies work in every day.
            </p>
            <a
              href={site.repo}
              className={buttonStyles({ variant: "secondary", size: "sm", className: "mt-5" })}
            >
              <GitHubMark /> GitHub
            </a>
          </div>
          <div className="grid grid-cols-2 gap-x-6 gap-y-10 text-[13.5px] sm:grid-cols-4">
            {columns.map(c => (
              <nav key={c.label} aria-label={c.label}>
                <h2 className="font-sans font-medium">{c.label}</h2>
                <ul className="mt-3">
                  {c.links.map(l => (
                    <li key={l.label}>
                      <Link
                        href={l.href}
                        className="text-muted-foreground hover:text-foreground inline-block py-1.25 transition-colors"
                      >
                        {l.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
            ))}
          </div>
        </div>
        <MascotRun aria-hidden className="h-44 flex-nowrap gap-1 px-4 sm:h-72 sm:gap-2.5 sm:px-10">
          {letters.map(([letter, height, color], i) => (
            <span
              key={i}
              className="font-display flex min-w-0 flex-1 items-end justify-center rounded-t-sm pb-[0.14em] text-[clamp(1.7rem,8vw,6.4rem)] leading-none font-medium text-white shadow-[inset_0_1px_0_rgb(255_255_255/0.35)] sm:rounded-t-lg"
              style={{
                height: `${height * 0.8 + 6}%`,
                background: color
                  ? `color-mix(in oklab, var(--primary) ${color}%, color-mix(in oklab, var(--primary), white 60%))`
                  : "color-mix(in oklab, var(--foreground) 88%, var(--background))",
                color: color ? undefined : "var(--background)",
              }}
            >
              {letter}
            </span>
          ))}
        </MascotRun>
      </Frame>
      <div className="border-t">
        <Frame className="text-muted-foreground flex flex-wrap items-center gap-x-6 gap-y-3 px-4 py-3.5 text-[13px] sm:px-10">
          <p>© 2026 Dashlet UI. Free under the MIT licence.</p>
          <div className="flex items-center gap-3 sm:ml-auto">
            <ColorPicker
              value={color}
              onChange={(c, from) => reveal(() => setColor(c), from)}
              className="gap-0.5 [&_span_span]:size-4"
            />
            <button
              type="button"
              onClick={flipTheme}
              aria-label="Switch between light and dark"
              className="hover:bg-accent hover:text-foreground grid size-8 place-items-center rounded-md"
            >
              <ThemeIcon />
            </button>
          </div>
        </Frame>
      </div>
    </footer>
  );
}
