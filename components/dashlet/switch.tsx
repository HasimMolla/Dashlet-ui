import { cn } from "@/lib/utils";

export interface SwitchProps extends Omit<React.ComponentProps<"input">, "type" | "size"> {
  /** Text beside the switch. Leave it out only if you pass aria-label. */
  label?: React.ReactNode;
}

/** On or off, applied right away. A native checkbox underneath. */
export function Switch({ label, className, ...props }: SwitchProps) {
  return (
    <label
      className={cn(
        "inline-flex cursor-pointer items-center gap-2.5 text-[13px] has-disabled:cursor-not-allowed has-disabled:opacity-50",
        className,
      )}
    >
      <span className="bg-input has-checked:bg-primary has-focus-visible:outline-ring relative inline-flex h-5 w-9 shrink-0 rounded-full transition-colors has-focus-visible:outline-2 has-focus-visible:outline-offset-2">
        <input
          type="checkbox"
          role="switch"
          className="peer absolute inset-0 z-10 size-full cursor-[inherit] opacity-0"
          {...props}
        />
        <span className="pointer-events-none absolute top-0.5 left-0.5 size-4 rounded-full bg-white shadow-[0_1px_2px_rgb(0_0_0/0.25)] transition-transform peer-checked:translate-x-4 motion-reduce:transition-none" />
      </span>
      {label}
    </label>
  );
}
