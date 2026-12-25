"use client";

import * as React from "react";
import { PikaIcon } from "@pikaicons/react";
import {
  ChevronDownIcon,
  NotificationBellOnIcon,
  QuestionMarkCircleIcon,
  SearchBigIcon,
} from "@pikaicons/core-free";
import { cn } from "@/lib/utils";
import { Avatar } from "@/components/dashlet/avatar";
import { Breadcrumbs, type BreadcrumbsProps } from "@/components/dashlet/breadcrumbs";
import { Menu, type MenuProps } from "@/components/dashlet/menu";
import { Popover } from "@/components/dashlet/popover";

export interface Notice {
  id: string;
  title: string;
  /** Who or what it is about. */
  detail?: string;
  /** For example "12 min" or "Yesterday". */
  time: string;
  /** Counts on the bell until it is read. */
  unread?: boolean;
}

export interface PageBarProps extends React.ComponentProps<"div"> {
  /** The way to the page on screen, which comes last. */
  path: BreadcrumbsProps["items"];
  /** Adds a search button. Open your CommandMenu here; it listens to the shortcut itself. */
  onSearch?: () => void;
  /** Adds a bell with a count of what is unread. */
  notices?: Notice[];
  /** Called with the message someone opens. */
  onNotice?: (notice: Notice) => void;
  /** Adds a button that marks every message as read. */
  onReadAll?: () => void;
  /** Adds a question mark with these links. */
  help?: MenuProps["items"];
  /** Who is signed in, and what they can do about it. */
  account?: { name: string; detail?: string; src?: string; items: MenuProps["items"] };
}

/** The line above a page: where you are, search, messages, help and your account. Pass it to DashboardShell as `bar`. */
export function PageBar({
  path,
  onSearch,
  notices,
  onNotice,
  onReadAll,
  help,
  account,
  className,
  children,
  ...props
}: PageBarProps) {
  const unread = notices?.filter(n => n.unread).length ?? 0;
  // The server cannot know the keyboard, so the first render shows the sign of the Mac.
  const shortcut = React.useSyncExternalStore(
    () => () => {},
    () => (/Mac|iPhone|iPad/.test(navigator.platform) ? "⌘ K" : "Ctrl K"),
    () => "⌘ K",
  );
  return (
    <div className={cn("@container w-full min-w-0 text-[13px]", className)} {...props}>
      <div className="flex items-center gap-1">
        <Breadcrumbs items={path} />
        {children}
        {onSearch && (
          <button
            type="button"
            onClick={onSearch}
            className="text-muted-foreground hover:bg-accent hover:text-foreground @2xl:bg-muted flex h-8 w-8 shrink-0 items-center justify-center gap-2 rounded-md transition-colors @2xl:mr-1 @2xl:w-56 @2xl:justify-start @2xl:px-2.5"
          >
            <PikaIcon icon={SearchBigIcon} size={16} className="shrink-0" aria-hidden />
            <span className="sr-only @2xl:not-sr-only">Search</span>
            <kbd className="font-figure ml-auto hidden text-[11px] @2xl:inline">{shortcut}</kbd>
          </button>
        )}
        {notices && (
          <Popover
            variant="ghost"
            size="icon"
            align="end"
            aria-label={unread ? `Notifications, ${unread} unread` : "Notifications"}
            className="text-muted-foreground relative size-8"
            panelClassName="w-80 max-w-[calc(100vw-1rem)] @max-md:mx-2"
            button={
              <>
                <PikaIcon icon={NotificationBellOnIcon} />
                {unread > 0 && (
                  <span className="bg-critical font-figure absolute -top-0.5 -right-0.5 grid h-4 min-w-4 place-items-center rounded-full px-1 text-[11px] leading-none text-card">
                    {unread}
                  </span>
                )}
              </>
            }
          >
            {close => (
              <>
                <div className="flex h-8 items-center gap-2 pr-1 pl-2">
                  <h3 className="flex-1 font-medium">Notifications</h3>
                  {onReadAll && unread > 0 && (
                    <button
                      type="button"
                      onClick={onReadAll}
                      className="text-primary-text hover:bg-accent rounded-xs px-1.5 py-1 text-xs font-medium"
                    >
                      Mark all as read
                    </button>
                  )}
                </div>
                <ul>
                  {notices.map(n => (
                    <li key={n.id}>
                      <button
                        type="button"
                        onClick={() => {
                          close();
                          onNotice?.(n);
                        }}
                        className="hover:bg-accent flex w-full items-start gap-2 rounded-md px-2 py-2 text-left"
                      >
                        <span
                          className={cn(
                            "mt-1.5 size-1.5 shrink-0 rounded-full",
                            n.unread && "bg-primary",
                          )}
                        />
                        <span className="min-w-0 flex-1">
                          <span className={cn("block text-pretty", n.unread && "font-medium")}>
                            {n.title}
                            {n.unread && <span className="sr-only">, unread</span>}
                          </span>
                          {n.detail && (
                            <span className="text-muted-foreground block truncate text-xs">
                              {n.detail}
                            </span>
                          )}
                        </span>
                        <span className="text-muted-foreground shrink-0 text-xs leading-5">
                          {n.time}
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
                {!notices.length && (
                  <p className="text-muted-foreground px-2 py-6 text-center text-xs">
                    Nothing new.
                  </p>
                )}
              </>
            )}
          </Popover>
        )}
        {help && (
          <Menu
            variant="ghost"
            size="icon"
            align="end"
            aria-label="Help"
            className="text-muted-foreground size-8"
            button={<PikaIcon icon={QuestionMarkCircleIcon} />}
            items={help}
          />
        )}
        {account && (
          <Menu
            variant="ghost"
            size="icon"
            align="end"
            aria-label={`Account of ${account.name}`}
            className="h-8 w-auto gap-1.5 px-1 [&_svg]:size-3.5"
            button={
              <>
                <Avatar name={account.name} src={account.src} size="sm" />
                <PikaIcon icon={ChevronDownIcon} className="text-muted-foreground" />
              </>
            }
            header={
              <>
                <p className="font-medium">{account.name}</p>
                {account.detail && (
                  <p className="text-muted-foreground text-xs">{account.detail}</p>
                )}
              </>
            }
            items={account.items}
          />
        )}
      </div>
    </div>
  );
}
