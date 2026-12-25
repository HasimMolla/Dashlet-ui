import { PikaIcon } from "@pikaicons/react";
import { ChevronDownIcon } from "@pikaicons/core-free";
import { cn } from "@/lib/utils";

export interface SelectProps extends Omit<React.ComponentProps<"select">, "size"> {
  /** Read aloud, and shown above the field unless `inline` is set. */
  label: string;
  options: readonly (string | { value: string; label: string })[];
  /** Put the label inside, in front of the value. Suits toolbars. */
  inline?: boolean;
  size?: "sm" | "md";
}

/** A native select, so phones show their own picker and typing jumps to an option. */
export function Select({ label, options, inline, size = "md", className, ...props }: SelectProps) {
  return (
    <label
      className={cn(
        "relative inline-flex min-w-0 text-[13px]",
        inline ? "items-center" : "flex-col gap-1.5",
        className,
      )}
    >
      <span className={inline ? "sr-only" : "font-medium"}>{label}</span>
      <span className="relative flex items-center">
        <select
          className={cn(
            "bg-card hover:bg-accent shadow-raised w-full appearance-none truncate rounded-md pr-8 font-medium disabled:opacity-50",
            size === "sm" ? "h-7 pl-2.5 text-xs" : "h-9 pl-3",
          )}
          {...props}
        >
          {options.map(o => {
            const { value, label: text } = typeof o === "string" ? { value: o, label: o } : o;
            return (
              <option key={value} value={value}>
                {text}
              </option>
            );
          })}
        </select>
        <PikaIcon
          icon={ChevronDownIcon}
          className="text-muted-foreground pointer-events-none absolute right-2.5 size-3.5"
          aria-hidden
        />
      </span>
    </label>
  );
}
