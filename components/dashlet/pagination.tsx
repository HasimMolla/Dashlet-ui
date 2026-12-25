"use client";

import { PikaIcon } from "@pikaicons/react";
import { ChevronLeftIcon, ChevronRightIcon } from "@pikaicons/core-free";
import { cn } from "@/lib/utils";
import { number } from "@/lib/dashlet";
import { Button } from "@/components/dashlet/button";
import { Select } from "@/components/dashlet/select";

export interface PaginationProps extends Omit<React.ComponentProps<"nav">, "children"> {
  /** The page on screen. The first one is 1. */
  page: number;
  /** Rows on one page. */
  pageSize: number;
  /** Rows on all pages together. */
  total: number;
  onPageChange: (page: number) => void;
  /** Adds a choice of rows per page. Go back to page 1 when it is called. */
  onPageSizeChange?: (rows: number) => void;
  /** The numbers of rows to offer. */
  pageSizes?: readonly number[];
}

/** Always seven places once there are more than seven pages, so the buttons stay where they are. */
function pagesToShow(page: number, pages: number): (number | "gap")[] {
  const run = (from: number, to: number) =>
    Array.from({ length: to - from + 1 }, (_, i) => from + i);
  if (pages <= 7) return run(1, pages);
  if (page <= 4) return [...run(1, 5), "gap", pages];
  if (page >= pages - 3) return [1, "gap", ...run(pages - 4, pages)];
  return [1, "gap", ...run(page - 1, page + 1), "gap", pages];
}

/** Moves through a long list page by page. It says which rows are on screen, and how many there are. */
export function Pagination({
  page,
  pageSize,
  total,
  onPageChange,
  onPageSizeChange,
  pageSizes = [10, 20, 50, 100],
  className,
  ...props
}: PaginationProps) {
  const pages = Math.max(1, Math.ceil(total / pageSize));
  const first = total ? (page - 1) * pageSize + 1 : 0;
  const turn = (by: -1 | 1) => (
    <Button
      variant="secondary"
      size="sm"
      disabled={by < 0 ? page <= 1 : page >= pages}
      onClick={() => onPageChange(page + by)}
      className="@max-2xl:size-7 @max-2xl:px-0"
    >
      {by < 0 && <PikaIcon icon={ChevronLeftIcon} aria-hidden />}
      <span className="@max-2xl:sr-only">{by < 0 ? "Previous" : "Next"}</span>
      {by > 0 && <PikaIcon icon={ChevronRightIcon} aria-hidden />}
    </Button>
  );
  return (
    <nav aria-label="Pages" className={cn("@container min-w-0 text-xs", className)} {...props}>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
        <p className="text-muted-foreground font-figure" aria-live="polite">
          {number(first)} to {number(Math.min(total, page * pageSize))} of {number(total)}
        </p>
        {onPageSizeChange && (
          <Select
            inline
            size="sm"
            label="Rows per page"
            value={pageSize}
            options={pageSizes.map(n => ({ value: String(n), label: `${n} per page` }))}
            onChange={e => onPageSizeChange(Number(e.target.value))}
          />
        )}
        <div className="ml-auto flex items-center gap-1">
          {turn(-1)}
          <span className="font-figure px-1.5 @lg:hidden">
            {number(page)} / {number(pages)}
          </span>
          <ol className="mx-1 hidden items-center gap-0.5 @lg:flex">
            {pagesToShow(page, pages).map((p, i) => (
              <li key={i}>
                {p === "gap" ? (
                  <span
                    className="text-muted-foreground grid size-7 place-items-center"
                    aria-hidden
                  >
                    …
                  </span>
                ) : (
                  <button
                    type="button"
                    aria-label={`Page ${p}`}
                    aria-current={p === page ? "page" : undefined}
                    onClick={() => onPageChange(p)}
                    className="text-muted-foreground font-figure hover:bg-accent hover:text-foreground aria-[current]:bg-foreground/7 aria-[current]:text-foreground grid h-7 min-w-7 place-items-center rounded-sm px-1 font-medium transition-colors"
                  >
                    {number(p)}
                  </button>
                )}
              </li>
            ))}
          </ol>
          {turn(1)}
        </div>
      </div>
    </nav>
  );
}
