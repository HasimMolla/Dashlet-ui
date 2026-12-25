"use client";

import * as React from "react";
import { IntegrationCard, type IntegrationCardProps } from "@/components/dashlet/integration-card";

type Service = Omit<IntegrationCardProps, "onSwitch" | "fix"> & { broken?: boolean };

const often = ["Every 15 minutes", "Every hour", "Once a night"];
const first: Service[] = [
  {
    name: "Tillbook",
    kind: "Accounting",
    syncs: "Sends invoices, payments and refunds to the books.",
    status: "good",
    statusText: "Up to date",
    lastSync: "4 min ago, 128 records",
    on: true,
    settings: [
      { label: "How often", value: "Every 15 minutes", options: often },
      { label: "Book", value: "Main book", options: ["Main book", "Export book"] },
    ],
  },
  {
    name: "Parcelry",
    kind: "Shipping",
    syncs: "Fetches labels and tracking numbers for every order.",
    status: "good",
    statusText: "Syncing now",
    lastSync: "31 of 52 labels",
    live: true,
    on: true,
    settings: [
      { label: "How often", value: "Every hour", options: often },
      { label: "Paper", value: "A6 labels", options: ["A6 labels", "A4 sheets"] },
    ],
  },
  {
    name: "Postkite",
    kind: "Email",
    syncs: "Adds new customers to the right mailing list.",
    status: "critical",
    statusText: "Signed out",
    lastSync: "Stopped on 23 December",
    broken: true,
    on: true,
    settings: [
      { label: "How often", value: "Once a night", options: often },
      { label: "List", value: "Newsletter", options: ["Newsletter", "Price changes"] },
    ],
  },
  {
    name: "Rotaplan",
    kind: "Staff rota",
    syncs: "Reads shifts, so that picking lists go to whoever is in.",
    status: "good",
    statusText: "Waiting for the first sync",
    lastSync: "Never used",
    on: false,
    settings: [
      { label: "How often", value: "Once a night", options: often },
      { label: "Site", value: "Cold store", options: ["Cold store", "Both sites"] },
    ],
  },
];

export default function Demo() {
  const [all, setAll] = React.useState(first);
  const change = (name: string, part: Partial<Service>) =>
    setAll(all.map(s => (s.name === name ? { ...s, ...part } : s)));
  return (
    <div className="@container w-full max-w-2xl">
      <div className="grid gap-3 @lg:grid-cols-2">
        {all.map(({ broken, ...s }) => (
          <IntegrationCard
            key={s.name}
            {...s}
            onSwitch={on => change(s.name, { on })}
            fix={
              broken
                ? {
                    label: "Sign in again",
                    onClick: () =>
                      change(s.name, {
                        broken: false,
                        status: "good",
                        statusText: "Up to date",
                        lastSync: "Just now, 17 customers",
                      }),
                  }
                : undefined
            }
            onSetting={(label, value) =>
              change(s.name, {
                settings: s.settings?.map(o => (o.label === label ? { ...o, value } : o)),
              })
            }
          />
        ))}
      </div>
    </div>
  );
}
