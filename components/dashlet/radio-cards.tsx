"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export interface RadioCardsProps<T extends string> extends Omit<
  React.ComponentProps<"fieldset">,
  "onChange"
> {
  /** The question, shown above the choices. */
  label: string;
  options: readonly {
    value: T;
    label: string;
    /** One line that helps to choose. */
    description?: React.ReactNode;
    icon?: React.ReactNode;
    /** A price or another short fact, at the right. */
    price?: React.ReactNode;
    disabled?: boolean;
  }[];
  value: T;
  onChange: (value: T) => void;
  /** Put the choices side by side when there is room. */
  columns?: 1 | 2 | 3;
}

const grids = { 1: "", 2: "@md:grid-cols-2", 3: "@md:grid-cols-2 @2xl:grid-cols-3" };

/** One choice out of a few that each need a line of explanation: a plan, a delivery, a role. */
export function RadioCards<T extends string>({
  label,
  options,
  value,
  onChange,
  columns = 1,
  className,
  ...props
}: RadioCardsProps<T>) {
  const name = React.useId();
  return (
    <fieldset className={cn("@container min-w-0 text-[13px]", className)} {...props}>
      <legend className="mb-2 font-medium">{label}</legend>
      <div className={cn("grid gap-2", grids[columns])}>
        {options.map(o => (
          <label
            key={o.value}
            className="bg-card hover:bg-muted/60 has-checked:bg-soft has-focus-visible:outline-ring shadow-raised relative flex cursor-pointer gap-3 rounded-lg p-3 transition-[background-color,box-shadow] duration-150 has-checked:shadow-[0_0_0_1.5px_var(--primary)] has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-disabled:cursor-not-allowed has-disabled:opacity-50"
          >
            <input
              type="radio"
              name={name}
              value={o.value}
              checked={o.value === value}
              disabled={o.disabled}
              onChange={() => onChange(o.value)}
              className="border-input bg-card checked:border-primary checked:bg-primary-foreground mt-0.5 size-4 shrink-0 cursor-[inherit] appearance-none rounded-full border outline-none checked:border-5"
            />
            {o.icon && (
              <span className="text-muted-foreground mt-px shrink-0 [&_svg]:size-4.5">
                {o.icon}
              </span>
            )}
            <span className="min-w-0 flex-1">
              <span className="flex items-baseline gap-3 font-medium">
                <span className="min-w-0 flex-1">{o.label}</span>
                {o.price && <span className="font-figure shrink-0">{o.price}</span>}
              </span>
              {o.description && (
                <span className="text-muted-foreground mt-0.5 block text-xs text-pretty">
                  {o.description}
                </span>
              )}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
