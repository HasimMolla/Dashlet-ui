"use client";

import * as React from "react";
import Link from "next/link";
import { PikaIcon } from "@pikaicons/react";
import { ArrowRightIcon } from "@pikaicons/core-free";
import { components, dashboards } from "@/config/catalog";
import { buttonStyles } from "@/components/dashlet/button";
import { MascotRun } from "@/components/dashlet/mascot-run";
import { Frame, Picked } from "@/components/site/frame";

const uses = [
  "SaaS dashboards",
  "admin panels",
  "ERP systems",
  "CRM screens",
  "AI agents",
  "internal tools",
];
const facts = ["React 19", "Tailwind CSS 4", "TypeScript", "No chart library", "Free under MIT"];

/** The word that is picked changes, and the frame around it takes the new size. */
function Uses() {
  const [at, setAt] = React.useState(0);
  const [width, setWidth] = React.useState<number>();
  const words = React.useRef<HTMLSpanElement>(null);
  React.useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = setInterval(() => setAt(n => (n + 1) % uses.length), 2600);
    return () => clearInterval(timer);
  }, []);
  React.useEffect(() => {
    const word = words.current!.children[at] as HTMLElement;
    const watch = new ResizeObserver(() => setWidth(word.offsetWidth));
    watch.observe(word);
    return () => watch.disconnect();
  }, [at]);
  return (
    <Picked
      aria-hidden
      className="mt-2 inline-block transition-[width] duration-500 ease-[cubic-bezier(.3,1.2,.4,1)] motion-reduce:transition-none sm:mt-3"
      style={{ width }}
    >
      <span
        ref={words}
        className="bg-primary/6 grid grid-cols-[minmax(0,1fr)] justify-items-center overflow-hidden"
      >
        {uses.map((use, i) => (
          <span
            key={use}
            className="text-primary-text w-max px-[0.16em] pb-[0.1em] whitespace-nowrap transition-[opacity,translate] duration-400 [grid-area:1/1]"
            style={{
              opacity: i === at ? 1 : 0,
              translate: i === at ? "0 0" : i === (at || uses.length) - 1 ? "0 -40%" : "0 40%",
            }}
          >
            {use}
          </span>
        ))}
      </span>
    </Picked>
  );
}

export function Hero() {
  return (
    <Frame className="xl:border-x-0">
      <div className="bg-dots absolute inset-0 [mask-image:radial-gradient(60rem_26rem_at_50%_8%,black,transparent)]" />
      <div className="relative flex flex-col items-center px-4 pt-16 pb-16 text-center sm:pt-24 sm:pb-20">
        <Link
          href="/skill"
          className="group bg-card hover:bg-muted shadow-raised flex items-center gap-2 rounded-full py-1 pr-3 pl-3 text-[13px] transition-colors"
        >
          <Picked className="text-primary-text mr-1 px-1.5 text-xs leading-5 font-medium">
            new
          </Picked>
          Your AI agent can build with it
          <PikaIcon
            icon={ArrowRightIcon}
            size={14}
            className="text-muted-foreground transition-transform group-hover:translate-x-0.5"
          />
        </Link>
        <h1 className="font-display mt-8 text-[clamp(2.5rem,7.4vw,5.5rem)] leading-[1.02] font-medium tracking-[-0.045em]">
          The React library for
          <span className="sr-only"> dashboards</span>
          <br />
          <Uses />
        </h1>
        <p className="text-muted-foreground mt-7 max-w-[54ch] text-[17px] leading-relaxed text-pretty sm:text-lg">
          {components.length} components and {dashboards.length} finished screens for the software
          that companies run on. Copy the code, or let your AI agent put it together.
        </p>
        <MascotRun className="mt-2 justify-center">
          <Link href="/components" className={buttonStyles({ size: "lg" })}>
            Browse components
          </Link>
          <Link href="/playground" className={buttonStyles({ variant: "secondary", size: "lg" })}>
            Open the playground
          </Link>
        </MascotRun>
        <ul className="text-muted-foreground mt-10 flex flex-wrap justify-center gap-y-1 text-[13px]">
          {facts.map((f, i) => (
            <li key={f} className={i ? "before:mx-3 before:opacity-50 before:content-['·']" : ""}>
              {f}
            </li>
          ))}
        </ul>
      </div>
    </Frame>
  );
}
