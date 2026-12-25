"use client";

import * as React from "react";
import { Segmented } from "@/components/dashlet/segmented";

/** Several ways to do one thing. Those that are not shown stay in the page, so a search finds them. */
export function Switcher({
  label,
  items,
}: {
  label: string;
  items: { label: string; content: React.ReactNode }[];
}) {
  const [at, setAt] = React.useState(items[0].label);
  return (
    <>
      <Segmented
        label={label}
        size="md"
        options={items.map(i => i.label)}
        value={at}
        onChange={setAt}
        className="max-w-full [scrollbar-width:none] overflow-x-auto"
      />
      {items.map(i => (
        <div key={i.label} hidden={i.label !== at} className="mt-5">
          {i.content}
        </div>
      ))}
    </>
  );
}
