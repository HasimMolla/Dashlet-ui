"use client";

import * as React from "react";
import { PikaIcon } from "@pikaicons/react";
import { SearchBigIcon } from "@pikaicons/core-free";
import { areas, dashboards } from "@/config/catalog";
import { Button } from "@/components/dashlet/button";
import { Input } from "@/components/dashlet/input";
import { Segmented } from "@/components/dashlet/segmented";
import { ScreenCard } from "@/components/site/industries/card";
import { useHash } from "@/components/site/industries/dress";
import { questions } from "@/components/site/industries/questions";

const options = [
  { value: "", label: "All" },
  ...areas.map(a => ({ value: a.toLowerCase(), label: a })),
];

/** All screens, by area. The search also looks at the questions a screen answers. */
export function Gallery() {
  const [hash, setHash] = useHash();
  const [text, setText] = React.useState("");
  const list = React.useRef<HTMLDivElement>(null);
  const area = areas.find(a => a.toLowerCase() === hash);
  const words = text.toLowerCase().split(/\s+/).filter(Boolean);
  const shown = dashboards.filter(d => {
    const all = [d.title, d.about, d.area, ...questions[d.slug]].join(" ").toLowerCase();
    return (!area || d.area === area) && words.every(w => all.includes(w));
  });
  return (
    <>
      <div className="bg-background/92 sticky top-14 z-20 flex flex-wrap items-center gap-x-4 gap-y-2.5 border-y px-4 py-3 backdrop-blur-sm sm:px-10">
        <Input
          type="search"
          value={text}
          onChange={e => setText(e.target.value)}
          placeholder="Search a job or a question"
          aria-label="Search the screens"
          before={<PikaIcon icon={SearchBigIcon} />}
          className="w-full sm:w-64"
        />
        <Segmented
          label="Area"
          size="md"
          className="max-w-full [scrollbar-width:none] overflow-x-auto"
          options={options}
          value={area ? hash : ""}
          onChange={v => {
            setHash(v);
            if (list.current!.getBoundingClientRect().top < 0) list.current!.scrollIntoView();
          }}
        />
        <p
          role="status"
          className="text-muted-foreground ml-auto text-[13px] whitespace-nowrap max-lg:sr-only"
        >
          {shown.length} {shown.length === 1 ? "screen" : "screens"}
        </p>
      </div>
      <div ref={list} className="scroll-mt-28 px-4 pt-12 pb-24 sm:px-10">
        {areas.map(a => {
          const screens = shown.filter(d => d.area === a);
          return (
            screens.length > 0 && (
              <section key={a} aria-labelledby={`area-${a}`} className="mt-16 first:mt-0">
                <h2 id={`area-${a}`} className="mb-5 text-xl font-medium tracking-tight">
                  {a}
                </h2>
                <ul className="grid gap-4 lg:grid-cols-2 lg:gap-5">
                  {screens.map(d => (
                    <ScreenCard key={d.slug} screen={d} />
                  ))}
                </ul>
              </section>
            )
          );
        })}
        {!shown.length && (
          <div className="bg-tray ring-foreground/6 grid justify-items-center gap-1 rounded-2xl px-6 py-20 text-center ring-1 ring-inset">
            <p className="font-medium">No screen for “{text}” yet</p>
            <p className="text-muted-foreground max-w-[44ch] text-sm text-pretty">
              Try another word, or put the parts together yourself in the playground.
            </p>
            <Button
              variant="secondary"
              className="mt-4"
              onClick={() => {
                setText("");
                setHash("");
              }}
            >
              Show all screens
            </Button>
          </div>
        )}
      </div>
    </>
  );
}
