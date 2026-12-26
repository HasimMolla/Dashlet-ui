"use client";

import Link from "next/link";
import { PikaIcon } from "@pikaicons/react";
import { ArrowRightIcon } from "@pikaicons/core-free";
import { titleOf, type ComponentName } from "@/config/catalog";
import { Heading } from "@/components/site/frame";
import { useCycle } from "@/components/site/home/motion";
import { Demo, DemoTile } from "@/components/site/live";
import { cn } from "@/lib/utils";

const steps: { title: string; text: string; parts: ComponentName[] }[] = [
  {
    title: "Ask",
    text: "People ask in plain words. The answer comes with a chart, the tables it was read from and how it was worked out.",
    parts: ["answer-card", "composer"],
  },
  {
    title: "Follow",
    text: "Every step of an agent, while it happens: what it read, which tool it called, what failed and what it cost.",
    parts: ["agent-run", "agent-roster"],
  },
  {
    title: "Approve",
    text: "Money, emails and orders wait for a person. The reason and the risk stand next to the button.",
    parts: ["approval-card", "change-card"],
  },
  {
    title: "Check",
    text: "Where the time and the money went, call by call, so a slow or expensive run has an explanation.",
    parts: ["trace-chart", "model-picker"],
  },
];
const answers: ComponentName[] = ["quote-card", "meeting-card", "weather-card"];

/** What products need when software does the work: four moments, each shown with the real part. */
export function Agent() {
  const { ref, at, pick: setAt, playing } = useCycle(steps.length, 9000);
  return (
    <>
      <Heading title="Parts for products with agents in them">
        Your customers will not only read dashboards. They will ask them, hand them work and check
        the result. These parts are made for that.
      </Heading>
      <div
        ref={ref}
        className="come grid gap-x-10 gap-y-6 px-4 sm:px-10 lg:grid-cols-[17rem_minmax(0,1fr)]"
      >
        <ol className="flex [scrollbar-width:none] gap-1.5 overflow-x-auto lg:flex-col lg:gap-0">
          {steps.map((s, i) => (
            <li key={s.title} className="relative lg:border-t lg:last:border-b">
              {playing && i === at && (
                <span className="animate-fill bg-primary absolute -top-px left-0 h-px w-full origin-left max-lg:hidden" />
              )}
              <button
                type="button"
                aria-pressed={i === at}
                onClick={() => setAt(i)}
                className="group/step max-lg:aria-pressed:bg-foreground/7 text-muted-foreground hover:text-foreground aria-pressed:text-foreground w-full rounded-md text-left max-lg:px-3.5 max-lg:py-2 lg:py-4"
              >
                <span className="flex items-baseline gap-3 text-[15px] font-medium lg:text-lg">
                  <span className="text-muted-foreground font-figure text-xs font-normal max-lg:hidden">
                    {i + 1}
                  </span>
                  {s.title}
                </span>
                <span
                  className={cn(
                    "grid transition-[grid-template-rows] duration-200 ease-out motion-reduce:transition-none max-lg:hidden",
                    i === at ? "grid-rows-[1fr]" : "grid-rows-[0fr]",
                  )}
                >
                  <span className="text-muted-foreground overflow-hidden text-sm leading-relaxed text-pretty">
                    <span className="block pt-2 pl-5">{s.text}</span>
                  </span>
                </span>
              </button>
              {i === at && (
                <p className="-mt-1.5 flex flex-wrap gap-x-4 gap-y-1 pb-4 pl-5 text-[13px] max-lg:hidden">
                  {s.parts.map(p => (
                    <Link
                      key={p}
                      href={`/docs/${p}`}
                      className="text-primary-text rounded-xs font-medium hover:underline"
                    >
                      {titleOf(p)}
                    </Link>
                  ))}
                </p>
              )}
            </li>
          ))}
        </ol>
        <p className="text-muted-foreground max-w-[60ch] text-sm leading-relaxed lg:hidden">
          {steps[at].text}
        </p>
        <div className="bg-tray ring-foreground/6 min-w-0 rounded-2xl p-1.5 ring-1 ring-inset">
          <div className="bg-background pixels shadow-raised grid min-h-[36rem] place-items-center rounded-xl px-3 py-8 sm:px-8">
            <div key={at} className="animate-rise flex w-full justify-center">
              <Demo name={steps[at].parts[0]} />
            </div>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-baseline justify-between gap-x-10 gap-y-2 px-4 pt-14 pb-6 sm:px-10">
        <h3 className="text-xl font-medium tracking-tight">Answers that are more than text</h3>
        <Link
          href="/components#generated-answers"
          className="text-primary-text inline-flex items-center gap-1.5 rounded-xs text-sm font-medium hover:underline"
        >
          All generated answers <PikaIcon icon={ArrowRightIcon} size={15} />
        </Link>
      </div>
      <ul className="grid gap-4 px-4 pb-20 sm:px-10 sm:pb-28 lg:grid-cols-3">
        {answers.map(name => (
          <li
            key={name}
            className="come group bg-tray ring-foreground/6 relative min-w-0 rounded-2xl p-1.5 ring-1 ring-inset"
          >
            <DemoTile name={name} className="bg-background shadow-raised h-80 rounded-xl" />
            <p className="flex items-center gap-1.5 px-3 pt-3 pb-2 text-sm font-medium">
              <Link href={`/docs/${name}`} className="after:absolute after:inset-0">
                {titleOf(name)}
              </Link>
              <PikaIcon
                icon={ArrowRightIcon}
                size={14}
                aria-hidden
                className="text-muted-foreground transition-transform group-hover:translate-x-0.5"
              />
            </p>
          </li>
        ))}
      </ul>
    </>
  );
}
