"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { PikaIcon } from "@pikaicons/react";
import { SearchBigIcon } from "@pikaicons/core-free";
import { catalog, dashboards, titleOf } from "@/config/catalog";
import { CommandMenu } from "@/components/dashlet/command-menu";

export function Search() {
  const router = useRouter();
  const [open, setOpen] = React.useState(false);
  const go = (href: string) => () => router.push(href);
  const mac = React.useSyncExternalStore(
    () => () => {},
    () => /Mac|iP/.test(navigator.platform),
    () => true,
  );
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="text-muted-foreground hover:bg-foreground/8 hover:text-foreground sm:bg-foreground/6 flex h-9 items-center gap-2 rounded-md px-2.5 text-[13px] transition-colors sm:pr-1.5"
      >
        <PikaIcon icon={SearchBigIcon} className="size-4" aria-hidden />
        <span className="max-md:sr-only">Search</span>
        <kbd className="bg-card font-figure ml-4 rounded-xs px-1.5 py-0.5 text-[10px] max-md:hidden">
          {mac ? "⌘K" : "Ctrl K"}
        </kbd>
      </button>
      <CommandMenu
        open={open}
        onOpenChange={setOpen}
        placeholder="Search dashboards and parts"
        groups={[
          {
            label: "Dashboards",
            items: dashboards.map(d => ({
              label: d.title,
              keywords: `${d.area} ${d.about}`,
              hint: d.area,
              onSelect: go(`/industries/${d.slug}`),
            })),
          },
          ...catalog.map(g => ({
            label: g.group,
            items: g.items.map(c => ({ label: titleOf(c), onSelect: go(`/docs/${c}`) })),
          })),
          {
            label: "Guides",
            items: [
              { label: "Get started", keywords: "install setup", onSelect: go("/docs") },
              {
                label: "Colours and finishes",
                keywords: "theme dark mode tokens",
                onSelect: go("/docs/theming"),
              },
            ],
          },
        ]}
      />
    </>
  );
}
