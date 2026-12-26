import { cn } from "@/lib/utils";

/** The column every page sits in, with a thin guide line on both sides. */
export function Frame({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div className={cn("relative mx-auto w-full max-w-7xl xl:border-x", className)} {...props} />
  );
}

/** A small plus where two lines meet. */
const Cross = ({ className }: { className?: string }) => (
  <svg
    viewBox="0 0 11 11"
    aria-hidden
    className={cn("stroke-foreground/45 absolute z-10 hidden size-[11px] xl:block", className)}
  >
    <path d="M5.5 0v11M0 5.5h11" />
  </svg>
);

/** A part of a page: a line across the whole window, and a mark where it meets the guides. */
export function Section({
  className,
  innerClassName,
  children,
  ...props
}: React.ComponentProps<"section"> & { innerClassName?: string }) {
  return (
    <section className={cn("relative border-t", className)} {...props}>
      <Frame className={innerClassName}>
        <Cross className="-top-[6px] -left-[6px]" />
        <Cross className="-top-[6px] -right-[6px]" />
        {children}
      </Frame>
    </section>
  );
}

/** Large heading at the left, a few lines of text at the right. "h1" for the top of a page. */
export function Heading({
  as: H = "h2",
  title,
  children,
  action,
  className,
}: {
  as?: "h1" | "h2";
  title: React.ReactNode;
  children?: React.ReactNode;
  action?: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "come grid items-end gap-x-16 gap-y-5 px-4 pt-20 pb-10 sm:px-10 sm:pt-28 sm:pb-14 lg:grid-cols-[1.25fr_1fr]",
        className,
      )}
    >
      <H
        className={cn(
          "font-display max-w-[17ch] text-[2.1rem] leading-[1.06] font-medium tracking-[-0.035em] text-balance sm:text-5xl",
          H === "h1" && "text-[2.5rem] leading-[1.04] tracking-[-0.04em] sm:text-[3.5rem]",
        )}
      >
        {title}
      </H>
      {(children || action) && (
        <div className="max-w-[46ch]">
          {children && (
            <p className="text-muted-foreground text-base leading-relaxed text-pretty">
              {children}
            </p>
          )}
          {action && <div className="mt-5 flex flex-wrap gap-2.5">{action}</div>}
        </div>
      )}
    </div>
  );
}

const grips = [
  "-top-[3px] -left-[3px]",
  "-top-[3px] -right-[3px]",
  "-bottom-[3px] -left-[3px]",
  "-bottom-[3px] -right-[3px]",
];
/** The frame a design tool draws around the thing you picked: a line, four grips and a name. */
export const Picked = ({
  label,
  className,
  children,
  ...props
}: React.ComponentProps<"span"> & { label?: React.ReactNode }) => (
  <span className={cn("ring-primary relative ring-1", className)} {...props}>
    {label && (
      <span className="bg-primary text-primary-foreground absolute bottom-full -left-px mb-1.5 rounded-xs px-1.5 py-1 font-sans text-[11px] leading-none font-medium tracking-normal whitespace-nowrap">
        {label}
      </span>
    )}
    {children}
    {grips.map(g => (
      <span key={g} className={cn("bg-background ring-primary absolute size-1.25 ring-1", g)} />
    ))}
  </span>
);
