import { cn } from "@/lib/utils";
import { DotText } from "@/components/dashlet/readout";

export interface DepartureBoardProps extends React.ComponentProps<"div"> {
  /** Names the board for screen readers. */
  label: string;
  /** Column headings and their width in characters. */
  columns: { label: string; chars: number }[];
  /** Text per column. Anything longer than the column is cut. */
  rows: string[][];
}

/** A station board for trips, gates, orders or queues. Best on a wall screen. */
export function DepartureBoard({ label, columns, rows, className, ...props }: DepartureBoardProps) {
  const cols = columns.map(c => `${c.chars * 6 - 1}fr`).join(" ");
  return (
    <div
      role="table"
      aria-label={label}
      className={cn(
        "bg-tray text-foreground overflow-x-auto rounded-md p-3.5",
        className,
      )}
      {...props}
    >
      <div role="rowgroup" className="min-w-md">
        <div
          role="row"
          className="grid gap-3 pb-2.5 text-xs opacity-75"
          style={{ gridTemplateColumns: cols }}
        >
          {columns.map(c => (
            <span key={c.label} role="columnheader">
              {c.label}
            </span>
          ))}
        </div>
        {rows.map((row, i) => (
          <div
            key={i}
            role="row"
            className="border-border grid gap-3 border-t py-2"
            style={{ gridTemplateColumns: cols }}
          >
            {row.map((t, j) => (
              <span key={j} role="cell">
                <span className="sr-only">{t}</span>
                <DotText
                  even
                  text={t.slice(0, columns[j].chars).padEnd(columns[j].chars)}
                  className="w-full"
                />
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
