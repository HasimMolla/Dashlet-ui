"use client";

import * as React from "react";
import { PikaIcon } from "@pikaicons/react";
import { SearchBigIcon } from "@pikaicons/core-free";
import { kinds } from "@/config/playground";
import {
  gridClass,
  groupsOf,
  headingClass,
  revive,
  spans,
  type Doc,
  type Tile,
} from "@/lib/playground";
import { cn } from "@/lib/utils";
import { Button } from "@/components/dashlet/button";
import { Account, DashboardShell, type DashboardProps } from "@/components/dashlet/dashboard-shell";
import { Input } from "@/components/dashlet/input";
import { PageBar } from "@/components/dashlet/page-bar";
import { Panel } from "@/components/dashlet/panel";
import { ActivityFeed } from "@/components/dashlet/activity-feed";
import { Agenda } from "@/components/dashlet/agenda";
import { Alert } from "@/components/dashlet/alert";
import { AreaChart } from "@/components/dashlet/area-chart";
import { BankCard } from "@/components/dashlet/bank-card";
import { BarChart } from "@/components/dashlet/bar-chart";
import { BarList } from "@/components/dashlet/bar-list";
import { BlockChart } from "@/components/dashlet/block-chart";
import { Board } from "@/components/dashlet/board";
import { BreakdownCard } from "@/components/dashlet/breakdown-card";
import { BulletChart } from "@/components/dashlet/bullet-chart";
import { CalendarHeatmap } from "@/components/dashlet/calendar-heatmap";
import { CandlestickChart } from "@/components/dashlet/candlestick-chart";
import { Checklist } from "@/components/dashlet/checklist";
import { CohortTable } from "@/components/dashlet/cohort-table";
import { CompareCard } from "@/components/dashlet/compare-card";
import { DataTable } from "@/components/dashlet/data-table";
import { DayDial } from "@/components/dashlet/day-dial";
import { DepartureBoard } from "@/components/dashlet/departure-board";
import { DonutChart } from "@/components/dashlet/donut-chart";
import { DotChart } from "@/components/dashlet/dot-chart";
import { DotMap } from "@/components/dashlet/dot-map";
import { FunnelChart } from "@/components/dashlet/funnel-chart";
import { Gauge } from "@/components/dashlet/gauge";
import { GoalCard } from "@/components/dashlet/goal-card";
import { Heatmap } from "@/components/dashlet/heatmap";
import { IncidentCard } from "@/components/dashlet/incident-card";
import { InsightCard } from "@/components/dashlet/insight-card";
import { Leaderboard } from "@/components/dashlet/leaderboard";
import { Ledger } from "@/components/dashlet/ledger";
import { LineChart } from "@/components/dashlet/line-chart";
import { LiveChart } from "@/components/dashlet/live-chart";
import { LogTable } from "@/components/dashlet/log-table";
import { OrderBook } from "@/components/dashlet/order-book";
import { OrgChart } from "@/components/dashlet/org-chart";
import { PersonCard } from "@/components/dashlet/person-card";
import { PixelChart } from "@/components/dashlet/pixel-chart";
import { QuotaCard } from "@/components/dashlet/quota-card";
import { RadarChart } from "@/components/dashlet/radar-chart";
import { RankChart } from "@/components/dashlet/rank-chart";
import { Readout } from "@/components/dashlet/readout";
import { ReceiptCard } from "@/components/dashlet/receipt-card";
import { RouteCard } from "@/components/dashlet/route-card";
import { SankeyChart } from "@/components/dashlet/sankey-chart";
import { ScatterChart } from "@/components/dashlet/scatter-chart";
import { SegmentBar } from "@/components/dashlet/segment-bar";
import { SlotGrid } from "@/components/dashlet/slot-grid";
import { StatCard } from "@/components/dashlet/stat-card";
import { StatementTable } from "@/components/dashlet/statement-table";
import { Steps } from "@/components/dashlet/steps";
import { Tank } from "@/components/dashlet/tank";
import { Thread } from "@/components/dashlet/thread";
import { TickMeter } from "@/components/dashlet/tick-meter";
import { TickerTape } from "@/components/dashlet/ticker-tape";
import { TimelineChart } from "@/components/dashlet/timeline-chart";
import { Treemap } from "@/components/dashlet/treemap";
import { UptimeStrip } from "@/components/dashlet/uptime-strip";
import { VitalsCard } from "@/components/dashlet/vitals-card";
import { WaterfallChart } from "@/components/dashlet/waterfall-chart";
import { AgentRun } from "@/components/dashlet/agent-run";
import { AnswerCard } from "@/components/dashlet/answer-card";
import { EvalTable } from "@/components/dashlet/eval-table";
import { InvoiceTable } from "@/components/dashlet/invoice-table";
import { Progress } from "@/components/dashlet/progress";
import { QuoteCard } from "@/components/dashlet/quote-card";
import { TraceChart } from "@/components/dashlet/trace-chart";
import { icons } from "@/components/site/playground/icons";

const parts = {
  "activity-feed": ActivityFeed,
  agenda: Agenda,
  alert: Alert,
  "area-chart": AreaChart,
  "bank-card": BankCard,
  "bar-chart": BarChart,
  "bar-list": BarList,
  "block-chart": BlockChart,
  board: Board,
  "breakdown-card": BreakdownCard,
  "bullet-chart": BulletChart,
  "calendar-heatmap": CalendarHeatmap,
  "candlestick-chart": CandlestickChart,
  checklist: Checklist,
  "cohort-table": CohortTable,
  "compare-card": CompareCard,
  "data-table": DataTable,
  "day-dial": DayDial,
  "departure-board": DepartureBoard,
  "donut-chart": DonutChart,
  "dot-chart": DotChart,
  "dot-map": DotMap,
  "funnel-chart": FunnelChart,
  gauge: Gauge,
  "goal-card": GoalCard,
  heatmap: Heatmap,
  "incident-card": IncidentCard,
  "insight-card": InsightCard,
  leaderboard: Leaderboard,
  ledger: Ledger,
  "line-chart": LineChart,
  "live-chart": LiveChart,
  "log-table": LogTable,
  "order-book": OrderBook,
  "org-chart": OrgChart,
  "person-card": PersonCard,
  "pixel-chart": PixelChart,
  "quota-card": QuotaCard,
  "radar-chart": RadarChart,
  "rank-chart": RankChart,
  readout: Readout,
  "receipt-card": ReceiptCard,
  "route-card": RouteCard,
  "sankey-chart": SankeyChart,
  "scatter-chart": ScatterChart,
  "segment-bar": SegmentBar,
  "slot-grid": SlotGrid,
  "stat-card": StatCard,
  "statement-table": StatementTable,
  steps: Steps,
  tank: Tank,
  thread: Thread,
  "tick-meter": TickMeter,
  "ticker-tape": TickerTape,
  "timeline-chart": TimelineChart,
  treemap: Treemap,
  "uptime-strip": UptimeStrip,
  "vitals-card": VitalsCard,
  "waterfall-chart": WaterfallChart,
  "agent-run": AgentRun,
  "answer-card": AnswerCard,
  "eval-table": EvalTable,
  "invoice-table": InvoiceTable,
  progress: Progress,
  "quote-card": QuoteCard,
  "trace-chart": TraceChart,
} as unknown as Record<string, React.ComponentType<Record<string, unknown>>>;

export const icon = (name: string, className?: string) => {
  const picked = icons[name as keyof typeof icons];
  return picked && <PikaIcon icon={picked} className={className} />;
};

/** Shown in place of a part that cannot draw the values it was given. */
class Guard extends React.Component<{ children: React.ReactNode }, { broken: boolean }> {
  state = { broken: false };
  static getDerivedStateFromError = () => ({ broken: true });
  render() {
    return this.state.broken ? (
      <div className="text-muted-foreground border-input rounded-lg border border-dashed p-4 text-[13px]">
        These values cannot be drawn. Change them, or undo the last step.
      </div>
    ) : (
      this.props.children
    );
  }
}

/** One tile, drawn with the real component. */
export const Piece = React.memo(function Piece({
  tile,
  className,
}: {
  tile: Tile;
  className?: string;
}) {
  const kind = kinds[tile.kind];
  const { children, ...props } = React.useMemo(() => {
    // Empty lists are left out, the same as in the code.
    const filled = Object.entries(tile.props).filter(([, v]) => !Array.isArray(v) || v.length);
    return revive(Object.fromEntries(filled), icon) as Record<string, unknown>;
  }, [tile.props]);
  const text = children as React.ReactNode;
  if (tile.kind === "heading") return <h3 className={cn(headingClass, className)}>{text}</h3>;
  const Part = parts[kind.part];
  // These keep what people change in them, so new values need a fresh start.
  const own = kind.part === "board" || kind.part === "checklist";
  const guard = own ? JSON.stringify(tile.props) : undefined;
  if (!kind.panel)
    return (
      <Guard key={guard}>
        <Part {...props} {...(tile.look && { look: tile.look })} className={className}>
          {text}
        </Part>
      </Guard>
    );
  return (
    <Panel
      title={tile.panel?.title}
      hint={tile.panel?.hint}
      look={tile.look}
      flush={kind.panel.flush}
      className={className}
    >
      <Guard key={guard}>
        <Part {...props}>{text}</Part>
      </Guard>
    </Panel>
  );
});

/** A document drawn as the dashboard it describes. `wrap` puts something around each tile, children go behind them. */
export function Screen({
  doc,
  grid,
  wrap,
  children,
  ...props
}: {
  doc: Doc;
  grid?: React.Ref<HTMLDivElement>;
  wrap?: (tile: Tile, className: string, piece: React.ReactNode) => React.ReactNode;
} & DashboardProps) {
  return (
    <DashboardShell
      data-color={doc.color}
      data-corner={doc.corner}
      data-font={doc.font}
      data-cards={doc.cards}
      theme={doc.dark ? "dark" : "light"}
      layout={doc.layout}
      side={doc.side}
      navLook={doc.navLook}
      mark={doc.mark}
      spacing={doc.spacing}
      brand={
        <>
          {icon(doc.icon, "text-primary-text")}
          <span>{doc.name}</span>
        </>
      }
      tools={
        doc.search && (
          <Input
            type="search"
            aria-label="Search"
            placeholder="Search"
            before={<PikaIcon icon={SearchBigIcon} />}
          />
        )
      }
      nav={groupsOf(doc.pages).map(g => ({
        ...g,
        items: g.items.map(p => ({ ...p, icon: icon(p.icon), active: p === doc.pages[0] })),
      }))}
      account={doc.user && <Account name={doc.user} detail={doc.role} />}
      bar={
        doc.bar !== "none" && (
          <PageBar
            className="w-full"
            path={[{ label: doc.name, href: "#" }, { label: doc.pages[0]?.label || doc.title }]}
            {...(doc.bar === "full" && { onSearch: () => {}, notices: [] })}
          />
        )
      }
      title={doc.title}
      description={doc.about}
      actions={doc.action && <Button>{doc.action}</Button>}
      tabs={doc.tabs.length ? doc.tabs.map((label, i) => ({ label, active: !i })) : undefined}
      status={doc.status}
      {...props}
    >
      <div ref={grid} data-grid className={cn(gridClass, "relative")}>
        {children}
        {doc.tiles.map(t =>
          wrap ? (
            <React.Fragment key={t.id}>{wrap(t, spans[t.w], <Piece tile={t} />)}</React.Fragment>
          ) : (
            <Piece key={t.id} tile={t} className={spans[t.w]} />
          ),
        )}
      </div>
    </DashboardShell>
  );
}
