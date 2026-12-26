"use client";

import * as React from "react";
import Link from "next/link";
import { PikaIcon } from "@pikaicons/react";
import { ArrowRightIcon, ExternalLinkSquareIcon } from "@pikaicons/core-free";
import { dashboards } from "@/config/catalog";
import { buttonStyles } from "@/components/dashlet/button";
import { Art } from "@/components/site/art";
import { useCycle, usePaused } from "@/components/site/home/motion";
import { questions } from "@/components/site/industries/questions";
import { Board, useNear } from "@/components/site/live";
import { DevicePicker, Scaled, Window, type Device } from "@/components/site/window";
import { cn } from "@/lib/utils";

const shown = [
  "saas",
  "crm",
  "healthcare",
  "logistics",
  "retail",
  "manufacturing",
  "banking",
  "cloud",
] as const;

/** The finished screens, running, at the size of a desktop, a tablet or a phone. */
export function Boards() {
  const { ref, at, pick, playing } = useCycle(shown.length, 9000);
  const paused = usePaused();
  const slug = React.useDeferredValue(shown[at]);
  const [device, setDevice] = React.useState<Device>("1360");
  const [box, near] = useNear();
  const busy = slug !== shown[at];
  const board = dashboards.find(d => d.slug === slug)!;
  return (
    <div ref={ref} className="px-4 pb-20 sm:px-10 sm:pb-28">
      <div
        role="group"
        aria-label="Industry"
        className="mb-5 grid grid-cols-2 overflow-hidden rounded-xl border sm:grid-cols-4"
      >
        {shown.map((s, i) => (
          <button
            key={s}
            type="button"
            aria-pressed={i === at}
            onClick={() => pick(i)}
            className="group hover:bg-muted aria-pressed:bg-tray relative -mr-px -mb-px flex flex-col border-r border-b p-4 text-left transition-colors focus-visible:-outline-offset-2 sm:p-5"
          >
            <Art
              name={s}
              playing={i === at && !paused}
              className="size-24 self-center sm:size-32"
            />
            <span className="mt-3 text-[15px] font-medium">
              {dashboards.find(d => d.slug === s)!.title}
            </span>
            <span className="text-muted-foreground mt-0.5 text-[13px] leading-snug text-pretty max-sm:hidden">
              {questions[s][0]}
            </span>
            {i === at && (
              <span
                className={cn(
                  "bg-primary absolute inset-x-0 bottom-0 h-0.5 origin-left",
                  playing && "animate-fill",
                )}
              />
            )}
          </button>
        ))}
      </div>
      <div ref={box}>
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
              "bg-muted h-[34rem] transition-opacity sm:h-[46rem]",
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
      </div>
      <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-3">
        <p className="text-muted-foreground max-w-[60ch] text-sm text-pretty">
          <span className="text-foreground font-medium">{board.title}.</span> {board.about}
        </p>
        <Link
          href="/industries"
          className={buttonStyles({ variant: "ghost", className: "sm:ml-auto" })}
        >
          All {dashboards.length} screens <PikaIcon icon={ArrowRightIcon} />
        </Link>
        <Link href={`/industries/${slug}`} className={buttonStyles({ variant: "secondary" })}>
          Get this screen
        </Link>
      </div>
    </div>
  );
}
