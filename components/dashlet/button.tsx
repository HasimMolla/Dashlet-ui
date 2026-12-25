import { cn } from "@/lib/utils";
import { Loader } from "@/components/dashlet/loader";

const variants = {
  primary: "key text-primary-foreground text-shadow-2xs hover:brightness-108",
  secondary: "bg-card text-foreground shadow-raised hover:bg-muted",
  soft: "bg-soft text-primary-text hover:bg-accent",
  ghost: "text-foreground hover:bg-accent",
  danger: "key text-white text-shadow-2xs [--key:oklch(0.57_0.21_25)] hover:brightness-108",
};
const sizes = {
  sm: "h-7 gap-1.5 rounded-sm px-2.5 text-xs [&_svg]:size-3.5",
  md: "h-9 gap-2 rounded-md px-3.5 text-[13px] [&_svg]:size-4",
  lg: "h-11 gap-2 rounded-lg px-5 text-[15px] [&_svg]:size-4.5",
  icon: "size-9 rounded-md [&_svg]:size-4",
  "icon-sm": "size-7 rounded-sm [&_svg]:size-3.5",
};

export type ButtonVariant = keyof typeof variants;
export type ButtonSize = keyof typeof sizes;

/** The same look for a link: <a className={buttonStyles()} href="…">. */
export const buttonStyles = ({
  variant = "primary",
  size = "md",
  className,
}: { variant?: ButtonVariant; size?: ButtonSize; className?: string } = {}) =>
  cn(
    "inline-flex shrink-0 items-center justify-center font-medium whitespace-nowrap transition duration-150 select-none active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50 motion-reduce:active:scale-100",
    variants[variant],
    sizes[size],
    className,
  );

export interface ButtonProps extends React.ComponentProps<"button"> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  /** Shows a spinner and blocks clicks. The label stays, so the width does not jump. */
  loading?: boolean;
}

/** A key lit from above, with a thin ring. It gives a little when pressed. */
export function Button({
  variant,
  size,
  loading,
  disabled,
  className,
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      type="button"
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={buttonStyles({ variant, size, className })}
      {...props}
    >
      {loading && <Loader />}
      {children}
    </button>
  );
}
