"use client";

import * as React from "react";

/* One switch stops everything that moves by itself on the home page. */
let paused = false;
const watchers = new Set<() => void>();
const subscribe = (fn: () => void) => {
  watchers.add(fn);
  return () => void watchers.delete(fn);
};
export const usePaused = () =>
  React.useSyncExternalStore(
    subscribe,
    () => paused,
    () => false,
  );
export const setPaused = (value: boolean) => {
  paused = value;
  watchers.forEach(fn => fn());
};

/** True while the element is on screen, nobody paused, and the visitor allows motion. */
export function useRunning<T extends HTMLElement = HTMLDivElement>() {
  const ref = React.useRef<T>(null);
  const [seen, setSeen] = React.useState(false);
  const stopped = usePaused();
  React.useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const watch = new IntersectionObserver(([e]) => setSeen(e.isIntersecting), { threshold: 0.15 });
    watch.observe(ref.current!);
    return () => watch.disconnect();
  }, []);
  return [ref, seen && !stopped] as const;
}

/** Steps through 0 … count - 1. It stops for good once the visitor picks a step. */
export function useCycle<T extends HTMLElement = HTMLDivElement>(count: number, every: number) {
  const [ref, running] = useRunning<T>();
  const [at, setAt] = React.useState(0);
  const [taken, setTaken] = React.useState(false);
  const playing = running && !taken;
  React.useEffect(() => {
    if (!playing) return;
    const timer = setInterval(() => setAt(n => (n + 1) % count), every);
    return () => clearInterval(timer);
  }, [playing, count, every]);
  const pick = (n: number) => {
    setTaken(true);
    setAt(n);
  };
  return { ref, at, pick, playing };
}

/** Moves from one set of numbers to the next, so any chart that gets them moves too. */
export function useLive(frames: number[][], every = 3200) {
  const [ref, running] = useRunning();
  const [at, setAt] = React.useState(0);
  const to = frames[at % frames.length];
  const [values, setValues] = React.useState(frames[0]);
  const shown = React.useRef(frames[0]);
  React.useEffect(() => {
    if (!running) return;
    const timer = setInterval(() => setAt(n => (n + 1) % frames.length), every);
    return () => clearInterval(timer);
  }, [running, every, frames.length]);
  React.useEffect(() => {
    const from = shown.current;
    if (from === to) return;
    let frame = 0;
    const start = performance.now();
    const draw = (now: number) => {
      const t = Math.min(1, (now - start) / 900);
      const eased = 1 - (1 - t) ** 3;
      shown.current = t === 1 ? to : to.map((v, i) => Math.round(from[i] + (v - from[i]) * eased));
      setValues(shown.current);
      if (t < 1) frame = requestAnimationFrame(draw);
    };
    frame = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(frame);
  }, [to]);
  return { ref, values, at };
}
