"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { fieldStyles } from "@/components/dashlet/input";

export interface TextareaProps extends React.ComponentProps<"textarea"> {
  /** Shown above the field. Leave it out only if you pass aria-label. */
  label?: React.ReactNode;
  /** Help under the field. */
  hint?: React.ReactNode;
  /** Replaces the hint and marks the field as invalid. */
  error?: React.ReactNode;
  /** Lines it can grow to before it scrolls. It starts with `rows` lines. */
  maxRows?: number;
}

/** A field for several lines that grows with the text. With maxLength it counts the characters. */
export function Textarea({
  label,
  hint,
  error,
  rows = 3,
  maxRows = 10,
  className,
  id,
  style,
  onChange,
  ...props
}: TextareaProps) {
  const auto = React.useId();
  const field = id ?? auto;
  const note = error ?? hint;
  const max = props.maxLength;
  const [typed, setTyped] = React.useState(String(props.defaultValue ?? "").length);
  const length = props.value === undefined ? typed : String(props.value).length;
  const low = max !== undefined && max - length <= max / 10;
  return (
    <div className={cn("min-w-0", className)}>
      {label && (
        <label htmlFor={field} className="mb-1.5 block text-[13px] font-medium">
          {label}
        </label>
      )}
      <textarea
        id={field}
        rows={rows}
        aria-invalid={error ? true : undefined}
        aria-describedby={note ? `${field}-note` : undefined}
        // Browsers without field-sizing keep the starting height and a handle to pull.
        className={cn(
          fieldStyles,
          "block h-auto resize-y py-2 leading-5 supports-[field-sizing:content]:field-sizing-content supports-[field-sizing:content]:resize-none",
        )}
        style={{
          minHeight: `calc(${rows}lh + 1.125rem)`,
          maxHeight: `calc(${maxRows}lh + 1.125rem)`,
          ...style,
        }}
        onChange={e => {
          setTyped(e.target.value.length);
          onChange?.(e);
        }}
        {...props}
      />
      {(note || max) && (
        <div className="text-muted-foreground mt-1.5 flex gap-3 text-xs">
          {note && (
            <p id={`${field}-note`} className={cn("min-w-0", error && "text-critical-text")}>
              {note}
            </p>
          )}
          {max && (
            <span
              // Read aloud only near the end, so it does not talk over the typing.
              aria-live={low ? "polite" : "off"}
              className={cn("font-figure ml-auto shrink-0", low && "text-warn-text")}
            >
              {length} / {max}
              <span className="sr-only"> characters</span>
            </span>
          )}
        </div>
      )}
    </div>
  );
}
