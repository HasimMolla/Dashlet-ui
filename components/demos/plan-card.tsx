"use client";

import * as React from "react";
import { PlanCard } from "@/components/dashlet/plan-card";

const plans = [
  { id: "starter", name: "Starter", price: 135, about: "15 seats at $9, 2,000 orders" },
  { id: "team", name: "Team", price: 360, about: "15 seats at $24, 10,000 orders" },
  { id: "business", name: "Business", price: 630, about: "15 seats at $42, 50,000 orders" },
];
const orders: Record<string, number> = { starter: 2000, team: 10000, business: 50000 };
const storage: Record<string, number> = { starter: 50, team: 50, business: 500 };

export default function Demo() {
  const [plan, setPlan] = React.useState("team");
  const [audit, setAudit] = React.useState(true);
  const [ends, setEnds] = React.useState(false);
  return (
    <PlanCard
      className="w-full max-w-lg"
      plans={plans}
      plan={plan}
      renews="14 January 2027"
      ends={ends}
      limits={[
        { label: "Seats", used: 7, limit: 15 },
        { label: "Orders a month", used: 1864, limit: orders[plan] },
        { label: "Storage", used: 46, limit: storage[plan], unit: "GB" },
      ]}
      addon={{
        name: "Audit log",
        about: "Who changed what, kept for two years",
        price: 40,
        on: audit,
      }}
      onPlan={id => {
        setPlan(id);
        setEnds(false);
      }}
      onAddon={setAudit}
      onCancel={setEnds}
    />
  );
}
