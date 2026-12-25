"use client";

import * as React from "react";
import { PikaIcon } from "@pikaicons/react";
import { CheckTickCircleIcon } from "@pikaicons/core-free";
import { cn } from "@/lib/utils";
import { Avatar } from "@/components/dashlet/avatar";
import { Button } from "@/components/dashlet/button";
import { Input } from "@/components/dashlet/input";
import { Panel, type PanelProps } from "@/components/dashlet/panel";
import { Tabs } from "@/components/dashlet/tabs";

export interface NotificationItem {
  id: string;
  /** Who it comes from: an avatar, and the first words of the text. */
  from?: string;
  /** Takes the place of the avatar when it comes from the system. */
  icon?: React.ReactNode;
  /** What happened, written to follow the name: "asked you to approve a refund". */
  text: string;
  /** An amount, a file or a place. */
  note?: string;
  /** What someone wrote to the reader. */
  quote?: string;
  /** Heading of its group, such as "Today". */
  day: string;
  time: string;
  unread?: boolean;
  /** Also listed under Mentions. */
  mention?: boolean;
  /** What the reader can do on the spot. */
  ask?: "approve" | "reply";
  /** What came of it. Takes the place of the buttons. */
  done?: string;
}

export interface NotificationListProps extends Omit<
  PanelProps,
  "title" | "children" | "hint" | "action"
> {
  label?: string;
  /** Newest first. Items with the same day share a heading. */
  items: NotificationItem[];
  /** Called with everything that was marked as read, or as unread again. */
  onRead: (ids: string[], read: boolean) => void;
  onAnswer?: (id: string, answer: "approve" | "decline") => void;
  onReply?: (id: string, text: string) => void;
}

function Item({
  item,
  onRead,
  onAnswer,
  onReply,
}: { item: NotificationItem } & Pick<NotificationListProps, "onRead" | "onAnswer" | "onReply">) {
  const [writing, setWriting] = React.useState(false);
  const send = (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    onReply?.(item.id, String(new FormData(e.currentTarget).get("reply")).trim());
    setWriting(false);
  };
  return (
    <li className="group flex gap-3 border-t px-4 py-3 first:border-0">
      {item.from ? (
        <Avatar aria-hidden name={item.from} shape="circle" />
      ) : (
        <span className="bg-muted text-muted-foreground grid size-8 shrink-0 place-items-center rounded-full [&_svg]:size-4">
          {item.icon}
        </span>
      )}
      <div className="min-w-0 flex-1 pt-px">
        <p className={cn("text-pretty", !item.unread && "text-muted-foreground")}>
          {item.from && <span className="text-foreground font-medium">{item.from} </span>}
          {item.text}
        </p>
        {item.note && <p className="text-muted-foreground mt-0.5 text-xs">{item.note}</p>}
        {item.quote && (
          <blockquote className="bg-tray mt-2 rounded-md px-3 py-2 text-pretty">
            {item.quote}
          </blockquote>
        )}
        <div role="status">
          {item.done && (
            <p className="mt-2 flex items-center gap-1.5 text-xs font-medium">
              <PikaIcon icon={CheckTickCircleIcon} className="text-good-text size-3.5 shrink-0" />
              {item.done}
            </p>
          )}
        </div>
        {!item.done && item.ask === "approve" && (
          <div className="mt-2.5 flex gap-1.5">
            <Button size="sm" variant="secondary" onClick={() => onAnswer?.(item.id, "approve")}>
              Approve
            </Button>
            <Button size="sm" variant="ghost" onClick={() => onAnswer?.(item.id, "decline")}>
              Decline
            </Button>
          </div>
        )}
        {!item.done && item.ask === "reply" && !writing && (
          <Button size="sm" variant="secondary" className="mt-2.5" onClick={() => setWriting(true)}>
            Reply
          </Button>
        )}
        {!item.done && writing && (
          <form
            onSubmit={send}
            onKeyDown={e => e.key === "Escape" && setWriting(false)}
            className="mt-2.5 flex gap-1.5"
          >
            <Input
              autoFocus
              required
              pattern=".*\S.*"
              name="reply"
              aria-label={`Reply to ${item.from}`}
              placeholder={`Reply to ${item.from?.split(" ")[0]}`}
              className="flex-1 [&_input]:h-7 [&_input]:px-2.5 [&_input]:text-xs"
            />
            <Button type="submit" size="sm">
              Send
            </Button>
          </form>
        )}
      </div>
      <div className="flex h-5 shrink-0 items-center gap-1">
        <time className="text-muted-foreground font-figure text-xs">{item.time}</time>
        <button
          type="button"
          onClick={() => onRead([item.id], !!item.unread)}
          aria-label={item.unread ? "Mark as read" : "Mark as unread"}
          title={item.unread ? "Mark as read" : "Mark as unread"}
          className="hover:bg-accent -mr-1.5 grid size-5 place-items-center rounded-sm"
        >
          <span
            className={cn(
              "size-2 rounded-full",
              item.unread
                ? "bg-primary"
                : "ring-input opacity-0 ring-[1.5px] transition-opacity ring-inset group-hover:opacity-100 in-focus-visible:opacity-100",
            )}
          />
        </button>
      </div>
    </li>
  );
}

/** What happened while someone was away, by day, with the quick answers right in the list. */
export function NotificationList({
  label = "Notifications",
  items,
  onRead,
  onAnswer,
  onReply,
  ...props
}: NotificationListProps) {
  const unread = items.filter(i => i.unread);
  const list = (shown: NotificationItem[], empty: string) =>
    shown.length ? (
      [...new Set(shown.map(i => i.day))].map(day => (
        <section key={day} aria-label={day}>
          <h4 className="bg-tray text-muted-foreground border-b px-4 py-1.5 text-xs not-in-[section:first-child]:border-t">
            {day}
          </h4>
          <ul>
            {shown
              .filter(i => i.day === day)
              .map(i => (
                <Item key={i.id} item={i} onRead={onRead} onAnswer={onAnswer} onReply={onReply} />
              ))}
          </ul>
        </section>
      ))
    ) : (
      <p className="text-muted-foreground px-4 py-12 text-center">{empty}</p>
    );
  return (
    <Panel
      flush
      title={label}
      action={
        <Button
          size="sm"
          variant="ghost"
          disabled={!unread.length}
          onClick={() =>
            onRead(
              unread.map(i => i.id),
              true,
            )
          }
        >
          Mark all as read
        </Button>
      }
      {...props}
    >
      <Tabs
        label={label}
        className="text-[13px] [&>[role=tablist]]:px-1.5 [&>[role=tabpanel]]:pt-0"
        tabs={[
          {
            id: "all",
            label: "All",
            count: items.length,
            content: list(items, "Nothing has happened yet."),
          },
          {
            id: "unread",
            label: "Unread",
            count: unread.length,
            content: list(unread, "You have read everything."),
          },
          {
            id: "mentions",
            label: "Mentions",
            count: items.filter(i => i.mention).length,
            content: list(
              items.filter(i => i.mention),
              "Nobody has mentioned you yet.",
            ),
          },
        ]}
      />
    </Panel>
  );
}
