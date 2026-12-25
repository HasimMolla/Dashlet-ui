"use client";

import * as React from "react";
import { PikaIcon } from "@pikaicons/react";
import { ChevronRightIcon } from "@pikaicons/core-free";
import { cn } from "@/lib/utils";
import { money, percent } from "@/lib/dashlet";

export interface StatementRow {
  label: string;
  /** One value per column. */
  values: number[];
  /** Budget for the last column. Adds a difference. */
  budget?: number;
  /** Rows that add up to this one. */
  children?: StatementRow[];
  /** A result line, such as gross profit. */
  total?: boolean;
  /** Money out: being over budget is bad. */
  cost?: boolean;
}

export interface StatementTableProps {
  /** Names the table for screen readers. */
  label: string;
  columns: string[];
  rows: StatementRow[];
  format?: (v: number) => string;
  className?: string;
}

/** Profit and loss, or any report with lines inside lines. */
export function StatementTable({
  label,
  columns,
  rows,
  format = money,
  className,
}: StatementTableProps) {
  const [open, setOpen] = React.useState<ReadonlySet<string>>(new Set());
  const budget = rows.some(r => r.budget !== undefined);
  const flip = (key: string) => {
    const next = new Set(open);
    if (!next.delete(key)) next.add(key);
    setOpen(next);
  };
  const lines = (list: StatementRow[], depth: number, path: string): React.ReactNode[] =>
    list.flatMap(r => {
      const key = `${path}/${r.label}`;
      const isOpen = open.has(key);
      const now = r.values[r.values.length - 1];
      const off = r.budget === undefined ? null : ((now - r.budget) / Math.abs(r.budget)) * 100;
      const bad = off !== null && Math.abs(off) >= 0.5 && off > 0 === !!r.cost;
      return [
        <tr
          key={key}
          className={cn(
            "border-b last:border-0",
            r.total ? "bg-muted font-medium" : "hover:bg-muted/60",
          )}
        >
          <th
            scope="row"
            className="h-9 pr-3 text-left font-[inherit] whitespace-nowrap"
            style={{ paddingLeft: 14 + depth * 18 }}
          >
            {r.children ? (
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => flip(key)}
                className="-ml-1 flex items-center gap-1 hover:underline"
              >
                <PikaIcon
                  icon={ChevronRightIcon}
                  className={cn(
                    "text-muted-foreground size-3.5 transition-transform",
                    isOpen && "rotate-90",
                  )}
                  aria-hidden
                />
                {r.label}
              </button>
            ) : (
              <span className={cn(!r.total && "pl-3.5", depth > 0 && "text-muted-foreground")}>
                {r.label}
              </span>
            )}
          </th>
          {r.values.map((v, i) => (
            <td
              key={i}
              className={cn(
                "font-figure px-3 text-right text-xs",
                i < r.values.length - 1 && !r.total && "text-muted-foreground",
              )}
            >
              {format(v)}
            </td>
          ))}
          {budget && (
            <td
              className={cn(
                "font-figure pr-3.5 pl-3 text-right text-xs",
                off === null
                  ? "text-muted-foreground"
                  : bad
                    ? "text-critical-text"
                    : "text-good-text",
              )}
            >
              {off === null ? "–" : `${off > 0 ? "+" : ""}${percent(off, 1)}`}
            </td>
          )}
        </tr>,
        ...(isOpen && r.children ? lines(r.children, depth + 1, key) : []),
      ];
    });
  return (
    <div className={cn("overflow-x-auto text-[13px]", className)}>
      <table className="w-full">
        <caption className="sr-only">{label}</caption>
        <thead>
          <tr className="text-muted-foreground border-b text-xs">
            <td />
            {columns.map(c => (
              <th key={c} scope="col" className="h-9 px-3 text-right font-medium">
                {c}
              </th>
            ))}
            {budget && (
              <th scope="col" className="pr-3.5 pl-3 text-right font-medium whitespace-nowrap">
                Against budget
              </th>
            )}
          </tr>
        </thead>
        <tbody>{lines(rows, 0, "")}</tbody>
      </table>
    </div>
  );
}
