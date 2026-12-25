"use client";

import Link from "next/link";
import { titleOf, type ComponentName } from "@/config/catalog";
import { Picked } from "@/components/site/frame";
import { Demo } from "@/components/site/live";
import { StyleDock } from "@/components/site/style";

/* Columns of live parts, wider than the window on purpose. */
const columns: [width: number, parts: ComponentName[]][] = [
  [330, ["activity-feed", "breakdown-card", "agenda"]],
  [380, ["approval-card", "quota-card", "donut-chart"]],
  [640, ["metric-rail", "data-table"]],
  [380, ["incident-card", "bar-list", "leaderboard"]],
  [330, ["person-card", "goal-card", "receipt-card"]],
];

/** A part that shows its name and its frame when you point at it, like in a design tool. */
const Spot = ({ name }: { name: ComponentName }) => (
  <div className="group/spot relative flex justify-center [&>:first-child]:w-full [&>:first-child]:max-w-none">
    <Demo name={name} />
    <span className="pointer-events-none absolute -inset-1.5 opacity-0 transition-opacity duration-150 group-focus-within/spot:opacity-100 group-hover/spot:opacity-100">
      <Picked
        className="block size-full"
        label={
          <Link
            href={`/docs/${name}`}
            tabIndex={-1}
            className="pointer-events-auto hover:underline"
          >
            {titleOf(name)}
          </Link>
        }
      />
    </span>
  </div>
);

export function Canvas() {
  return (
    <section aria-label="Parts of the library, all working" className="bg-tray relative border-y">
      <div className="bg-dots relative overflow-hidden">
        <div className="flex h-[52rem] justify-center gap-5 pt-10 sm:h-[60rem]">
          {columns.map(([width, parts], i) => (
            <div key={i} className="flex shrink-0 flex-col gap-5" style={{ width }}>
              {parts.map(p => (
                <Spot key={p} name={p} />
              ))}
            </div>
          ))}
        </div>
        <div className="from-tray pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-linear-to-t to-transparent" />
      </div>
      <div className="pointer-events-none absolute inset-0 flex items-end justify-center">
        <div className="pointer-events-auto sticky bottom-6 mb-8 max-w-full px-2">
          <StyleDock />
        </div>
      </div>
    </section>
  );
}
