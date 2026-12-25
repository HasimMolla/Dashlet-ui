"use client";

import * as React from "react";
import { SettingsList } from "@/components/dashlet/settings-list";

export default function Demo() {
  const [saved, setSaved] = React.useState<Record<string, string | boolean>>({
    smallest: "60",
    cutoff: "15:00",
    edit: true,
    copy: "books@harbor.example",
    term: "30 days",
    remind: false,
  });
  return (
    <SettingsList
      className="w-full max-w-2xl"
      value={saved}
      onSave={setSaved}
      groups={[
        {
          label: "Orders",
          items: [
            {
              id: "smallest",
              label: "Smallest order",
              help: "Below this amount the shop adds a delivery fee.",
              type: "number",
              unit: "USD",
            },
            {
              id: "cutoff",
              label: "Same-day cut-off",
              help: "Orders after this time leave the next working day.",
              options: ["13:00", "14:00", "15:00", "16:00"],
            },
            {
              id: "edit",
              label: "Let buyers change an order",
              help: "Until the picking list is printed.",
            },
          ],
        },
        {
          label: "Invoices",
          items: [
            {
              id: "copy",
              label: "Send a copy to",
              help: "Usually the bookkeeper.",
              type: "email",
            },
            {
              id: "term",
              label: "Payment term",
              help: "Printed on every new invoice.",
              options: ["14 days", "30 days", "60 days"],
            },
            {
              id: "remind",
              label: "Remind late payers",
              help: "One email a week, until the invoice is paid.",
            },
          ],
        },
      ]}
    />
  );
}
