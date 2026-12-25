"use client";

import * as React from "react";
import { AgentRoster, type Agent } from "@/components/dashlet/agent-roster";

/* What each agent turns to next while it works. */
const work: Record<string, string[]> = {
  invoices: [
    "Comparing invoice 20418 with its order",
    "Booking invoice 20419 from North Dairy",
    "Reading invoice 20420, 3 pages",
  ],
  refunds: ["Sending $84.20 back to Lena Fox", "Checking the parcel of order 20931"],
  tickets: [
    "Ticket 88213, wrong lampshade in the box",
    "Ticket 88214, asks for a second invoice",
    "Ticket 88215, flicker on the dimmest setting",
    "Ticket 88216, new address before dispatch",
  ],
  stock: ["Counting shades in Rotterdam", "Counting bulbs in Rotterdam"],
  contracts: ["Reading the lease for the Ghent store", "Listing the fees in contract 118"],
  prices: ["Checking 40 shops for the Fjord lamp", "Checking 40 shops for the Arc lamp"],
};
const day: Agent[] = [
  {
    id: "invoices",
    name: "Invoice matcher",
    job: "Books supplier invoices",
    state: "working",
    now: work.invoices[0],
    done: 128,
    cost: 4.12,
    hours: [0, 0, 0, 0, 0, 0, 9, 14, 18, 16, 12, 9, 7, 13, 15, 12, 3],
  },
  {
    id: "refunds",
    name: "Refund desk",
    job: "Refunds up to $200",
    state: "waiting",
    now: "Wants to send $84.20 back to Lena Fox",
    done: 34,
    cost: 1.86,
    hours: [0, 0, 0, 0, 0, 0, 0, 2, 4, 6, 5, 3, 2, 5, 4, 3, 0],
  },
  {
    id: "tickets",
    name: "Ticket sorter",
    job: "Tags and routes new tickets",
    state: "working",
    now: work.tickets[0],
    done: 612,
    cost: 2.45,
    hours: [11, 8, 6, 5, 7, 12, 24, 39, 58, 66, 61, 54, 47, 59, 63, 60, 32],
  },
  {
    id: "stock",
    name: "Stock counter",
    job: "Reorders before shelves run empty",
    state: "idle",
    now: "Next count at 18:00",
    done: 9,
    cost: 0.38,
    hours: [0, 0, 0, 0, 0, 0, 3, 0, 0, 0, 0, 0, 4, 0, 0, 2, 0],
  },
  {
    id: "contracts",
    name: "Contract reader",
    job: "Finds dates and fees",
    state: "failed",
    now: "Cannot open scan-0417.pdf",
    done: 17,
    cost: 9.64,
    hours: [0, 0, 0, 0, 0, 0, 0, 0, 3, 5, 4, 2, 1, 2, 0, 0, 0],
  },
  {
    id: "prices",
    name: "Price watcher",
    job: "Compares 40 shops",
    state: "paused",
    now: "Paused by Asha Rao at 11:20",
    done: 240,
    cost: 3.2,
    hours: [20, 20, 20, 20, 20, 20, 20, 20, 20, 20, 20, 20, 0, 0, 0, 0, 0],
  },
];

export default function Demo() {
  const [agents, setAgents] = React.useState(day);
  const set = (id: string, state: Agent["state"], now: string) =>
    setAgents(list => list.map(a => (a.id === id ? { ...a, state, now } : a)));

  /* Every working agent finishes a task now and then, so a pause shows at once. */
  React.useEffect(() => {
    const id = setInterval(() => {
      if (document.hidden) return;
      setAgents(list =>
        list.map(a => {
          if (a.state !== "working") return a;
          const next = work[a.id];
          return {
            ...a,
            now: next[(next.indexOf(a.now) + 1) % next.length],
            done: a.done + 1,
            cost: a.cost + a.cost / a.done,
            hours: a.hours.map((h, i) => (i === a.hours.length - 1 ? h + 1 : h)),
          };
        }),
      );
    }, 3200);
    return () => clearInterval(id);
  }, []);

  return (
    <AgentRoster
      className="w-full max-w-4xl"
      title="Agents at work"
      hint="Friday, 16:12"
      agents={agents}
      onPause={id => set(id, "paused", "Paused by you just now")}
      onResume={id => set(id, "working", work[id][0])}
      onReview={id => set(id, "working", work[id][0])}
    />
  );
}
