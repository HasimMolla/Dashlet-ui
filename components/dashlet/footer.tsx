import { cn } from "@/lib/utils";

export interface FooterProps extends React.ComponentProps<"footer"> {
  /** Logo and name. */
  brand: React.ReactNode;
  /** What this is, in one line. */
  tagline?: React.ReactNode;
  columns: { label: string; links: { label: string; href: string }[] }[];
  /** The last line: licence, year, who made it. */
  note?: React.ReactNode;
}

/** The end of the page: where everything is, on a clean grid. Children go below it, edge to edge. */
export function Footer({
  brand,
  tagline,
  columns,
  note,
  className,
  children,
  ...props
}: FooterProps) {
  return (
    <footer className={cn("@container overflow-hidden text-[13px]", className)} {...props}>
      <div className="grid gap-10 px-4 py-12 @3xl:grid-cols-[minmax(0,1.5fr)_minmax(0,3fr)] @3xl:px-10">
        <div className="flex flex-col items-start">
          <div className="flex items-center gap-2 text-lg font-medium">{brand}</div>
          {tagline && (
            <p className="text-muted-foreground mt-3 max-w-[34ch] leading-relaxed text-pretty">
              {tagline}
            </p>
          )}
          {note && <p className="text-muted-foreground mt-6 @3xl:mt-auto">{note}</p>}
        </div>
        <div className="grid grid-cols-2 gap-8 @xl:grid-cols-[repeat(auto-fit,minmax(8rem,1fr))]">
          {columns.map(c => (
            <nav key={c.label} aria-label={c.label}>
              <h2 className="font-sans font-medium">{c.label}</h2>
              <ul className="mt-3 space-y-1">
                {c.links.map(l => (
                  <li key={l.label}>
                    <a
                      href={l.href}
                      className="text-muted-foreground hover:text-foreground inline-block py-1 transition-colors"
                    >
                      {l.label}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
      </div>
      {children}
    </footer>
  );
}
