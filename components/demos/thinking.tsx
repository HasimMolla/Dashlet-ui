"use client";

import * as React from "react";
import { Thinking, type ThinkingProps } from "@/components/dashlet/thinking";

const work: [ThinkingProps["doing"], string][] = [
  ["think", "Working out what you need"],
  ["search", "Searching 2,418 invoices"],
  ["read", "Reading the payment terms"],
  ["write", "Writing the answer"],
  ["wait", "Waiting for your approval"],
];

export default function Demo() {
  const [seconds, setSeconds] = React.useState(0);
  React.useEffect(() => {
    const id = setInterval(() => setSeconds(s => (s + 1) % 60), 1000);
    return () => clearInterval(id);
  }, []);
  return (
    <ul className="space-y-4">
      {work.map(([doing, text], i) => (
        <li key={text}>
          <Thinking doing={doing} time={i ? undefined : `${seconds} s`}>
            {text}
          </Thinking>
        </li>
      ))}
    </ul>
  );
}
