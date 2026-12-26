"use client";

import * as React from "react";
import Link from "next/link";
import { PikaIcon } from "@pikaicons/react";
import { ArrowRightIcon, ChevronDownIcon } from "@pikaicons/core-free";
import { dashboards } from "@/config/catalog";
import { Art, type ArtName } from "@/components/site/art";
import { cn } from "@/lib/utils";

interface Entry {
  href: string;
  label: string;
  about?: string;
  art: ArtName;
}
interface Menu {
  /** The white card at the left, with a line about every entry. */
  main: { title: string; items: Entry[] };
  /** The quiet list at the right. */
  more: { title: string; items: Entry[]; columns?: 1 | 2 };
  foot: { title: string; items: { href: string; label: string }[] };
}

const screen = (slug: (typeof dashboards)[number]["slug"], about?: string): Entry => ({
  href: `/industries/${slug}`,
  label: dashboards.find(d => d.slug === slug)!.title,
  about,
  art: slug,
});

export const industriesMenu: Menu = {
  main: {
    title: "Every company needs these",
    items: [
      screen("admin", "People, roles, keys and the audit log."),
      screen("crm", "Companies, offers and what comes next."),
      screen("erp", "Orders, stock, production and cash."),
      screen("assistant", "Questions in plain words, answers with a chart."),
      screen("settings", "Account, billing, people and notifications."),
    ],
  },
  more: {
    title: "By industry",
    columns: 2,
    items: (
      [
        "saas",
        "healthcare",
        "retail",
        "logistics",
        "banking",
        "manufacturing",
        "education",
        "real-estate",
        "hotel",
        "energy",
        "cloud",
        "ai",
      ] as const
    ).map(slug => screen(slug)),
  },
  foot: {
    title: "Not sure which one?",
    items: [
      { href: "/industries", label: `All ${dashboards.length} screens` },
      { href: "/playground", label: "Build your own" },
    ],
  },
};

export const resourcesMenu: Menu = {
  main: {
    title: "Get started",
    items: [
      {
        href: "/docs",
        label: "Installation",
        about: "Set up a project in two steps.",
        art: "package",
      },
      {
        href: "/docs/mcp",
        label: "MCP server",
        about: "Connect Claude Code, Cursor or Codex.",
        art: "plug",
      },
      { href: "/skill", label: "Agent skill", about: "The same knowledge, as files.", art: "book" },
      {
        href: "/docs/theming",
        label: "Theming",
        about: "Your colour, font, corners and cards.",
        art: "swatches",
      },
    ],
  },
  more: {
    title: "Explore",
    items: [
      { href: "/components", label: "All components", art: "tiles" },
      { href: "/components#charts", label: "Charts", art: "sheets" },
      { href: "/components#ai-agents", label: "AI agent parts", art: "terminal" },
      { href: "/playground", label: "Playground", art: "canvas" },
    ],
  },
  foot: {
    title: "Open source",
    items: [{ href: "/llms.txt", label: "llms.txt" }],
  },
};

const heading = "text-muted-foreground px-2.5 text-[13px]";

/** A link in the header with a large panel. A mouse opens it by pointing, everything else by pressing. */
export function NavMenu({ label, menu }: { label: string; menu: Menu }) {
  const id = React.useId();
  const anchor = `--${id.replace(/[^\w-]/g, "")}`;
  const panel = React.useRef<HTMLDivElement>(null);
  const timer = React.useRef<ReturnType<typeof setTimeout>>(undefined);
  const point = (e: React.PointerEvent, open: boolean) => {
    if (e.pointerType !== "mouse") return;
    clearTimeout(timer.current);
    timer.current = setTimeout(
      () => (open ? panel.current?.showPopover() : panel.current?.hidePopover()),
      open ? 60 : 160,
    );
  };
  const close = () => panel.current?.hidePopover();
  return (
    <>
      <button
        type="button"
        popoverTarget={id}
        onPointerEnter={e => point(e, true)}
        onPointerLeave={e => point(e, false)}
        style={{ anchorName: anchor } as React.CSSProperties}
        className="group/menu text-muted-foreground hover:bg-accent hover:text-foreground flex items-center gap-1 rounded-md px-3 py-1.5 font-medium transition-colors"
      >
        {label}
        <PikaIcon icon={ChevronDownIcon} size={14} aria-hidden />
      </button>
      <div
        ref={panel}
        id={id}
        popover="auto"
        onPointerEnter={e => point(e, true)}
        onPointerLeave={e => point(e, false)}
        style={
          {
            positionAnchor: anchor,
            positionArea: "bottom span-right",
            positionTryFallbacks: "flip-inline",
          } as React.CSSProperties
        }
        className="bg-tray text-foreground shadow-float ring-foreground/6 menu-in rounded-2xl p-1.5 ring-1 ring-inset supports-[position-area:bottom]:inset-auto supports-[position-area:bottom]:mt-2.5"
      >
        <div className="flex">
          <nav
            aria-label={menu.main.title}
            className="bg-card shadow-raised w-[23rem] rounded-xl p-2.5 pt-3.5"
          >
            <p className={heading}>{menu.main.title}</p>
            <ul className="mt-2">
              {menu.main.items.map(e => (
                <li key={e.label}>
                  <Link
                    href={e.href}
                    onClick={close}
                    className="group hover:bg-accent flex items-center gap-3.5 rounded-lg p-2 transition-colors"
                  >
                    <span className="bg-muted ring-foreground/6 grid size-12 shrink-0 place-items-center rounded-md ring-1 ring-inset">
                      <Art name={e.art} className="size-10" />
                    </span>
                    <span className="min-w-0">
                      <span className="block text-[14.5px] leading-5 font-medium">{e.label}</span>
                      <span className="text-muted-foreground block text-[13px]">{e.about}</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <nav aria-label={menu.more.title} className="p-2.5 pt-3.5 pl-4">
            <p className={heading}>{menu.more.title}</p>
            <ul className={cn("mt-2 grid gap-x-1", menu.more.columns === 2 && "grid-cols-2")}>
              {menu.more.items.map(e => (
                <li key={e.label}>
                  <Link
                    href={e.href}
                    onClick={close}
                    className="group hover:bg-foreground/5 flex min-w-44 items-center gap-3 rounded-lg px-2 py-1.5 text-[14px] font-medium transition-colors"
                  >
                    <span className="bg-card shadow-raised grid size-9 shrink-0 place-items-center rounded-md">
                      <Art name={e.art} className="size-7.5" />
                    </span>
                    {e.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
        <div className="flex items-center gap-5 px-5 pt-3 pb-2 text-[13px]">
          <p className="text-muted-foreground mr-auto">{menu.foot.title}</p>
          {menu.foot.items.map(e => (
            <Link
              key={e.label}
              href={e.href}
              onClick={close}
              className="hover:text-primary-text flex items-center gap-1.5 rounded-xs font-medium"
            >
              {e.label} <PikaIcon icon={ArrowRightIcon} size={14} aria-hidden />
            </Link>
          ))}
        </div>
      </div>
    </>
  );
}
