import { cn } from "@/lib/utils";

export interface HeroProps extends Omit<React.ComponentProps<"section">, "title"> {
  /** The promise, in a few words. */
  title: React.ReactNode;
  description?: React.ReactNode;
  /** A small line above the title, such as a link to what is new. */
  eyebrow?: React.ReactNode;
  /** One main button, and at most one more. Wrap them in MascotRun for company. */
  actions?: React.ReactNode;
  /** "split" puts the picture at the right, "center" below the text. */
  layout?: "split" | "center";
}

/** The first screen of a site: the promise, what to do next, and the product itself. */
export function Hero({
  title,
  description,
  eyebrow,
  actions,
  layout = "split",
  className,
  children,
  ...props
}: HeroProps) {
  const center = layout === "center";
  return (
    <section className={cn("@container", className)} {...props}>
      <div
        className={cn(
          "grid gap-x-12 gap-y-10 px-4 py-14 @3xl:px-10 @3xl:py-20",
          center
            ? "justify-items-center text-center"
            : "@4xl:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] @4xl:items-center",
        )}
      >
        <div className={cn(center && "flex flex-col items-center")}>
          {eyebrow && <div className="mb-5">{eyebrow}</div>}
          <h1 className="max-w-[16ch] text-[2.6rem] leading-[1.04] font-medium tracking-[-0.035em] text-balance @3xl:text-6xl">
            {title}
          </h1>
          {description && (
            <p className="text-muted-foreground mt-5 max-w-[46ch] text-[17px] leading-relaxed text-pretty">
              {description}
            </p>
          )}
          {actions && <div className="mt-6 flex flex-wrap gap-3">{actions}</div>}
        </div>
        {children && <div className="min-w-0 justify-self-stretch">{children}</div>}
      </div>
    </section>
  );
}
