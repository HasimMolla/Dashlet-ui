"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export interface CheckboxProps extends Omit<React.ComponentProps<"input">, "type" | "size"> {
  /** Text beside the box. Leave it out only if you pass aria-label. */
  label?: React.ReactNode;
  /** Part of a group is checked. */
  indeterminate?: boolean;
}

/** A native checkbox, drawn to match. */
export function Checkbox({ label, indeterminate = false, className, ...props }: CheckboxProps) {
  const ref = React.useRef<HTMLInputElement>(null);
  React.useEffect(() => {
    if (ref.current) ref.current.indeterminate = indeterminate;
  }, [indeterminate]);
  return (
    <label
      className={cn(
        "inline-flex cursor-pointer items-center gap-2 text-[13px] has-disabled:cursor-not-allowed has-disabled:opacity-50",
        className,
      )}
    >
      <span className="relative grid size-4 shrink-0 place-items-center">
        <input
          ref={ref}
          type="checkbox"
          className="peer border-input bg-card checked:border-primary checked:bg-primary indeterminate:border-primary indeterminate:bg-primary size-4 cursor-[inherit] appearance-none rounded-[4px] border"
          {...props}
        />
        <svg
          viewBox="0 0 12 12"
          className="stroke-primary-foreground pointer-events-none absolute size-3 fill-none stroke-2 opacity-0 peer-checked:opacity-100 peer-indeterminate:opacity-0"
          aria-hidden
        >
          <path d="M2.5 6.5 5 9l4.5-6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <span className="bg-primary-foreground pointer-events-none absolute h-0.5 w-2 rounded-full opacity-0 peer-indeterminate:opacity-100" />
      </span>
      {label}
    </label>
  );
}
