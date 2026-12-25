"use client";

import * as React from "react";
import Link from "next/link";
import { PikaIcon } from "@pikaicons/react";
import { ArrowRightIcon, ExternalLinkSquareIcon } from "@pikaicons/core-free";
import { dashboards } from "@/config/catalog";
import { buttonStyles } from "@/components/dashlet/button";
import { industryIcons } from "@/components/site/icons";
import { Board, useNear } from "@/components/site/live";
import { DevicePicker, Scaled, Window, type Device } from "@/components/site/window";
import { cn } from "@/lib/utils";

const shown = [
  "saas",
  "sales",
  "accounting",
  "healthcare",
  "logistics",
  "support",
  "retail",
  "cloud",
];

/** The finished screens, running, at the size of a desktop, a tablet or a phone. */
export function Boards() {
  const [slug, setSlug] = React.useState(shown[0]);
  const [device, setDevice] = React.useState<Device>("1360");
  const [box, near] = useNear();
  const [busy, start] = React.useTransition();
  const board = dashboards.find(d => d.slug === slug)!;
  return (
    <div ref={box} className="px-4 pb-20 sm:px-10 sm:pb-28">
      <div
        role="group"
        aria-label="Industry"
        className="mb-4 flex [scrollbar-width:none] gap-1.5 overflow-x-auto p-px"
      >
        {shown.map(s => (
          <button
            key={s}
            type="button"
            aria-pressed={s === slug}
            onClick={() => start(() => setSlug(s))}
            className="text-muted-foreground hover:bg-accent hover:text-foreground aria-pressed:bg-card aria-pressed:text-foreground aria-pressed:shadow-raised flex h-9 shrink-0 items-center gap-2 rounded-md px-3 text-[13px] font-medium transition-colors"
          >
            <PikaIcon icon={industryIcons[s]} size={16} aria-hidden />
            {dashboards.find(d => d.slug === s)!.title}
          </button>
        ))}
        <Link
          href="/industries"
          className="text-primary-text hover:bg-accent ml-auto flex h-9 shrink-0 items-center gap-1.5 rounded-md px-3 text-[13px] font-medium"
        >
          All {dashboards.length} <PikaIcon icon={ArrowRightIcon} size={14} aria-hidden />
        </Link>
      </div>
      <Window
        address={`yourcompany.app/${slug}`}
        tools={
          <>
            <DevicePicker value={device} onChange={setDevice} className="max-sm:hidden" />
            <a
              href={`/view/${slug}`}
              title="Open the full page"
              className={buttonStyles({ variant: "ghost", size: "icon-sm" })}
            >
              <PikaIcon icon={ExternalLinkSquareIcon} />
              <span className="sr-only">Open the full page</span>
            </a>
          </>
        }
      >
        <Scaled
          width={Number(device)}
          className={cn(
            "bg-muted bg-dots h-[34rem] transition-opacity sm:h-[46rem]",
            busy && "opacity-60",
          )}
        >
          {near && (
            <React.Suspense>
              <Board slug={slug} />
            </React.Suspense>
          )}
        </Scaled>
      </Window>
      <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-3">
        <p className="text-muted-foreground max-w-[60ch] text-sm text-pretty">
          <span className="text-foreground font-medium">{board.title}.</span> {board.about}
        </p>
        <Link
          href={`/industries/${slug}`}
          className={buttonStyles({ variant: "secondary", className: "sm:ml-auto" })}
        >
          Get this screen
        </Link>
      </div>
    </div>
  );
}
