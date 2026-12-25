"use client";

import * as React from "react";
import { sum } from "@/lib/dashlet";
import { AgentRun, type RunStep } from "@/components/dashlet/agent-run";

/* The whole run. The demo plays it in real time, so the times below add up to the clock. */
const script: (Omit<RunStep, "state" | "seconds"> & {
  seconds: number;
  tokens: number;
  failed?: boolean;
})[] = [
  {
    id: "plan",
    kind: "thought",
    label: "Plan the work",
    seconds: 0.9,
    tokens: 640,
    detail:
      "Read the invoice, find the order it belongs to, compare it with what arrived, then book it. A gap above $500 goes to a person.",
  },
  {
    id: "read",
    kind: "tool",
    label: "Read the invoice",
    tool: "read_document",
    args: { file: "INV-20418.pdf", pages: 2 },
    seconds: 1.6,
    tokens: 4180,
    detail: "48 gripper fingers at $260.00. Total $12,480.00, due on 15 January 2027.",
  },
  {
    id: "find",
    kind: "tool",
    label: "Find the order",
    tool: "search_orders",
    args: { supplier: "Koyo Robotics", total: "12480.00", status: "open" },
    seconds: 3,
    tokens: 310,
    failed: true,
    detail: "No answer within 3 seconds. The order system was saving a backup.",
  },
  {
    id: "find-2",
    kind: "tool",
    label: "Find the order",
    attempt: 2,
    tool: "search_orders",
    args: { supplier: "Koyo Robotics", total: "12480.00", status: "open" },
    seconds: 1.2,
    tokens: 1130,
    detail: "One match: PO-7731 from 2 December, 48 pieces at $260.00.",
  },
  {
    id: "goods",
    kind: "tool",
    label: "Check what arrived",
    tool: "get_receipts",
    args: { order: "PO-7731" },
    seconds: 1.4,
    tokens: 1460,
    detail: "40 pieces on 14 December, signed by Bo Chen. 8 pieces follow on 8 January.",
  },
  {
    id: "compare",
    kind: "thought",
    label: "Compare the two",
    seconds: 1.7,
    tokens: 2900,
    detail:
      "The price is right. 8 pieces are billed but not here yet: 8 × $260.00 = $2,080.00. That is above the $500 limit, so a person decides about them.",
  },
  {
    id: "ask",
    kind: "handoff",
    label: "Hand the gap to Ines Duarte",
    seconds: 0.6,
    tokens: 420,
    detail: "Shall we hold back $2,080.00 until the last 8 pieces arrive on 8 January?",
  },
  {
    id: "book",
    kind: "result",
    label: "Book the invoice",
    seconds: 1.1,
    tokens: 880,
    detail: "$10,400.00 is booked for the 40 pieces that arrived. $2,080.00 waits for Ines Duarte.",
  },
];
const starts = script.map((_, i) => sum(script.slice(0, i).map(s => s.seconds)));
const end = Math.round(sum(script.map(s => s.seconds)) * 10);

export default function Demo() {
  const box = React.useRef<HTMLDivElement>(null);
  /* Time in tenths of a second. Everything on the card follows from it. */
  const [tick, setTick] = React.useState(0);
  const [mode, setMode] = React.useState<"ready" | "playing" | "stopped">("ready");
  const playing = mode === "playing" && tick < end;

  React.useEffect(() => {
    const watch = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        watch.disconnect();
        if (matchMedia("(prefers-reduced-motion: reduce)").matches) setTick(end);
        else setMode("playing");
      },
      { threshold: 0.3 },
    );
    watch.observe(box.current!);
    return () => watch.disconnect();
  }, []);
  React.useEffect(() => {
    if (!playing) return;
    const id = setInterval(() => setTick(t => t + 1), 100);
    return () => clearInterval(id);
  }, [playing]);

  const now = tick / 10;
  const part = (i: number) => Math.min(1, Math.max(0, (now - starts[i]) / script[i].seconds));
  const tokens = Math.round(sum(script.map((s, i) => s.tokens * part(i))));
  const steps = script.flatMap(({ failed, detail, ...s }, i): RunStep[] => {
    const over = part(i) === 1;
    const begun = part(i) > 0;
    if (s.attempt && !begun && !(now >= starts[i])) return [];
    return [
      {
        ...s,
        state: over
          ? failed
            ? "failed"
            : "done"
          : begun && mode !== "stopped"
            ? "running"
            : "waiting",
        seconds: begun ? s.seconds * part(i) : undefined,
        detail: over ? detail : undefined,
      },
    ];
  });

  return (
    <div ref={box} className="min-h-[560px] w-full max-w-xl">
      <AgentRun
        agent="Invoice matcher"
        task="Match invoice 20418 to its order"
        state={tick === end ? "done" : mode === "stopped" ? "stopped" : "running"}
        steps={steps}
        seconds={now}
        tokens={tokens}
        cost={(tokens / 1e6) * 5}
        onStop={() => setMode("stopped")}
        onRunAgain={() => {
          setTick(0);
          setMode("playing");
        }}
      />
    </div>
  );
}
