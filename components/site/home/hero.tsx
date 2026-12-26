"use client";

import * as React from "react";
import Link from "next/link";
import { PikaIcon } from "@pikaicons/react";
import {
  ArrowRightIcon,
  GraphBarLineIcon,
  ServerIcon,
  SparkleAi01Icon,
} from "@pikaicons/core-free";
import { components, dashboards } from "@/config/catalog";
import { buttonStyles } from "@/components/dashlet/button";
import { MascotRun } from "@/components/dashlet/mascot-run";
import { Frame, Picked } from "@/components/site/frame";
import { useCycle } from "@/components/site/home/motion";

const uses = [
  "close the deals",
  "run the ward",
  "pack the orders",
  "pay the bills",
  "keep it online",
  "answer the phone",
];

/** What it is built with. Pika has no brand icons, so three are drawn here. */
const facts: [name: string, icon: React.ReactNode][] = [
  [
    "React 19",
    <svg key="r" viewBox="0 0 24 24" fill="none" stroke="#149eca" strokeWidth="1.3">
      <circle cx="12" cy="12" r="1.9" fill="#149eca" stroke="none" />
      {[0, 60, 120].map(a => (
        <ellipse key={a} cx="12" cy="12" rx="10.4" ry="4" transform={`rotate(${a} 12 12)`} />
      ))}
    </svg>,
  ],
  [
    "Tailwind CSS 4",
    <svg key="t" viewBox="0 0 24 24" fill="#06b6d4">
      <path d="M12 5.4c-2.9 0-4.7 1.4-5.4 4.3 1.1-1.4 2.3-2 3.8-1.6.8.2 1.4.8 2.1 1.5 1.1 1.1 2.4 2.4 5.1 2.4 2.9 0 4.7-1.4 5.4-4.3-1.1 1.4-2.3 2-3.8 1.6-.8-.2-1.4-.8-2.1-1.5C16 6.700 14.700 5.400 12 5.400zM6.600 12c-2.900 0-4.700 1.400-5.400 4.300 1.100-1.400 2.300-2 3.800-1.600.8.2 1.400.8 2.100 1.500 1.100 1.100 2.400 2.400 5.100 2.400 2.900 0 4.700-1.400 5.400-4.300-1.100 1.400-2.300 2-3.800 1.600-.8-.2-1.400-.8-2.100-1.500C10.600 13.300 9.300 12 6.600 12z" />
    </svg>,
  ],
  [
    "TypeScript",
    <svg key="s" viewBox="0 0 24 24">
      <rect x="2" y="2" width="20" height="20" rx="3" fill="#3178c6" />
      <path
        d="M6 11.500h6.500M9.250 11.500V19M18.500 12.700c-.6-.8-1.400-1.200-2.400-1.200-1.300 0-2.200.7-2.200 1.800 0 2.600 4.800 1.300 4.800 4 0 1.200-1 1.900-2.400 1.900-1.100 0-2-.4-2.700-1.300"
        fill="none"
        stroke="#fff"
        strokeWidth="1.7"
      />
    </svg>,
  ],
  ["Pika icons", <PikaIcon key="p" icon={SparkleAi01Icon} />],
  ["No chart library", <PikaIcon key="c" icon={GraphBarLineIcon} />],
  ["MCP server", <PikaIcon key="m" icon={ServerIcon} />],
];

/** The word that is picked changes, and the frame around it takes the new size. */
function Uses() {
  const { ref, at } = useCycle<HTMLSpanElement>(uses.length, 2600);
  const [width, setWidth] = React.useState<number>();
  const words = React.useRef<HTMLSpanElement>(null);
  React.useEffect(() => {
    const word = words.current!.children[at] as HTMLElement;
    const watch = new ResizeObserver(() => setWidth(word.offsetWidth));
    watch.observe(word);
    return () => watch.disconnect();
  }, [at]);
  return (
    <Picked
      ref={ref}
      aria-hidden
      className="mt-2 inline-block align-top transition-[width] duration-500 ease-[cubic-bezier(.3,1.2,.4,1)] motion-reduce:transition-none sm:mt-3"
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
    <Frame>
      <div className="pixels absolute inset-0 [--fade-at:85%]" />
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
          <span className="block text-balance">Dashboards for the people</span>
          <span className="mt-2 inline-block align-top sm:mt-3">
            who<span className="sr-only"> run a company</span>
          </span>{" "}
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
        <ul className="text-muted-foreground mt-11 flex flex-wrap justify-center gap-x-6 gap-y-3 text-[13.5px]">
          {facts.map(([name, icon]) => (
            <li key={name} className="flex items-center gap-2 [&>svg]:size-4.5">
              {icon}
              {name}
            </li>
          ))}
        </ul>
      </div>
    </Frame>
  );
}
