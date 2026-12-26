"use client";

import * as React from "react";
import { PikaIcon } from "@pikaicons/react";
import { CodeIcon, EyeOnIcon, LaptopIcon, PhoneIcon } from "@pikaicons/core-free";
import { Segmented } from "@/components/dashlet/segmented";
import { CopyButton } from "@/components/site/copy-button";
import { cn } from "@/lib/utils";

const views = [
  {
    value: "preview" as const,
    label: (
      <>
        <PikaIcon icon={EyeOnIcon} /> Preview
      </>
    ),
  },
  {
    value: "code" as const,
    label: (
      <>
        <PikaIcon icon={CodeIcon} /> Code
      </>
    ),
  },
];
const widths = [
  {
    value: "full" as const,
    label: (
      <>
        <PikaIcon icon={LaptopIcon} /> Full
      </>
    ),
  },
  {
    value: "phone" as const,
    label: (
      <>
        <PikaIcon icon={PhoneIcon} /> Phone
      </>
    ),
  },
];

/** A working demo on a dotted ground, with its code behind it. */
export function Stage({
  source,
  code,
  fluid,
  children,
}: {
  /** The code as text, for the copy button. */
  source: string;
  /** The same code in colour. */
  code: React.ReactNode;
  /** The demo fills the width it gets, so it can also be shown as narrow as a phone. */
  fluid: boolean;
  children: React.ReactNode;
}) {
  const [view, setView] = React.useState<"preview" | "code">("preview");
  const [width, setWidth] = React.useState<"full" | "phone">("full");
  const phone = width === "phone";
  return (
    <div className="bg-tray ring-foreground/6 rounded-2xl p-1.5 ring-1 ring-inset">
      <div className="flex items-center gap-2 pr-1 pb-1.5">
        <Segmented label="View" options={views} value={view} onChange={setView} />
        {fluid && view === "preview" && (
          <Segmented
            label="Width"
            options={widths}
            value={width}
            onChange={setWidth}
            className="ml-auto max-md:hidden"
          />
        )}
        <CopyButton
          text={source}
          label="Copy the code of this demo"
          className={fluid && view === "preview" ? "max-md:ml-auto" : "ml-auto"}
        />
      </div>
      <div className="bg-background shadow-raised overflow-hidden rounded-xl">
        <div
          hidden={view !== "preview"}
          className="pixels flex min-h-[24rem] items-center justify-center-safe overflow-x-auto px-3 py-8 [--fade-at:20rem] sm:min-h-[28rem] sm:px-8 sm:py-12"
        >
          <div
            className={cn(
              "flex w-full shrink-0 justify-center transition-[width] duration-300 motion-reduce:transition-none",
              phone && "bg-background shadow-float w-[390px] rounded-2xl px-4 py-8",
            )}
          >
            {children}
          </div>
        </div>
        <div hidden={view !== "code"} className="bg-card max-h-[38rem] min-h-[28rem] overflow-auto">
          {code}
        </div>
      </div>
    </div>
  );
}
