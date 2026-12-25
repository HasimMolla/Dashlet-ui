"use client";

import * as React from "react";
import { Badge } from "@/components/dashlet/badge";
import { CommandMenu } from "@/components/dashlet/command-menu";
import { PageBar } from "@/components/dashlet/page-bar";
import { Panel } from "@/components/dashlet/panel";

const pages = ["Contracts", "Invoices", "Deliveries", "People"];
const contracts = [
  { name: "Cold storage, hall 3", until: "31 March 2027", state: "Runs out soon", tone: "warn" },
  { name: "Road freight, Benelux", until: "30 June 2028", state: "Active", tone: "good" },
  { name: "Pallet pool", until: "31 December 2027", state: "Active", tone: "good" },
] as const;

export default function Demo() {
  const [page, setPage] = React.useState(pages[0]);
  const [search, setSearch] = React.useState(false);
  const [said, setSaid] = React.useState("3 contracts with Harbor Foods");
  const [notices, setNotices] = React.useState([
    {
      id: "1",
      title: "Volt Garage has not paid INV-2291",
      detail: "$3,420, 12 days late",
      time: "8 min",
      unread: true,
    },
    {
      id: "2",
      title: "Ines Duarte approved the payroll",
      detail: "December, 64 people",
      time: "1 h",
      unread: true,
    },
    {
      id: "3",
      title: "Cold storage, hall 3 runs out on 31 March",
      detail: "Harbor Foods",
      time: "Yesterday",
      unread: false,
    },
  ]);
  const say = (label: string) => ({ label, onSelect: () => setSaid(`You opened “${label}”`) });
  return (
    <div className="bg-background @container w-full max-w-4xl overflow-hidden rounded-xl shadow-[0_0_0_1px_var(--border)]">
      <div className="border-b px-4 py-2.5">
        <PageBar
          path={[say("Customers"), say("Europe"), say("Harbor Foods"), { label: page }]}
          onSearch={() => setSearch(true)}
          notices={notices}
          onNotice={n => {
            setNotices(notices.map(o => (o.id === n.id ? { ...o, unread: false } : o)));
            setSaid(`You opened “${n.title}”`);
          }}
          onReadAll={() => setNotices(notices.map(n => ({ ...n, unread: false })))}
          help={[say("Keyboard shortcuts"), say("How contracts work"), say("Write to support")]}
          account={{
            name: "Asha Rao",
            detail: "Finance, Kite Logistics",
            items: [say("Profile"), say("Preferences"), "divider", say("Log out")],
          }}
        />
      </div>
      <div className="p-4 pt-5">
        <h2 className="text-[22px] leading-tight font-medium tracking-tight">{page}</h2>
        <p className="text-muted-foreground mt-0.5 mb-4 text-[13px]" aria-live="polite">
          {said}
        </p>
        <Panel flush>
          <ul className="divide-y text-[13px]">
            {contracts.map(c => (
              <li key={c.name} className="flex items-center gap-3 px-4 py-2.5">
                <span className="min-w-0 flex-1 truncate font-medium">{c.name}</span>
                <span className="text-muted-foreground hidden text-xs @lg:block">
                  until {c.until}
                </span>
                <span className="w-28 text-right">
                  <Badge tone={c.tone}>{c.state}</Badge>
                </span>
              </li>
            ))}
          </ul>
        </Panel>
      </div>
      <CommandMenu
        open={search}
        onOpenChange={setSearch}
        shortcut={false}
        groups={[
          {
            label: "Harbor Foods",
            items: pages.map(label => ({ label, onSelect: () => setPage(label) })),
          },
        ]}
      />
    </div>
  );
}
