"use client";

import * as React from "react";
import { PikaIcon } from "@pikaicons/react";
import { ChevronLeftIcon, ChevronRightIcon } from "@pikaicons/core-free";
import { cn } from "@/lib/utils";
import { Button } from "@/components/dashlet/button";

export interface CarouselProps extends React.ComponentProps<"section"> {
  /** Names the set of slides for screen readers. */
  label: string;
  /** Classes for each slide. A width below 100% lets the next one show, such as "w-4/5". */
  slideClassName?: string;
}

/** Slides you swipe, scroll or step through, with marks that show where you are. */
export function Carousel({ label, slideClassName, className, children, ...props }: CarouselProps) {
  const track = React.useRef<HTMLUListElement>(null);
  const [at, setAt] = React.useState(0);
  const slides = React.Children.toArray(children);
  const last = slides.length - 1;

  const go = (i: number) => {
    const slide = track.current?.children[(i + slides.length) % slides.length] as
      HTMLElement | undefined;
    track.current?.scrollTo({
      left: slide?.offsetLeft,
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
    });
  };
  const follow = (e: React.UIEvent<HTMLUListElement>) => {
    const { scrollLeft, scrollWidth, clientWidth } = e.currentTarget;
    const end = scrollWidth - clientWidth;
    setAt(end > 0 ? Math.round((scrollLeft / end) * last) : 0);
  };

  return (
    <section
      aria-roledescription="carousel"
      aria-label={label}
      className={cn("min-w-0", className)}
      {...props}
    >
      <ul
        ref={track}
        onScroll={follow}
        tabIndex={0}
        aria-label={`${label}, slides`}
        className="relative flex snap-x snap-mandatory [scrollbar-width:none] gap-2 overflow-x-auto rounded-lg"
      >
        {slides.map((slide, i) => (
          <li
            key={i}
            aria-label={`${i + 1} of ${slides.length}`}
            className={cn(
              "bg-card w-full shrink-0 snap-start overflow-hidden rounded-lg [&_img]:size-full [&_img]:object-cover",
              slideClassName,
            )}
          >
            {slide}
          </li>
        ))}
      </ul>
      <div className="flex items-center gap-3 pt-2">
        <span className="font-figure pl-1.5 text-xs" aria-live="polite">
          <span className="sr-only">Slide </span>
          {at + 1}
          <span className="text-muted-foreground"> / {slides.length}</span>
        </span>
        <div className="flex h-7 flex-1 items-center">
          {slides.map((_, i) => (
            <button
              key={i}
              type="button"
              onClick={() => go(i)}
              aria-current={i === at}
              aria-label={`Go to slide ${i + 1}`}
              className="group flex h-full flex-1 items-center rounded-xs px-0.5"
            >
              <span className="bg-input group-hover:bg-muted-foreground group-aria-[current=true]:bg-primary h-1 w-full rounded-full transition-colors" />
            </button>
          ))}
        </div>
        <div className="flex gap-1">
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label="Previous slide"
            onClick={() => go(at - 1)}
          >
            <PikaIcon icon={ChevronLeftIcon} />
          </Button>
          <Button variant="ghost" size="icon-sm" aria-label="Next slide" onClick={() => go(at + 1)}>
            <PikaIcon icon={ChevronRightIcon} />
          </Button>
        </div>
      </div>
    </section>
  );
}
