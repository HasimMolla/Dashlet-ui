"use client";

import * as React from "react";
import { PikaIcon } from "@pikaicons/react";
import { ArrowDownIcon, ArrowUpIcon, ChevronDownIcon, ChevronLeftIcon, ChevronRightIcon, DownloadDownIcon, SearchBigIcon } from "@pikaicons/core-free";
import { cn } from "@/lib/utils";
import { Button } from "@/components/dashlet/button";
import { Checkbox } from "@/components/dashlet/checkbox";
import { EmptyState } from "@/components/dashlet/empty-state";
import { FilterBar } from "@/components/dashlet/filter-bar";
import { Input } from "@/components/dashlet/input";

export interface Column<T> {
  key: keyof T & string;
  label: string;
  /** Numbers read best on the right, so their digits line up. */
  align?: "right";
  /** Turns the value into text for the cell, search and export. */
  format?: (value: never, row: T) => string;
  /** Draws the cell. Search and export still use `format`. */
  cell?: (row: T) => React.ReactNode;
  /** Offer a filter with this column's values. */
  filter?: boolean;
  /** Leave the column out when the table is narrower than this. */
  hideBelow?: "sm" | "md" | "lg";
}

export interface DataTableProps<T extends { id: string }> {
  /** Names the table for screen readers. */
  label: string;
  columns: Column<T>[];
  rows: T[];
  /** Placeholder for the search field. Leave out to hide it. */
  search?: string;
  pageSize?: number;
  sort?: { key: keyof T & string; down?: boolean };
  /** Adds checkboxes, and shows these actions while rows are picked. */
  bulk?: (picked: T[], clear: () => void) => React.ReactNode;
  onRowClick?: (row: T) => void;
  /** Adds a CSV button. The file gets this name. */
  exportName?: string;
  className?: string;
}

const hide = {
  sm: "hidden @md:table-cell",
  md: "hidden @2xl:table-cell",
  lg: "hidden @4xl:table-cell",
};

const text = <T,>(c: Column<T>, row: T) =>
  c.format ? c.format(row[c.key] as never, row) : String(row[c.key] ?? "");

/** CSV with quotes escaped. Text that a spreadsheet would run as a formula is defused. */
export function toCsv<T>(columns: Column<T>[], rows: T[]) {
  const cell = (v: unknown) => {
    const s = String(v ?? "");
    const safe = typeof v === "string" && /^[=+\-@\t\r]/.test(s) ? `'${s}` : s;
    return /[",\n\r]/.test(safe) ? `"${safe.replaceAll('"', '""')}"` : safe;
  };
  return [columns.map(c => cell(c.label)), ...rows.map(r => columns.map(c => cell(r[c.key])))]
    .map(l => l.join(","))
    .join("\r\n");
}

/**
 * Search, sort, filter, pick, page and export, for rows that are already in the browser.
 * For very large sets, page on the server and pass one page at a time.
 */
export function DataTable<T extends { id: string }>({
  label,
  columns,
  rows,
  search,
  pageSize = 10,
  sort: first,
  bulk,
  onRowClick,
  exportName,
  className,
}: DataTableProps<T>) {
  const [query, setQuery] = React.useState("");
  const [sort, setSort] = React.useState(first);
  const [picks, setPicks] = React.useState<Record<string, string[]>>({});
  const [page, setPage] = React.useState(0);
  const [ids, setIds] = React.useState<ReadonlySet<string>>(new Set());

  const filters = columns
    .filter(c => c.filter)
    .map(c => ({
      key: c.key as string,
      label: c.label,
      options: [...new Set(rows.map(r => text(c, r)))].sort(),
    }));

  const shown = React.useMemo(() => {
    const words = query.toLowerCase().split(/\s+/).filter(Boolean);
    const out = rows.filter(r => {
      const hay = columns
        .map(c => text(c, r))
        .join(" ")
        .toLowerCase();
      return (
        words.every(w => hay.includes(w)) &&
        columns.every(c => !picks[c.key]?.length || picks[c.key].includes(text(c, r)))
      );
    });
    if (!sort) return out;
    const dir = sort.down ? -1 : 1;
    return out.sort((a, b) => {
      const x = a[sort.key];
      const y = b[sort.key];
      if (x == null || y == null) return x == null ? (y == null ? 0 : 1) : -1;
      return (
        dir *
        (typeof x === "number" && typeof y === "number"
          ? x - y
          : String(x).localeCompare(String(y), "en", { numeric: true }))
      );
    });
  }, [rows, columns, query, picks, sort]);

  const pages = Math.max(1, Math.ceil(shown.length / pageSize));
  const at = Math.min(page, pages - 1);
  const view = shown.slice(at * pageSize, (at + 1) * pageSize);
  const picked = rows.filter(r => ids.has(r.id));
  const all = view.length > 0 && view.every(r => ids.has(r.id));
  const clear = () => setIds(new Set());
  const pick = (list: T[], on: boolean) => {
    const next = new Set(ids);
    list.forEach(r => (on ? next.add(r.id) : next.delete(r.id)));
    setIds(next);
  };
  const order = (key: keyof T & string) => {
    setSort(sort?.key !== key ? { key } : sort.down ? undefined : { key, down: true });
    setPage(0);
  };
  const save = () => {
    const url = URL.createObjectURL(
      new Blob(["\uFEFF", toCsv(columns, picked.length ? picked : shown)], { type: "text/csv" }),
    );
    Object.assign(document.createElement("a"), {
      href: url,
      download: `${exportName}.csv`,
    }).click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className={cn("@container text-[13px]", className)}>
      {(search || filters.length > 0 || exportName || picked.length > 0) && (
        <div className="flex min-h-12 flex-wrap items-center gap-1.5 border-b px-2.5 py-2">
          {picked.length > 0 && bulk ? (
            <>
              <span className="px-1 font-medium">{picked.length} picked</span>
              {bulk(picked, clear)}
              <Button variant="ghost" size="sm" onClick={clear}>
                Clear
              </Button>
            </>
          ) : (
            <>
              {search && (
                <Input
                  type="search"
                  aria-label={search}
                  placeholder={search}
                  before={<PikaIcon icon={SearchBigIcon} />}
                  value={query}
                  onChange={e => {
                    setQuery(e.target.value);
                    setPage(0);
                  }}
                  className="w-full @md:w-56 [&_input]:h-7 [&_input]:text-xs"
                />
              )}
              <FilterBar
                filters={filters}
                value={picks}
                onChange={v => {
                  setPicks(v);
                  setPage(0);
                }}
              />
            </>
          )}
          {exportName && (
            <Button variant="ghost" size="sm" onClick={save} className="ml-auto">
              <PikaIcon icon={DownloadDownIcon} /> CSV
            </Button>
          )}
        </div>
      )}
      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <caption className="sr-only">{label}</caption>
          <thead>
            <tr className="text-muted-foreground border-b text-xs">
              {bulk && (
                <th className="w-9 pl-3.5">
                  <Checkbox
                    aria-label="Pick every row on this page"
                    checked={all}
                    indeterminate={!all && view.some(r => ids.has(r.id))}
                    onChange={() => pick(view, !all)}
                    className="align-middle"
                  />
                </th>
              )}
              {columns.map(c => {
                const on = sort?.key === c.key;
                const icon = on && !sort.down ? ArrowUpIcon : ArrowDownIcon;
                return (
                  <th
                    key={c.key}
                    scope="col"
                    aria-sort={on ? (sort.down ? "descending" : "ascending") : undefined}
                    className={cn(
                      "p-0 font-medium first:pl-1.5 last:pr-1.5",
                      c.align === "right" && "text-right",
                      c.hideBelow && hide[c.hideBelow],
                    )}
                  >
                    <button
                      type="button"
                      onClick={() => order(c.key)}
                      className={cn(
                        "group hover:text-foreground inline-flex h-9 items-center gap-1 rounded-sm px-2 whitespace-nowrap",
                        on && "text-foreground",
                        c.align === "right" && "flex-row-reverse",
                      )}
                    >
                      {c.label}
                      <PikaIcon
                        icon={icon}
                        className={cn(
                          "size-3",
                          !on && "opacity-0 group-hover:opacity-60 group-focus-visible:opacity-60",
                        )}
                        aria-hidden
                      />
                    </button>
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {view.map(row => (
              <tr
                key={row.id}
                onClick={
                  onRowClick &&
                  (e => !(e.target as Element).closest("a,button,input,label") && onRowClick(row))
                }
                className={cn(
                  "hover:bg-muted/60 border-b transition-colors last:border-0",
                  onRowClick && "cursor-pointer",
                  ids.has(row.id) && "bg-primary/8",
                )}
              >
                {bulk && (
                  <td className="w-9 pl-3.5">
                    <Checkbox
                      aria-label={`Pick ${text(columns[0], row)}`}
                      checked={ids.has(row.id)}
                      onChange={e => pick([row], e.target.checked)}
                      className="align-middle"
                    />
                  </td>
                )}
                {columns.map((c, i) => {
                  const body = c.cell ? c.cell(row) : text(c, row);
                  return (
                    <td
                      key={c.key}
                      className={cn(
                        "h-10 px-2 whitespace-nowrap first:pl-3.5 last:pr-3.5",
                        c.align === "right" && "font-figure text-right text-xs",
                        c.hideBelow && hide[c.hideBelow],
                      )}
                    >
                      {i === 0 && onRowClick ? (
                        <button
                          type="button"
                          onClick={() => onRowClick(row)}
                          className="text-left font-medium hover:underline"
                        >
                          {body}
                        </button>
                      ) : (
                        body
                      )}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {!shown.length && (
        <EmptyState
          mood={rows.length ? "lost" : "sleep"}
          title={rows.length ? "No rows match" : "Nothing here yet"}
          action={
            rows.length > 0 && (
              <Button
                size="sm"
                variant="secondary"
                onClick={() => {
                  setQuery("");
                  setPicks({});
                }}
              >
                Clear search and filters
              </Button>
            )
          }
        >
          {rows.length
            ? "Try a shorter search, or remove a filter."
            : "Rows will show up here as they arrive."}
        </EmptyState>
      )}
      {shown.length > pageSize && (
        <div
          className="text-muted-foreground flex items-center gap-1 border-t px-3.5 py-1.5 text-xs"
          aria-live="polite"
        >
          <span className="font-figure mr-auto">
            {at * pageSize + 1}–{Math.min(shown.length, (at + 1) * pageSize)} of {shown.length}
          </span>
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label="Previous page"
            disabled={!at}
            onClick={() => setPage(at - 1)}
          >
            <PikaIcon icon={ChevronLeftIcon} />
          </Button>
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label="Next page"
            disabled={at === pages - 1}
            onClick={() => setPage(at + 1)}
          >
            <PikaIcon icon={ChevronRightIcon} />
          </Button>
        </div>
      )}
    </div>
  );
}
