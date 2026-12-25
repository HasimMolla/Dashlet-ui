"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { CopyButton } from "@/components/site/copy-button";

const runners = { npm: "npx", pnpm: "pnpm dlx", yarn: "yarn dlx", bun: "bunx --bun" };
type Runner = keyof typeof runners;

const listen = (fn: () => void) => {
  window.addEventListener("runner", fn);
  return () => window.removeEventListener("runner", fn);
};
const choose = (r: Runner) => {
  localStorage.runner = r;
  window.dispatchEvent(new Event("runner"));
};

/** A shadcn command for the reader's package manager. The choice is kept for every command on the site. */
export function Command({
  add = "",
  run = "add",
  write,
  className,
}: {
  /** Addresses of what to add. */
  add?: string;
  /** Another command than "add". */
  run?: string;
  /** Type the end of the command when it changes. */
  write?: boolean;
  className?: string;
}) {
  const runner = React.useSyncExternalStore(
    listen,
    () => (localStorage.runner in runners ? (localStorage.runner as Runner) : "npm"),
    () => "npm" as Runner,
  );
  const text = `${runners[runner]} shadcn@latest ${run} ${add}`.trim();
  return (
    <div className={cn("bg-tray min-w-0 rounded-xl p-1", className)}>
      <div
        className="flex items-center gap-1 px-1.5 pb-1 text-xs"
        role="group"
        aria-label="Package manager"
      >
        {(Object.keys(runners) as Runner[]).map(r => (
          <button
            key={r}
            type="button"
            aria-pressed={r === runner}
            onClick={() => choose(r)}
            className="text-muted-foreground hover:text-foreground aria-pressed:text-foreground rounded-sm px-2 py-1 aria-pressed:font-medium max-sm:py-2.5"
          >
            {r}
          </button>
        ))}
        <CopyButton text={text} label="Copy the command" className="ml-auto" />
      </div>
      <pre
        tabIndex={0}
        className="bg-card overflow-x-auto rounded-lg px-3.5 py-3 font-mono text-[12.5px]"
      >
        <code>
          <span className="text-muted-foreground">{runners[runner]} shadcn@latest</span> {run}{" "}
          {write ? (
            <span key={add} className="animate-write inline-block">
              {add}
            </span>
          ) : (
            add
          )}
        </code>
      </pre>
    </div>
  );
}
