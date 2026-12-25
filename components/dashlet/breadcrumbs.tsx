import { PikaIcon } from "@pikaicons/react";
import { ChevronRightIcon, ThreeDotsMenuHorizontalIcon } from "@pikaicons/core-free";
import { cn } from "@/lib/utils";
import { Menu } from "@/components/dashlet/menu";

export interface BreadcrumbsProps extends Omit<React.ComponentProps<"nav">, "children"> {
  /** From the top of the app down to the page on screen, which comes last. */
  items: { label: string; href?: string; onSelect?: () => void }[];
}

/* How much room a path needs, in pixels, and the classes that show or hide a step from there on. */
const folds = [
  [192, "hidden @[12rem]:flex", "@[12rem]:hidden"],
  [256, "hidden @3xs:flex", "@3xs:hidden"],
  [320, "hidden @xs:flex", "@xs:hidden"],
  [384, "hidden @sm:flex", "@sm:hidden"],
  [448, "hidden @md:flex", "@md:hidden"],
  [512, "hidden @lg:flex", "@lg:hidden"],
  [576, "hidden @xl:flex", "@xl:hidden"],
  [672, "hidden @2xl:flex", "@2xl:hidden"],
  [Infinity, "hidden @4xl:flex", "@4xl:hidden"],
] as const;
/** Letters are about 6.6 pixels wide here. The rest is padding, arrows and the menu. */
const fit = (labels: string[], rest: number) => {
  const need = labels.join("").length * 6.6 + rest;
  return folds.find(([room]) => need <= room)!;
};

function Step({
  item: { label, href, onSelect },
  className,
}: {
  item: BreadcrumbsProps["items"][number];
  className?: string;
}) {
  const look = "hover:bg-accent hover:text-foreground truncate rounded-xs px-1 py-0.5";
  return (
    <li className={cn("flex min-w-0 items-center gap-1", className)}>
      {href || !onSelect ? (
        <a href={href ?? "#"} onClick={onSelect} className={look}>
          {label}
        </a>
      ) : (
        <button type="button" onClick={onSelect} className={look}>
          {label}
        </button>
      )}
      <Slash />
    </li>
  );
}
const Slash = () => (
  <PikaIcon icon={ChevronRightIcon} size={12} className="shrink-0 opacity-60" aria-hidden />
);

const Folded = ({ items, className }: BreadcrumbsProps) => (
  <li className={cn("flex shrink-0 items-center gap-1", className)}>
    <Menu
      variant="ghost"
      size="icon-sm"
      className="size-6 rounded-xs"
      aria-label="Pages in between"
      button={<PikaIcon icon={ThreeDotsMenuHorizontalIcon} />}
      items={items}
    />
    <Slash />
  </li>
);

/** The way to the page on screen. When there is little room, the middle folds into a menu. */
export function Breadcrumbs({ items, className, ...props }: BreadcrumbsProps) {
  const above = items.slice(0, -1);
  const middle = above.slice(1);
  const labels = items.map(i => i.label);
  const last = labels.at(-1)!;
  const [, all, notAll] = fit(labels, above.length * 28 + 8);
  // Below this there is no room for the first step either.
  const [, ends, notEnds] = fit([labels[0], last], middle.length ? 80 : 36);
  return (
    <nav
      aria-label="Breadcrumb"
      className={cn("@container min-w-0 flex-1 text-[13px]", className)}
      {...props}
    >
      <ol className="text-muted-foreground -ml-1 flex min-w-0 items-center gap-1 whitespace-nowrap">
        {above.length > 0 && (
          <>
            <Folded items={above} className={notEnds} />
            <Step item={above[0]} className={cn("shrink-0", ends)} />
          </>
        )}
        {middle.length > 0 && <Folded items={middle} className={cn(ends, notAll)} />}
        {middle.map((item, i) => (
          <Step key={i} item={item} className={all} />
        ))}
        <li aria-current="page" className="text-foreground min-w-0 truncate px-1 font-medium">
          {last}
        </li>
      </ol>
    </nav>
  );
}
