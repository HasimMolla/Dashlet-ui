"use client";

import * as React from "react";
import { PikaIcon } from "@pikaicons/react";
import { BurgerMenuThreeIcon, GraphBarLineIcon } from "@pikaicons/core-free";

const TableView = React.createContext<{
  on: boolean;
  register: () => () => void;
} | null>(null);

/** Charts call this to learn whether their panel is showing them as a table. */
export function useTableView() {
  const ctx = React.useContext(TableView);
  const register = ctx?.register;
  React.useEffect(() => register?.(), [register]);
  return ctx?.on ?? false;
}

export type CardLook =
  | "line"
  | "tray"
  | "tint"
  | "bare"
  | "dashed"
  | "dotted"
  | "corner"
  | "ticket"
  | "folder"
  | "paper"
  | "cell"
  | "solid";

export interface PanelProps extends Omit<React.ComponentProps<"section">, "title"> {
  title?: React.ReactNode;
  /** Quiet context after the title: a unit, a period, a count. */
  hint?: React.ReactNode;
  /** Controls at the right of the title. */
  action?: React.ReactNode;
  /** A line under the content. */
  footer?: React.ReactNode;
  /** Card style for this one panel. To set it for a whole screen, put data-cards on a wrapper. */
  look?: CardLook;
  /** No padding around the content, for tables, maps and full-bleed charts. */
  flush?: boolean;
  /** Classes for the box around the content. */
  bodyClassName?: string;
}

/**
 * The base of every card. It comes in twelve card styles, so two dashboards never
 * have to look the same. Any chart inside gets a button that shows its numbers.
 */
export function Panel({
  title,
  hint,
  action,
  footer,
  look,
  flush,
  bodyClassName,
  children,
  ...props
}: PanelProps) {
  const [on, setOn] = React.useState(false);
  const [charts, setCharts] = React.useState(0);
  const register = React.useCallback(() => {
    setCharts(n => n + 1);
    return () => setCharts(n => n - 1);
  }, []);
  const view = React.useMemo(() => ({ on, register }), [on, register]);

  return (
    <section data-panel data-look={look} {...props}>
      {(title || action || charts > 0) && (
        <header data-panel-head>
          <div data-panel-title>
            {title && <h3 className="truncate text-[13px] font-medium">{title}</h3>}
            {hint && (
              <span className="text-muted-foreground shrink-[99] truncate text-xs">{hint}</span>
            )}
          </div>
          <div className="ml-auto flex shrink-0 items-center gap-1">
            {action}
            {charts > 0 && (
              <button
                type="button"
                aria-pressed={on}
                onClick={() => setOn(!on)}
                title={on ? "Show as chart" : "Show as table"}
                className="text-muted-foreground hover:bg-accent hover:text-foreground grid size-7 place-items-center rounded-sm transition-colors"
              >
                <PikaIcon icon={on ? GraphBarLineIcon : BurgerMenuThreeIcon} size={14} />
                <span className="sr-only">Show as table</span>
              </button>
            )}
          </div>
        </header>
      )}
      <TableView value={view}>
        <div data-panel-body data-flush={flush || undefined} className={bodyClassName}>
          {children}
        </div>
      </TableView>
      {footer && <footer data-panel-foot>{footer}</footer>}
    </section>
  );
}
