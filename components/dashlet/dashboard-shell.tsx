import * as React from "react";
import { cn } from "@/lib/utils";
import { Avatar } from "@/components/dashlet/avatar";

interface NavLink {
  label: string;
  href?: string;
  active?: boolean;
  /** A count that needs attention. */
  badge?: number;
  /** For a page that changes in place, such as a tab without an address. */
  onClick?: () => void;
  icon?: React.ReactNode;
}
export interface NavItem extends NavLink {
  icon: React.ReactNode;
  /** Pages below this one. They fold away and are open when one of them is active. */
  items?: NavLink[];
}

export interface DashboardShellProps extends Omit<React.ComponentProps<"div">, "title"> {
  /** Logo and product name. */
  brand: React.ReactNode;
  /** Pages, in one or more groups. Leave a group's label out to hide it. */
  nav: { label?: string; items: NavItem[] }[];
  /** "sidebar" for many pages, "rail" for dense screens, "top" for few pages. */
  layout?: "sidebar" | "rail" | "top";
  /** The edge where the sidebar or rail stands. */
  side?: "left" | "right";
  /**
   * How the navigation looks. "card" is a grey sheet with room around it, "line" is flat with
   * a thin line, "tint" has a hint of the theme colour, "dark" and "solid" stand out.
   */
  navLook?: "card" | "line" | "tint" | "dark" | "solid";
  /** How the open page is marked: a filled key, a grey field or a bar at the edge. */
  mark?: "key" | "soft" | "bar";
  /** Under the brand: a search field or a switch between workspaces. */
  tools?: React.ReactNode;
  /** Bottom of the sidebar, or end of the top bar: usually the account. */
  account?: React.ReactNode;
  /** A bar above the page for breadcrumbs, search and notifications. */
  bar?: React.ReactNode;
  /** Page heading. Leave it out if the page brings its own. */
  title?: React.ReactNode;
  /** A line under the heading. */
  description?: React.ReactNode;
  /** Date range, filters and buttons at the right of the heading. */
  actions?: React.ReactNode;
  /** Views of this page, as tabs under the heading. */
  tabs?: NavLink[];
  /**
   * Another page in the same frame, such as Settings. While `pageOpen` is set it stands in place of
   * the bar, the heading and the content, which stay as they were. See useWorkspacePages.
   */
  page?: React.ReactNode;
  pageOpen?: boolean;
  /** A thin line at the bottom: when the data was loaded, the version, the time zone. */
  status?: React.ReactNode;
  /** Room around the page and between the cards. Use gap-(--gap) for your own grids. */
  spacing?: "tight" | "normal" | "roomy";
  /** Classes for the navigation area. */
  navClassName?: string;
  /** Classes for the area with the heading and the content. */
  mainClassName?: string;
  /** "dark" for screens made for a dark room, "light" to stay light. Otherwise the page decides. */
  theme?: "page" | "light" | "dark";
}

/** For a finished screen that lets its user override any part of the frame. */
export type DashboardProps = Partial<DashboardShellProps>;

const spacings = {
  tight: "[--gap:--spacing(2.5)] [--edge:--spacing(3)]",
  normal: "[--gap:--spacing(4)] [--edge:--spacing(4)]",
  roomy: "[--gap:--spacing(6)] [--edge:--spacing(6)]",
};
const columns = {
  sidebar: {
    left: "@3xl:grid-cols-[240px_minmax(0,1fr)]",
    right: "@3xl:grid-cols-[minmax(0,1fr)_240px]",
  },
  rail: {
    left: "@3xl:grid-cols-[60px_minmax(0,1fr)]",
    right: "@3xl:grid-cols-[minmax(0,1fr)_60px]",
  },
};
const looks = {
  card: "bg-tray ring-foreground/6 rounded-xl ring-1 ring-inset",
  line: "",
  tint: "bg-soft",
  dark: "dark bg-background text-foreground",
  solid: "bg-primary text-foreground bg-linear-to-b from-white/12 to-transparent",
};
const marks = {
  key: "aria-[current]:key aria-[current]:text-primary-foreground",
  soft: "aria-[current]:bg-foreground/7 aria-[current]:text-foreground aria-[current]:[&_svg]:text-primary-text",
  bar: "aria-[current]:text-foreground aria-[current]:before:bg-primary-text before:absolute before:left-0 before:h-4 before:w-[3px] before:rounded-full",
};

const Badge = ({ children, className }: { children: React.ReactNode; className?: string }) => (
  <span
    className={cn(
      "bg-foreground/9 font-figure grid h-4.5 min-w-4.5 place-items-center rounded-sm px-1 text-[11px] font-medium in-aria-[current]:bg-current/16",
      className,
    )}
  >
    {children}
  </span>
);

/** A link, or a button for a page that changes in place. */
const Go = ({
  to,
  ...props
}: { to: NavLink } & Pick<
  React.ComponentProps<"a">,
  "aria-current" | "title" | "className" | "children"
>) =>
  to.onClick && !to.href ? (
    <button type="button" onClick={to.onClick} {...props} />
  ) : (
    <a href={to.href ?? "#"} onClick={to.onClick} {...props} />
  );

function Item({
  item,
  layout,
  className,
}: {
  item: NavItem;
  layout: "sidebar" | "rail" | "top";
  className: string;
}) {
  const rail = layout === "rail";
  const open = item.items?.some(i => i.active);
  const look = cn(
    "text-muted-foreground hover:bg-foreground/5 hover:text-foreground relative flex h-8.5 shrink-0 items-center gap-2.5 rounded-md px-2.5 text-[13.5px] font-medium whitespace-nowrap transition-colors [&_svg]:size-4.5 [&_svg]:shrink-0",
    className,
    rail && "@3xl:size-9.5 @3xl:justify-center @3xl:px-0",
  );
  const content = (
    <>
      {item.icon}
      <span className={cn("truncate", rail && "@3xl:sr-only")}>{item.label}</span>
      {!!item.badge && (
        <Badge
          className={cn(
            layout === "sidebar" && "@3xl:ml-auto",
            rail && "@3xl:bg-critical @3xl:absolute @3xl:top-0 @3xl:right-0 @3xl:text-white",
          )}
        >
          {item.badge}
        </Badge>
      )}
    </>
  );
  if (!item.items || layout !== "sidebar")
    return (
      <Go
        to={item}
        aria-current={item.active || open ? "page" : undefined}
        title={rail ? item.label : undefined}
        className={look}
      >
        {content}
      </Go>
    );
  return (
    <details open={open} className="group/nav">
      <summary className={cn(look, "list-none [&::-webkit-details-marker]:hidden")}>
        {content}
        <svg
          viewBox="0 0 16 16"
          className="ml-auto size-3.5! transition-transform group-open/nav:rotate-90 motion-reduce:transition-none"
          aria-hidden
        >
          <path d="m6 4 4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.6" />
        </svg>
      </summary>
      <div className="max-@3xl:hidden ml-4.75 border-l pl-2.5">
        {item.items.map(sub => (
          <Go
            key={sub.label}
            to={sub}
            aria-current={sub.active ? "page" : undefined}
            className="text-muted-foreground hover:text-foreground aria-[current]:bg-foreground/7 aria-[current]:text-foreground flex h-7.5 items-center rounded-md px-2.5 text-[13px]"
          >
            <span className="truncate">{sub.label}</span>
            {!!sub.badge && <Badge className="ml-auto">{sub.badge}</Badge>}
          </Go>
        ))}
      </div>
    </details>
  );
}

/** The person who is signed in, for the foot of the sidebar. Only the picture stays when the sidebar is a rail. */
export function Account({ name, detail, src }: { name: string; detail?: string; src?: string }) {
  return (
    <div className="flex items-center gap-2.5 px-1.5 py-1 text-[13px] leading-tight">
      <Avatar name={name} src={src} size="sm" />
      <div className="min-w-0 in-data-[layout=rail]:@3xl:sr-only">
        <div className="truncate font-medium">{name}</div>
        {detail && <div className="text-muted-foreground truncate text-xs">{detail}</div>}
      </div>
    </div>
  );
}

const Views = ({ items }: { items: NavLink[] }) => (
  <nav
    aria-label="Views"
    className="-mt-1 mb-(--gap) flex [scrollbar-width:none] gap-5 overflow-x-auto border-b text-[13px]"
  >
    {items.map(t => {
      const Tag = t.href ? "a" : "button";
      return (
        <Tag
          key={t.label}
          {...(t.href ? { href: t.href } : { type: "button" as const })}
          onClick={t.onClick}
          aria-current={t.active ? "page" : undefined}
          className="text-muted-foreground hover:text-foreground aria-[current]:border-primary aria-[current]:text-foreground flex shrink-0 items-center gap-1.5 border-b-2 border-transparent pb-2.5 font-medium focus-visible:-outline-offset-2 [&_svg]:size-4"
        >
          {t.icon}
          {t.label}
          {t.badge != null && <span className="font-figure text-xs font-normal">{t.badge}</span>}
        </Tag>
      );
    })}
  </nav>
);

/**
 * The frame of a dashboard. It adapts to the space it is given rather than to the
 * screen, so it also works inside a split view, an embed or a preview.
 */
export function DashboardShell({
  brand,
  nav,
  layout = "sidebar",
  side = "left",
  navLook = layout === "top" ? "line" : "card",
  mark = layout === "top" ? "soft" : "key",
  tools,
  account,
  bar,
  title,
  description,
  actions,
  tabs,
  page,
  pageOpen,
  status,
  spacing = "normal",
  navClassName,
  mainClassName,
  theme,
  className,
  children,
  ...props
}: DashboardShellProps) {
  const beside = layout !== "top";
  const card = navLook === "card";
  const item =
    navLook === "solid" && mark === "key"
      ? "aria-[current]:bg-white aria-[current]:text-(--primary)"
      : marks[mark];
  return (
    <div
      className={cn(
        "bg-background text-foreground @container min-h-full",
        spacings[spacing],
        theme !== "page" && theme,
        className,
      )}
      {...props}
    >
      <div
        className={cn("min-h-[inherit]", beside && "@3xl:grid", beside && columns[layout][side])}
      >
        <div
          className={cn(
            card && "p-2",
            card && beside && (side === "left" ? "@3xl:pr-0" : "@3xl:pl-0"),
            side === "right" && "@3xl:order-last",
          )}
        >
          <div
            data-nav={navLook}
            data-layout={layout}
            className={cn(
              beside &&
                (card
                  ? "@3xl:sticky @3xl:top-2 @3xl:h-[calc(100dvh-1rem)] @3xl:max-h-full"
                  : "@3xl:min-h-full"),
              looks[navLook],
              navLook === "line" && "border-b",
              navLook === "line" &&
                beside &&
                (side === "left"
                  ? "@3xl:border-r @3xl:border-b-0"
                  : "@3xl:border-b-0 @3xl:border-l"),
              navClassName,
            )}
          >
            <div
              className={cn(
                "flex min-w-0 flex-wrap items-center gap-x-4 gap-y-1.5 px-3 pt-2.5",
                beside &&
                  "@3xl:flex-col @3xl:flex-nowrap @3xl:items-stretch @3xl:gap-3 @3xl:px-2.5 @3xl:pb-2.5",
                beside &&
                  (card ? "@3xl:h-full" : "@3xl:sticky @3xl:top-0 @3xl:h-dvh @3xl:max-h-full"),
                layout === "rail" && "@3xl:items-center",
                layout === "top" && "@3xl:flex-nowrap @3xl:pb-2.5",
              )}
            >
              <div
                className={cn(
                  "flex h-9 shrink-0 items-center gap-2 px-1.5 text-[15px] font-semibold tracking-[-0.01em]",
                  layout === "rail" && "@3xl:px-0 @3xl:[&>:not(:first-child)]:sr-only",
                )}
              >
                {brand}
              </div>
              {tools && (
                <div
                  className={cn(
                    "max-@3xl:order-last max-@3xl:w-full",
                    layout === "rail" && "@3xl:hidden",
                  )}
                >
                  {tools}
                </div>
              )}
              <nav
                aria-label="Main"
                className={cn(
                  "order-last flex w-full min-w-0 [scrollbar-width:none] gap-1 overflow-x-auto p-px pb-2",
                  beside &&
                    "@3xl:order-none @3xl:w-auto @3xl:flex-1 @3xl:flex-col @3xl:gap-4 @3xl:overflow-y-auto",
                  layout === "top" && "@3xl:order-none @3xl:w-auto @3xl:flex-1 @3xl:pb-px",
                )}
              >
                {nav.map((group, i) => (
                  <div key={i} className={cn("flex gap-1", beside && "@3xl:flex-col @3xl:gap-0.5")}>
                    {group.label && layout === "sidebar" && (
                      <div className="text-muted-foreground hidden px-2.5 pb-1 text-xs @3xl:block">
                        {group.label}
                      </div>
                    )}
                    {group.items.map(n => (
                      <Item key={n.label} item={n} layout={layout} className={item} />
                    ))}
                  </div>
                ))}
              </nav>
              {account && <div className={cn("ml-auto", beside && "@3xl:ml-0")}>{account}</div>}
            </div>
          </div>
        </div>
        <div className="flex min-w-0 flex-col">
          {bar && (
            <div
              hidden={pageOpen}
              className="flex min-h-13 flex-wrap items-center gap-2 border-b px-(--edge) py-2 @5xl:px-6"
            >
              {bar}
            </div>
          )}
          <div hidden={pageOpen} className={cn("min-w-0 grow p-(--edge) @5xl:p-6", mainClassName)}>
            {(title || actions) && (
              <header className="flex flex-wrap items-center gap-x-4 gap-y-3 pb-5">
                <div className="min-w-0">
                  <h2 className="text-[22px] leading-tight font-medium tracking-tight">{title}</h2>
                  {description && (
                    <p className="text-muted-foreground mt-0.5 text-[13px]">{description}</p>
                  )}
                </div>
                {actions && (
                  <div className="flex flex-wrap items-center gap-2 @xl:ml-auto">{actions}</div>
                )}
              </header>
            )}
            {tabs && <Views items={tabs} />}
            {children}
          </div>
          {page && (
            <div hidden={!pageOpen} className="min-w-0 grow p-(--edge) @5xl:p-6">
              {page}
            </div>
          )}
          {status && (
            <div className="text-muted-foreground flex flex-wrap items-center gap-x-4 gap-y-1 border-t px-(--edge) py-2 text-xs @5xl:px-6">
              {status}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
