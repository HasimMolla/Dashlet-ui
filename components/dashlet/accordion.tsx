import * as React from "react";
import { PikaIcon } from "@pikaicons/react";
import { PlusIcon } from "@pikaicons/core-free";
import { cn } from "@/lib/utils";

export interface AccordionProps extends React.ComponentProps<"div"> {
  items: { title: React.ReactNode; content: React.ReactNode; open?: boolean }[];
  /** Let several sections stay open. */
  multiple?: boolean;
}

/** Folding sections built on <details>, so browser search can find and open them. */
export function Accordion({ items, multiple, className, ...props }: AccordionProps) {
  const name = React.useId();
  return (
    <div className={cn("divide-y rounded-lg border", className)} {...props}>
      {items.map((item, i) => (
        <details
          key={i}
          name={multiple ? undefined : name}
          open={item.open}
          className="group [interpolate-size:allow-keywords] [&::details-content]:h-0 [&::details-content]:overflow-hidden [&::details-content]:transition-[height,content-visibility] [&::details-content]:transition-discrete [&::details-content]:duration-200 open:[&::details-content]:h-auto motion-reduce:[&::details-content]:transition-none"
        >
          <summary className="flex list-none items-center gap-3 rounded-lg px-4 py-3.5 text-sm font-medium [&::-webkit-details-marker]:hidden">
            {item.title}
            <PikaIcon
              icon={PlusIcon}
              className="text-muted-foreground ml-auto size-4 shrink-0 transition-transform group-open:rotate-45"
              aria-hidden
            />
          </summary>
          <div className="text-muted-foreground px-4 pb-4 text-sm">{item.content}</div>
        </details>
      ))}
    </div>
  );
}
