"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { Mascot, type MascotProps } from "@/components/dashlet/mascot";

export interface MascotRunProps extends React.ComponentProps<"div"> {
  /** Width of the mascot in pixels. Multiples of 14 stay sharp. */
  size?: number;
  outfit?: MascotProps["outfit"];
}

const wait = (ms: number) => new Promise(done => setTimeout(done, ms));

/**
 * Dash runs along the top edge of whatever you put inside, jumps from one to the
 * next, and comes over when you point at one. It stands still for people who
 * asked for less motion.
 */
export function MascotRun({ size = 42, outfit, className, children, ...props }: MascotRunProps) {
  const root = React.useRef<HTMLDivElement>(null);
  const actor = React.useRef<HTMLDivElement>(null);
  const [running, setRunning] = React.useState(false);

  React.useEffect(() => {
    const box = root.current!;
    const el = actor.current!;
    const hopper = el.firstElementChild as HTMLElement;
    const kids = [...box.children].filter(c => c !== el) as HTMLElement[];
    // Only the first row: a second row has no headroom, Dash would stand on the first one's face.
    const row = () => {
      const floor = kids[0].offsetTop + kids[0].offsetHeight;
      return kids.filter(k => k.offsetTop < floor);
    };
    let ledges = row();
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let alive = true;
    let seen = true;
    let on = 0;
    let called = -1;
    let x = 0;
    let move: Animation | undefined;

    /** Where Dash can stand: the top edge of a child, inside its rounded corners. */
    const ledge = (i: number) => {
      const { offsetLeft: left, offsetTop: top, offsetWidth: width } = ledges[i];
      return { from: left + 6, to: Math.max(left + 6, left + width - size - 6), y: top - size };
    };
    const face = (dir: number) => (hopper.style.transform = dir < 0 ? "scaleX(-1)" : "");
    const go = async (to: number, i: number, ms: number) => {
      const start = `translate(${x}px, ${ledge(on).y}px)`;
      const end = `translate(${to}px, ${ledge(i).y}px)`;
      if (to !== x) face(to - x);
      move = el.animate({ transform: [start, end] }, { duration: ms, fill: "forwards" });
      await move.finished.catch(() => {});
      x = to;
      on = i;
    };

    x = ledge(0).from;
    el.style.transform = `translate(${x}px, ${ledge(0).y}px)`;
    el.style.opacity = "1";

    const run = async (to: number) => {
      setRunning(true);
      await go(to, on, Math.abs(to - x) * 7.5);
      setRunning(false);
    };
    const jump = async (i: number) => {
      const next = ledge(i);
      const to = next.from > x ? next.from + 8 : next.to - 8;
      hopper.animate(
        { translate: ["0 0", `0 ${-size * 0.8}px`, "0 0"] },
        { duration: 460, easing: "cubic-bezier(.3,.1,.6,1)" },
      );
      await go(Math.min(Math.max(to, next.from), next.to), i, 460);
    };

    const live = async () => {
      await wait(500);
      while (alive) {
        if (!seen) {
          await wait(300);
          continue;
        }
        on = Math.min(on, ledges.length - 1);
        if (called >= 0 && called !== on) {
          // Run to the near end first, then jump across.
          const { from, to } = ledge(on);
          await run(called > on ? to : from);
          await jump(on + Math.sign(called - on));
          continue;
        }
        const { from, to } = ledge(on);
        const right = x - from < (to - from) / 2;
        await run(right ? to : from);
        await wait(called >= 0 ? 260 : 500 + Math.random() * 1400);
        const next = on + (right ? 1 : -1);
        if (called < 0 && ledges[next] && Math.random() < 0.75) await jump(next);
      }
    };
    if (!still) live();

    const call = (e: PointerEvent) => {
      called = ledges.findIndex(l => l.contains(e.target as Node));
    };
    const free = () => (called = -1);
    const place = () => {
      ledges = row();
      if (!ledges.length) return;
      if (move?.playState === "running") return;
      on = Math.min(on, ledges.length - 1);
      const { from, to, y } = ledge(on);
      x = Math.min(Math.max(x, from), to);
      move?.cancel();
      el.style.transform = `translate(${x}px, ${y}px)`;
    };
    const watch = new IntersectionObserver(([e]) => (seen = e.isIntersecting));
    const resize = new ResizeObserver(place);
    watch.observe(box);
    resize.observe(box);
    box.addEventListener("pointerover", call);
    box.addEventListener("pointerleave", free);
    return () => {
      alive = false;
      move?.cancel();
      watch.disconnect();
      resize.disconnect();
      box.removeEventListener("pointerover", call);
      box.removeEventListener("pointerleave", free);
    };
  }, [size]);

  return (
    <div
      ref={root}
      className={cn("relative flex flex-wrap items-end gap-3 pt-11", className)}
      {...props}
    >
      {children}
      <div ref={actor} className="absolute top-0 left-0 opacity-0" style={{ width: size }}>
        <div>
          <Mascot running={running} outfit={outfit} className="w-full cursor-pointer" />
        </div>
      </div>
    </div>
  );
}
