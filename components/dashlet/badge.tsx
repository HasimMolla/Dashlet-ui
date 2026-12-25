import { cn } from "@/lib/utils";
import type { Status } from "@/lib/dashlet";
import { Lamp } from "@/components/dashlet/lamp";

const tones = {
  neutral: "bg-muted text-foreground",
  outline: "text-foreground ring-1 ring-input ring-inset",
  solid: "bg-foreground text-background",
  accent: "bg-primary/12 text-primary-text",
  good: "bg-[color-mix(in_oklab,var(--good)_14%,var(--card))] text-good-text",
  warn: "bg-[color-mix(in_oklab,var(--warn)_18%,var(--card))] text-warn-text",
  critical: "bg-[color-mix(in_oklab,var(--critical)_10%,var(--card))] text-critical-text",
};

export interface BadgeProps extends React.ComponentProps<"span"> {
  /** Status tones bring their own shape, so they never rely on colour alone. */
  tone?: keyof typeof tones;
  size?: "sm" | "md";
}

/** A small plate for a state, a category or a count. */
export function Badge({
  tone = "neutral",
  size = "sm",
  className,
  children,
  ...props
}: BadgeProps) {
  const status = ["good", "warn", "critical"].includes(tone) ? (tone as Status) : null;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-sm font-medium whitespace-nowrap",
        size === "sm" ? "h-5 px-1.5 text-[11px]" : "h-6 px-2 text-xs",
        tones[tone],
        className,
      )}
      {...props}
    >
      {status && (
        <Lamp status={status} className="[&_svg]:size-2.5">
          {""}
        </Lamp>
      )}
      {children}
    </span>
  );
}
