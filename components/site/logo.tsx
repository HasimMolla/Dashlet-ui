import { cn } from "@/lib/utils";

/** The mark: a sidebar and two cards that make a D. It takes the colour of the theme. */
export const Mark = ({ className, ...props }: React.ComponentProps<"svg">) => (
  <svg viewBox="0 0 24 24" aria-hidden className={cn("fill-primary size-6", className)} {...props}>
    <rect x="2" y="2" width="5.6" height="20" rx="1.7" />
    <path d="M9.6 3.7A1.7 1.7 0 0 1 11.3 2h.7a10 10 0 0 1 10 9.2H11.3a1.7 1.7 0 0 1-1.7-1.7z" />
    <path
      opacity=".5"
      d="M9.6 14.5a1.7 1.7 0 0 1 1.7-1.7H22A10 10 0 0 1 12 22h-.7a1.7 1.7 0 0 1-1.7-1.7z"
    />
  </svg>
);

export const Logo = ({ className }: { className?: string }) => (
  <span
    className={cn(
      "font-display flex items-center gap-2 text-[19px] font-semibold tracking-[-0.03em] whitespace-nowrap",
      className,
    )}
  >
    <Mark />
    <span>
      Dashlet <span className="text-muted-foreground font-medium">UI</span>
    </span>
  </span>
);
