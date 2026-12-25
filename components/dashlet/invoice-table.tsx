"use client";

import * as React from "react";
import { PikaIcon } from "@pikaicons/react";
import { DownloadBarDownIcon } from "@pikaicons/core-free";
import { money, sum } from "@/lib/dashlet";
import { Badge } from "@/components/dashlet/badge";
import { Button, buttonStyles } from "@/components/dashlet/button";
import { Panel, type PanelProps } from "@/components/dashlet/panel";
import { Segmented } from "@/components/dashlet/segmented";

export interface Invoice {
  /** The number printed on it. */
  id: string;
  /** What it covers: "December 2026". */
  period: string;
  amount: number;
  state: "paid" | "open" | "late";
  /** When it was paid or is due: "Due 14 January", "9 days late". */
  note: string;
  /** Where the file is. */
  href: string;
  /** Name of the saved file. */
  file?: string;
}

export interface InvoiceTableProps extends Omit<PanelProps, "title" | "children" | "action"> {
  label?: string;
  invoices: Invoice[];
  format?: (v: number) => string;
  /** Adds a Pay button to every invoice that is not paid. */
  onPay?: (invoice: Invoice) => void;
}

const states = {
  paid: { tone: "good", word: "Paid" },
  open: { tone: "neutral", word: "Open" },
  late: { tone: "critical", word: "Late" },
} as const;

const views = {
  all: { label: "All", empty: "No invoices yet.", total: "Total" },
  due: { label: "To pay", empty: "Nothing to pay.", total: "To pay" },
  paid: { label: "Paid", empty: "Nothing paid yet.", total: "Paid" },
};

/** Invoices with what is paid, what is due and the file for each one. */
export function InvoiceTable({
  label = "Invoices",
  invoices,
  format = v => money(v, 2),
  onPay,
  ...props
}: InvoiceTableProps) {
  const [view, setView] = React.useState<keyof typeof views>("all");
  const shown = invoices.filter(i => view === "all" || (view === "paid") === (i.state === "paid"));
  return (
    <Panel
      flush
      title={label}
      action={
        <Segmented
          label="Which invoices"
          options={(["all", "due", "paid"] as const).map(v => ({
            value: v,
            label: views[v].label,
          }))}
          value={view}
          onChange={setView}
        />
      }
      {...props}
    >
      <div className="@container mt-2 text-[13px]">
        <table className="w-full text-left">
          <caption className="sr-only">{label}</caption>
          <thead>
            <tr className="bg-tray text-muted-foreground h-9 border-y text-xs *:font-medium">
              <th scope="col" className="pl-4">
                Number
              </th>
              <th scope="col" className="hidden px-3 @lg:table-cell">
                Period
              </th>
              <th scope="col" className="hidden px-3 @sm:table-cell">
                State
              </th>
              <th scope="col" className="px-3 text-right">
                Amount
              </th>
              <th className="w-px pr-2.5">
                <span className="sr-only">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {shown.map(i => {
              const state = <Badge tone={states[i.state].tone}>{states[i.state].word}</Badge>;
              return (
                <tr key={i.id} className="hover:bg-muted/60 h-13 border-b transition-colors">
                  <th scope="row" className="pl-4 font-normal @max-sm:py-2.5">
                    <span className="font-figure block font-medium whitespace-nowrap">{i.id}</span>
                    <span className="text-muted-foreground mt-0.5 block text-xs @lg:hidden">
                      {i.period}
                    </span>
                    <span className="mt-1 block @sm:hidden">{state}</span>
                  </th>
                  <td className="hidden px-3 whitespace-nowrap @lg:table-cell">{i.period}</td>
                  <td className="hidden px-3 whitespace-nowrap @sm:table-cell">
                    {state}
                    <span className="text-muted-foreground ml-2 text-xs">{i.note}</span>
                  </td>
                  <td className="font-figure px-3 text-right">{format(i.amount)}</td>
                  <td className="pr-2.5">
                    <span className="flex justify-end gap-1.5">
                      {onPay && i.state !== "paid" && (
                        <Button size="sm" variant="secondary" onClick={() => onPay(i)}>
                          Pay
                        </Button>
                      )}
                      <a
                        href={i.href}
                        download={i.file ?? true}
                        aria-label={`Download ${i.id}`}
                        title={`Download ${i.id}`}
                        className={buttonStyles({ variant: "ghost", size: "icon-sm" })}
                      >
                        <PikaIcon icon={DownloadBarDownIcon} />
                      </a>
                    </span>
                  </td>
                </tr>
              );
            })}
            {!shown.length && (
              <tr className="border-b">
                <td colSpan={5} className="text-muted-foreground py-10 text-center">
                  {views[view].empty}
                </td>
              </tr>
            )}
          </tbody>
          <tfoot>
            <tr className="h-12 font-medium" aria-live="polite">
              <th scope="row" className="pl-4 font-medium">
                {views[view].total}
              </th>
              <td className="hidden @lg:table-cell" />
              <td className="hidden @sm:table-cell" />
              <td className="font-figure px-3 text-right">
                {format(sum(shown.map(i => i.amount)))}
              </td>
              <td />
            </tr>
          </tfoot>
        </table>
      </div>
    </Panel>
  );
}
