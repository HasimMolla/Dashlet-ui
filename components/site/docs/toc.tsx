"use client";

import * as React from "react";

/** The headings of a page, at its right side. The one that is being read is marked. */
export function Toc({ items }: { items: (readonly [id: string, label: string])[] }) {
  const [here, setHere] = React.useState(items[0]?.[0]);
  React.useEffect(() => {
    const find = () => {
      const passed = items.filter(
        ([id]) => (document.getElementById(id)?.getBoundingClientRect().top ?? Infinity) < 160,
      );
      const end = innerHeight + scrollY > document.documentElement.scrollHeight - 80;
      setHere((end ? items : passed).at(-1)?.[0] ?? items[0]?.[0]);
    };
    find();
    addEventListener("scroll", find, { passive: true });
    return () => removeEventListener("scroll", find);
  }, [items]);
  return (
    <nav aria-label="On this page" className="sticky top-24 self-start max-xl:hidden">
      <p className="text-[13px] font-medium">On this page</p>
      <ul className="mt-3 border-l text-[13px]">
        {items.map(([id, label]) => (
          <li key={id}>
            <a
              href={`#${id}`}
              aria-current={id === here ? "location" : undefined}
              className="text-muted-foreground hover:text-foreground aria-[current]:border-primary aria-[current]:text-foreground -ml-px block border-l border-transparent py-1 pl-3.5 transition-colors"
            >
              {label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
