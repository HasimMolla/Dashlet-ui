"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { PikaIcon, type IconSvgElement } from "@pikaicons/react";
import {
  BookmarkIcon,
  BotIcon,
  BurgerMenuThreeIcon,
  ChatIcon,
  ChevronDownIcon,
  FileIcon,
  GraphBarLineIcon,
  GridDashboard02Icon,
  LayerOneIcon,
  NotificationBellOnIcon,
  SearchBigIcon,
  SidebarMenuIcon,
  ToggleOnIcon,
  UserIcon,
} from "@pikaicons/core-free";
import { catalog, titleOf } from "@/config/catalog";
import { Button } from "@/components/dashlet/button";
import { Input } from "@/components/dashlet/input";
import { Picked } from "@/components/site/frame";
import { guides } from "@/components/site/docs/guides";

interface Group {
  name: string;
  icon: IconSvgElement;
  fresh?: boolean;
  links: { href: string; label: string }[];
}
const icons: Record<(typeof catalog)[number]["group"], IconSvgElement> = {
  Cards: GridDashboard02Icon,
  Charts: GraphBarLineIcon,
  Tables: BurgerMenuThreeIcon,
  "AI agents": BotIcon,
  "Generated answers": ChatIcon,
  Admin: UserIcon,
  Pages: FileIcon,
  Controls: ToggleOnIcon,
  Feedback: NotificationBellOnIcon,
  Layout: SidebarMenuIcon,
  Basics: LayerOneIcon,
};
const fresh = ["AI agents", "Generated answers", "Admin", "Pages"];
const groups: Group[] = [
  { name: "Guides", icon: BookmarkIcon, links: guides },
  ...catalog.map(g => ({
    name: g.group,
    icon: icons[g.group],
    fresh: fresh.includes(g.group),
    links: g.items.map(c => ({ href: `/docs/${c}`, label: titleOf(c) })),
  })),
];

/** The structure of the library. A sidebar on wide screens, and a sheet under a slim bar on small ones. */
export function DocsNav() {
  const path = usePathname();
  const router = useRouter();
  const [query, setQuery] = React.useState("");
  const nav = React.useRef<HTMLElement>(null);
  const list = React.useRef<HTMLDivElement>(null);

  const reveal = () => {
    const box = list.current!;
    const link = box.querySelector("[aria-current]");
    if (!link) return;
    const y = link.getBoundingClientRect().top - box.getBoundingClientRect().top;
    if (y < 40 || y > box.clientHeight - 60) box.scrollTop += y - box.clientHeight / 3;
  };
  React.useEffect(() => nav.current!.hidePopover(), [path]);

  const here = groups.find(g => g.links.some(l => l.href === path)) ?? groups[0];
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const searching = words.length > 0;
  React.useEffect(reveal, [path, searching]);

  const found = groups
    .map(g => ({
      ...g,
      links: g.links.filter(l =>
        words.every(w => `${l.label} ${g.name}`.toLowerCase().includes(w)),
      ),
    }))
    .filter(g => g.links.length);

  return (
    <>
      <div className="bg-background/90 sticky top-15 z-30 border-b backdrop-blur-md lg:hidden">
        <button
          type="button"
          popoverTarget="library"
          className="flex h-12 w-full items-center gap-2.5 px-4 text-[15px] sm:px-6"
        >
          <span className="sr-only">Parts and guides. You are at</span>
          <PikaIcon icon={here.icon} size={16} aria-hidden />
          <span className="text-muted-foreground">{here.name}</span>
          <span className="truncate font-medium">
            {here.links.find(l => l.href === path)?.label}
          </span>
          <PikaIcon icon={ChevronDownIcon} size={18} aria-hidden className="ml-auto shrink-0" />
        </button>
      </div>
      <nav
        ref={nav}
        id="library"
        popover="auto"
        aria-label="Library"
        onToggle={reveal}
        className="bg-tray text-foreground ring-foreground/6 inset-x-0 top-27 bottom-0 h-auto w-auto flex-col ring-1 ring-inset sm:right-auto sm:w-80 lg:sticky lg:inset-auto lg:top-[4.5rem] lg:my-3 lg:ml-3 lg:flex lg:h-[calc(100dvh-5.25rem)] lg:w-auto lg:self-start lg:rounded-2xl [&:popover-open]:flex"
      >
        <form
          role="search"
          className="p-3 pb-2"
          onSubmit={e => {
            e.preventDefault();
            if (searching && found.length) router.push(found[0].links[0].href);
          }}
        >
          <Input
            aria-label="Find a part"
            placeholder="Find a part"
            value={query}
            before={<PikaIcon icon={SearchBigIcon} />}
            onChange={e => setQuery(e.target.value)}
            onKeyDown={e => {
              if (e.key !== "Escape" || !query) return;
              e.preventDefault();
              setQuery("");
            }}
          />
        </form>
        <div
          ref={list}
          className="min-h-0 flex-1 [scrollbar-width:none] overflow-y-auto overscroll-contain [mask-image:linear-gradient(transparent,black_0.75rem,black_calc(100%-2rem),transparent)] px-3 pt-2 pb-8"
        >
          {found.map(g => (
            <details
              key={g.name + searching} // a new one, so that a group the visitor closed still shows its matches
              open={
                searching || path === "/components" || g.name === here.name || g.name === "Guides"
              }
              className="group"
            >
              <summary className="hover:text-foreground flex h-9 list-none items-center gap-2.5 rounded-md px-2 text-[13px] font-medium focus-visible:-outline-offset-2 [&::-webkit-details-marker]:hidden">
                <PikaIcon icon={g.icon} size={16} aria-hidden className="text-muted-foreground" />
                {g.name}
                {g.fresh && (
                  <Picked
                    className="text-primary-text ml-1 px-1 text-[10px] leading-4 font-medium"
                    aria-label="New"
                  >
                    new
                  </Picked>
                )}
                <span className="text-muted-foreground font-figure ml-auto text-xs font-normal">
                  {g.links.length}
                </span>
                <PikaIcon
                  icon={ChevronDownIcon}
                  size={14}
                  aria-hidden
                  className="text-muted-foreground transition-transform group-open:rotate-180 motion-reduce:transition-none"
                />
              </summary>
              <ul className="mt-0.5 mb-3 ml-4 border-l pl-2">
                {g.links.map(l => (
                  <li key={l.href}>
                    <Link
                      href={l.href}
                      aria-current={l.href === path ? "page" : undefined}
                      className="text-muted-foreground hover:bg-foreground/5 hover:text-foreground aria-[current]:bg-card aria-[current]:text-foreground aria-[current]:shadow-raised flex h-8 items-center rounded-md px-3 text-[13px] transition-colors focus-visible:-outline-offset-2 aria-[current]:font-medium max-lg:h-10 max-lg:text-[15px]"
                    >
                      <span className="truncate">{l.label}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </details>
          ))}
          {!found.length && (
            <div className="px-2 py-6 text-[13px]">
              <p className="text-muted-foreground text-pretty">
                Nothing here is called “{query.trim()}”. A shorter word may find it.
              </p>
              <Button size="sm" variant="secondary" className="mt-3" onClick={() => setQuery("")}>
                Show everything
              </Button>
            </div>
          )}
        </div>
      </nav>
    </>
  );
}
