"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { PikaIcon } from "@pikaicons/react";
import { BurgerMenuThreeIcon } from "@pikaicons/core-free";
import { site } from "@/config/site";
import { buttonStyles } from "@/components/dashlet/button";
import { GitHubMark } from "@/components/dashlet/github-button";
import { Popover } from "@/components/dashlet/popover";
import { Logo } from "@/components/site/logo";
import { Search } from "@/components/site/search";
import { Customize, flipTheme, ThemeIcon } from "@/components/site/style";
import { cn } from "@/lib/utils";

const links = [
  { href: "/components", label: "Components" },
  { href: "/industries", label: "Industries" },
  { href: "/playground", label: "Playground" },
  { href: "/skill", label: "AI agents" },
  { href: "/docs", label: "Docs" },
];

export function Header() {
  const path = usePathname();
  // Pages with a sidebar use the whole width, and the header lines up with it.
  const wide = /^\/(components|docs|skill|mcp)/.test(path);
  const nav = (className: string) =>
    links.map(l => (
      <Link
        key={l.href}
        href={l.href}
        aria-current={path === l.href || path.startsWith(l.href + "/") ? "page" : undefined}
        className={cn(
          "text-muted-foreground hover:bg-accent hover:text-foreground aria-[current]:text-foreground rounded-md font-medium transition-colors",
          className,
        )}
      >
        {l.label}
      </Link>
    ));
  const icon = buttonStyles({ variant: "ghost", size: "icon", className: "max-sm:hidden" });
  return (
    <header className="bg-background/85 sticky top-0 z-40 border-b backdrop-blur-md">
      <div
        className={cn(
          "mx-auto flex h-15 items-center gap-0.5 px-4 sm:px-6",
          wide ? "max-w-[96rem]" : "max-w-7xl",
        )}
      >
        <Link href="/" className="mr-3 rounded-md lg:mr-7">
          <Logo />
        </Link>
        <nav aria-label="Site" className="flex text-[13.5px] max-lg:hidden">
          {nav("px-3 py-1.5")}
        </nav>
        <div className="ml-auto flex items-center gap-0.5">
          <Search />
          <Customize />
          <button
            type="button"
            aria-label="Switch between light and dark"
            onClick={flipTheme}
            className={icon}
          >
            <ThemeIcon />
          </button>
          <a href={site.repo} aria-label="Source code on GitHub" className={icon}>
            <GitHubMark />
          </a>
          <Link href="/docs" className={buttonStyles({ className: "ml-2 max-sm:hidden" })}>
            Get started
          </Link>
          <div className="lg:hidden">
            <Popover
              button={
                <>
                  <PikaIcon icon={BurgerMenuThreeIcon} />
                  <span className="sr-only">Menu</span>
                </>
              }
              variant="ghost"
              size="icon"
              align="end"
              panelClassName="w-56 p-1.5"
            >
              <nav aria-label="Site" className="flex flex-col text-[15px]">
                {nav("px-3 py-2")}
              </nav>
            </Popover>
          </div>
        </div>
      </div>
    </header>
  );
}
