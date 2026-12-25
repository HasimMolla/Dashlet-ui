"use client";

import * as React from "react";
import { PikaIcon } from "@pikaicons/react";
import { DownloadBarDownIcon, KeyLeftIcon } from "@pikaicons/core-free";
import { NotificationList, type NotificationItem } from "@/components/dashlet/notification-list";

const first: NotificationItem[] = [
  {
    id: "1",
    from: "Theo Lind",
    text: "asked you to approve a refund",
    note: "$184.00 to Mint Clinic, order 5812",
    day: "Today",
    time: "09:42",
    unread: true,
    ask: "approve",
  },
  {
    id: "2",
    from: "Ken Ito",
    text: "mentioned you in Stock count",
    quote: "@Asha the cold store is short by six crates. Can we count it again on Monday?",
    day: "Today",
    time: "08:15",
    unread: true,
    mention: true,
    ask: "reply",
  },
  {
    id: "3",
    icon: <PikaIcon icon={DownloadBarDownIcon} />,
    text: "The price list is imported",
    note: "1,204 products, 3 skipped",
    day: "Today",
    time: "07:30",
  },
  {
    id: "4",
    from: "Lucia Vega",
    text: "mentioned you in Order 5790",
    quote: "@Asha North Dairy confirmed. The milk leaves at six.",
    day: "Yesterday",
    time: "17:20",
    mention: true,
  },
  {
    id: "5",
    icon: <PikaIcon icon={KeyLeftIcon} />,
    text: "New sign-in from Gdańsk, Poland",
    note: "Firefox on Windows",
    day: "Yesterday",
    time: "11:04",
    unread: true,
  },
];

export default function Demo() {
  const [items, setItems] = React.useState(first);
  const change = (ids: string[], part: Partial<NotificationItem>) =>
    setItems(items.map(i => (ids.includes(i.id) ? { ...i, ...part } : i)));
  return (
    <NotificationList
      className="w-full max-w-md"
      items={items}
      onRead={(ids, read) => change(ids, { unread: !read })}
      onAnswer={(id, answer) =>
        change([id], {
          unread: false,
          done: answer === "approve" ? "You approved it" : "You declined it",
        })
      }
      onReply={(id, text) => change([id], { unread: false, done: `You replied: ${text}` })}
    />
  );
}
