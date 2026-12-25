"use client";

import * as React from "react";
import { PikaIcon } from "@pikaicons/react";
import {
  CheckTickCircleIcon,
  ChevronDownIcon,
  PlusIcon,
  SearchBigIcon,
  Settings01Icon,
} from "@pikaicons/core-free";
import { cn } from "@/lib/utils";
import { Avatar } from "@/components/dashlet/avatar";
import { Button } from "@/components/dashlet/button";
import { Input } from "@/components/dashlet/input";
import { Popover, type PopoverProps } from "@/components/dashlet/popover";

export interface Workspace {
  id: string;
  name: string;
  /** Shown under the name: "Team plan". */
  plan: string;
  /** A logo. Without one the initials are drawn. */
  src?: string;
}

export interface WorkspaceMenuProps extends Omit<PopoverProps, "button" | "children"> {
  workspaces: Workspace[];
  /** Id of the open workspace. */
  current: string;
  onSwitch: (id: string) => void;
  onCreate: (name: string) => void;
  /** Opens the settings of the current workspace. */
  onSettings: () => void;
  /** Offer a search field when there are more workspaces than this. */
  searchFrom?: number;
}

/** React keeps autoFocus to itself. The browser needs the attribute to focus this when the menu opens. */
const focusOnOpen = (el: HTMLElement | null) => el?.setAttribute("autofocus", "");

/** The switch between workspaces, for the top of a sidebar. */
export function WorkspaceMenu({
  workspaces,
  current,
  onSwitch,
  onCreate,
  onSettings,
  searchFrom = 5,
  className,
  panelClassName,
  ...props
}: WorkspaceMenuProps) {
  const [query, setQuery] = React.useState("");
  const [naming, setNaming] = React.useState(false);
  const now = workspaces.find(w => w.id === current)!;
  const long = workspaces.length > searchFrom;
  const shown = workspaces.filter(w => w.name.toLowerCase().includes(query.trim().toLowerCase()));
  const move = (e: React.KeyboardEvent<HTMLElement>) => {
    const by = { ArrowDown: 1, ArrowUp: -1 }[e.key];
    if (!by) return;
    e.preventDefault();
    const all = [...e.currentTarget.querySelectorAll<HTMLElement>("input, button")];
    const at = all.indexOf(document.activeElement as HTMLElement);
    all[(at + by + all.length) % all.length]?.focus();
  };
  const row =
    "flex w-full items-center gap-2.5 rounded-md p-1.5 text-left transition-colors hover:bg-accent focus-visible:bg-accent";

  return (
    <Popover
      variant="ghost"
      aria-label={`${now.name}, ${now.plan}. Switch workspace`}
      onClick={() => {
        setQuery("");
        setNaming(false);
      }}
      className={cn(
        "hover:bg-foreground/5 h-auto w-full justify-start gap-2.5 rounded-md p-1.5 text-left text-[13px] active:scale-100",
        className,
      )}
      panelClassName={cn("w-64", panelClassName)}
      button={
        <>
          <Avatar aria-hidden name={now.name} src={now.src} />
          <span className="min-w-0 flex-1">
            <span className="block truncate">{now.name}</span>
            <span className="text-muted-foreground block truncate text-xs font-normal">
              {now.plan}
            </span>
          </span>
          <PikaIcon icon={ChevronDownIcon} className="text-muted-foreground mr-1 size-4!" />
        </>
      }
      {...props}
    >
      {close => {
        const open = (id: string) => {
          close();
          onSwitch(id);
        };
        return (
          <div onKeyDown={move}>
            {long && (
              <form
                onSubmit={e => {
                  e.preventDefault();
                  if (shown[0]) open(shown[0].id);
                }}
              >
                <Input
                  ref={focusOnOpen}
                  type="search"
                  aria-label="Find a workspace"
                  placeholder="Find a workspace"
                  before={<PikaIcon icon={SearchBigIcon} />}
                  value={query}
                  onChange={e => setQuery(e.target.value)}
                  className="mb-1.5"
                />
              </form>
            )}
            <ul className="max-h-60 space-y-px overflow-y-auto">
              {shown.map(w => (
                <li key={w.id}>
                  <button
                    type="button"
                    ref={!long && w.id === current ? focusOnOpen : undefined}
                    aria-current={w.id === current || undefined}
                    onClick={() => open(w.id)}
                    className={cn(row, "aria-[current]:bg-foreground/7")}
                  >
                    <Avatar aria-hidden name={w.name} src={w.src} size="sm" />
                    <span className="min-w-0 flex-1 truncate font-medium">{w.name}</span>
                    {w.id === current ? (
                      <PikaIcon icon={CheckTickCircleIcon} className="text-primary-text size-4" />
                    ) : (
                      <span className="text-muted-foreground text-xs">{w.plan}</span>
                    )}
                  </button>
                </li>
              ))}
              {!shown.length && (
                <li className="text-muted-foreground px-2 py-5 text-center text-xs">
                  No workspace is called “{query}”.
                </li>
              )}
            </ul>
            <hr className="my-1.5" />
            {naming ? (
              <form
                className="flex gap-1.5"
                onSubmit={e => {
                  e.preventDefault();
                  onCreate(String(new FormData(e.currentTarget).get("name")).trim());
                  close();
                }}
              >
                <Input
                  autoFocus
                  required
                  pattern=".*\S.*"
                  name="name"
                  aria-label="Name of the new workspace"
                  placeholder="Name"
                  className="flex-1"
                />
                <Button type="submit">Create</Button>
              </form>
            ) : (
              <button type="button" className={row} onClick={() => setNaming(true)}>
                <span className="grid size-6 place-items-center">
                  <PikaIcon icon={PlusIcon} className="text-muted-foreground size-4" />
                </span>
                Create a workspace
              </button>
            )}
            <button
              type="button"
              className={row}
              onClick={() => {
                close();
                onSettings();
              }}
            >
              <span className="grid size-6 place-items-center">
                <PikaIcon icon={Settings01Icon} className="text-muted-foreground size-4" />
              </span>
              <span className="truncate">Settings of {now.name}</span>
            </button>
          </div>
        );
      }}
    </Popover>
  );
}
