"use client";

import * as React from "react";
import { InvoiceTable, type Invoice } from "@/components/dashlet/invoice-table";

const list: Omit<Invoice, "href">[] = [
  { id: "HF-2026-12", period: "December 2026", amount: 400, state: "open", note: "Due 14 January" },
  { id: "HF-2026-11", period: "November 2026", amount: 424, state: "late", note: "11 days late" },
  { id: "HF-2026-10", period: "October 2026", amount: 400, state: "paid", note: "14 October" },
  { id: "HF-2026-09", period: "September 2026", amount: 400, state: "paid", note: "14 September" },
  { id: "HF-2026-08", period: "August 2026", amount: 352, state: "paid", note: "14 August" },
];

/** A small text file stands in for the PDF. */
const invoices = list.map(i => ({
  ...i,
  file: `${i.id}.txt`,
  href: `data:text/plain,${encodeURIComponent(`Invoice ${i.id}\nHarbor Foods\n${i.period}\n$${i.amount}.00\n`)}`,
}));

export default function Demo() {
  const [paid, setPaid] = React.useState<string[]>([]);
  return (
    <InvoiceTable
      className="w-full max-w-2xl"
      invoices={invoices.map(i =>
        paid.includes(i.id) ? { ...i, state: "paid", note: "Just now" } : i,
      )}
      onPay={i => setPaid([...paid, i.id])}
    />
  );
}
