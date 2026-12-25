"use client";

import Link from "next/link";
import { PikaIcon } from "@pikaicons/react";
import { ArrowRightIcon } from "@pikaicons/core-free";
import type { dashboards } from "@/config/catalog";
import { Picked } from "@/components/site/frame";
import { industryIcons } from "@/components/site/icons";
import { Board, Thumb } from "@/components/site/live";
import { cn } from "@/lib/utils";

/** A finished screen, running, with its name. Pointing at it draws the frame of a design tool. */
export const ScreenCard = ({
  screen: d,
  small,
}: {
  screen: (typeof dashboards)[number];
  small?: boolean;
}) => (
  <li className="group bg-tray ring-foreground/6 relative flex min-w-0 flex-col rounded-2xl p-1.5 ring-1 ring-inset">
    <div className="relative">
      <Thumb
        width={1360}
        className={cn(
          "bg-background shadow-raised rounded-xl",
          small ? "h-60" : "h-64 sm:h-[25rem]",
        )}
      >
        <Board slug={d.slug} />
      </Thumb>
      <Picked
        aria-hidden
        className="!absolute inset-0 opacity-0 transition-opacity duration-150 group-focus-within:opacity-100 group-hover:opacity-100"
      />
    </div>
    <div className="flex items-start gap-3 px-3 pt-4 pb-3.5">
      <span className="bg-card shadow-raised grid size-9 shrink-0 place-items-center rounded-md">
        <PikaIcon icon={industryIcons[d.slug]} size={17} aria-hidden />
      </span>
      <div className="min-w-0">
        <h3 className="text-[15px] leading-5 font-medium">
          <Link href={`/industries/${d.slug}`} className="after:absolute after:inset-0 after:z-10">
            {d.title}
          </Link>
        </h3>
        <p className="text-muted-foreground mt-0.5 text-[13px] leading-relaxed text-pretty">
          {d.about}
        </p>
      </div>
      <PikaIcon
        icon={ArrowRightIcon}
        size={16}
        aria-hidden
        className="text-muted-foreground group-hover:text-foreground mt-0.5 ml-auto shrink-0 transition group-hover:translate-x-0.5"
      />
    </div>
  </li>
);
