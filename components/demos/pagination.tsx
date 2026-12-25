"use client";

import * as React from "react";
import { Badge } from "@/components/dashlet/badge";
import { Pagination } from "@/components/dashlet/pagination";
import { Panel } from "@/components/dashlet/panel";
import { COMPANIES, noise } from "@/lib/demo";
import { money } from "@/lib/dashlet";

const next = noise(41);
const invoices = Array.from({ length: 312 }, (_, i) => ({
  id: `INV-${2318 - i}`,
  customer: COMPANIES[Math.floor(next() * COMPANIES.length)],
  amount: Math.round(next() * 9200 + 180),
  state: i < 9 ? "Sent" : next() < 0.06 ? "Late" : "Paid",
}));
const tone = { Paid: "good", Sent: "neutral", Late: "critical" } as const;

export default function Demo() {
  const [page, setPage] = React.useState(5);
  const [rows, setRows] = React.useState(5);
  return (
    <Panel className="w-full max-w-xl" title="Invoices" hint="2026" flush>
      <table className="w-full text-left text-[13px]">
        <caption className="sr-only">Invoices sent in 2026</caption>
        <thead>
          <tr className="text-muted-foreground border-b text-xs">
            <th scope="col" className="h-9 pl-4 font-medium">
              Number
            </th>
            <th scope="col" className="font-medium">
              Customer
            </th>
            <th scope="col" className="font-medium">
              State
            </th>
            <th scope="col" className="pr-4 text-right font-medium">
              Amount
            </th>
          </tr>
        </thead>
        <tbody>
          {invoices.slice((page - 1) * rows, page * rows).map(i => (
            <tr key={i.id} className="border-b">
              <td className="font-figure h-10 pl-4">{i.id}</td>
              <td className="max-w-0 truncate pr-3">{i.customer}</td>
              <td>
                <Badge tone={tone[i.state as keyof typeof tone]}>{i.state}</Badge>
              </td>
              <td className="font-figure pr-4 text-right">{money(i.amount)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <Pagination
        className="px-4 py-2.5"
        page={page}
        pageSize={rows}
        pageSizes={[5, 10, 20]}
        total={invoices.length}
        onPageChange={setPage}
        onPageSizeChange={n => {
          setRows(n);
          setPage(1);
        }}
      />
    </Panel>
  );
}
