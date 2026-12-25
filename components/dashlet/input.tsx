import * as React from "react";
import { cn } from "@/lib/utils";

export const fieldStyles =
  "h-9 w-full min-w-0 rounded-md border border-input bg-card px-3 text-[13px] placeholder:text-muted-foreground disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-critical";

export interface InputProps extends React.ComponentProps<"input"> {
  /** Shown above the field. Leave it out only if you pass aria-label. */
  label?: React.ReactNode;
  /** Help under the field. */
  hint?: React.ReactNode;
  /** Replaces the hint and marks the field as invalid. */
  error?: React.ReactNode;
  /** An icon or unit inside the field, at the start or the end. */
  before?: React.ReactNode;
  after?: React.ReactNode;
}

/** A recessed text field with its label, help and error in one piece. */
export function Input({ label, hint, error, before, after, className, id, ...props }: InputProps) {
  const auto = React.useId();
  const field = id ?? auto;
  const note = error ?? hint;
  return (
    <div className={cn("min-w-0", className)}>
      {label && (
        <label htmlFor={field} className="mb-1.5 block text-[13px] font-medium">
          {label}
        </label>
      )}
      <div className="relative">
        {before && (
          <span className="text-muted-foreground pointer-events-none absolute inset-y-0 left-0 grid w-9 place-items-center text-[13px] [&_svg]:size-4">
            {before}
          </span>
        )}
        <input
          id={field}
          aria-invalid={error ? true : undefined}
          aria-describedby={note ? `${field}-note` : undefined}
          className={cn(
            fieldStyles,
            before && "pl-9",
            after && "pr-10",
            props.type === "file" &&
              "file:bg-muted py-1.5 file:mr-3 file:rounded-sm file:px-2 file:text-xs file:font-medium",
          )}
          {...props}
        />
        {after && (
          <span className="text-muted-foreground absolute inset-y-0 right-0 grid w-10 place-items-center text-[13px] [&_svg]:size-4">
            {after}
          </span>
        )}
      </div>
      {note && (
        <p
          id={`${field}-note`}
          className={cn("mt-1.5 text-xs", error ? "text-critical-text" : "text-muted-foreground")}
        >
          {note}
        </p>
      )}
    </div>
  );
}
