import Link from "next/link";
import { anchorOf, catalog, components, titleOf, type ComponentName } from "@/config/catalog";
import { aboutOf } from "@/lib/registry";
import { DocPage, DocSection } from "@/components/site/docs/page";
import { DemoTile } from "@/components/site/live";

/** Every part in the order it is shown: columns out of 12 (each row adds up) and height of the picture. */
const wall: Record<ComponentName, [columns: number, height: number]> = {
  panel: [8, 380],
  gauge: [4, 330],
  "tick-meter": [5, 220],
  tank: [3, 200],
  mascot: [4, 290],
  delta: [7, 150],
  lamp: [5, 150],
  sparkline: [5, 150],
  readout: [7, 150],
  "ticker-tape": [8, 150],
  "mascot-run": [4, 170],

  "bank-card": [4, 310],
  "stat-card": [8, 220],
  "metric-rail": [8, 400],
  "receipt-card": [4, 360],
  "compare-card": [5, 250],
  "goal-card": [7, 230],
  "breakdown-card": [6, 340],
  "quota-card": [6, 290],
  "incident-card": [7, 320],
  "person-card": [5, 250],
  "vitals-card": [6, 280],
  "route-card": [6, 240],
  agenda: [5, 390],
  "activity-feed": [7, 310],
  "insight-card": [7, 200],
  checklist: [5, 280],
  leaderboard: [5, 290],
  steps: [7, 180],

  "area-chart": [7, 370],
  "day-dial": [5, 440],
  "bar-chart": [6, 330],
  "line-chart": [6, 330],
  "dot-map": [12, 410],
  "donut-chart": [5, 270],
  "candlestick-chart": [7, 400],
  "live-chart": [7, 270],
  "pixel-chart": [5, 290],
  "radar-chart": [5, 370],
  "sankey-chart": [7, 420],
  heatmap: [7, 330],
  "block-chart": [5, 410],
  "bar-list": [5, 300],
  "timeline-chart": [7, 290],
  "scatter-chart": [6, 370],
  treemap: [6, 340],
  "calendar-heatmap": [7, 290],
  "bullet-chart": [5, 260],
  "segment-bar": [6, 170],
  "uptime-strip": [6, 150],
  "dot-chart": [5, 290],
  "funnel-chart": [7, 330],
  "waterfall-chart": [6, 310],
  "rank-chart": [6, 270],
  iso: [5, 390],
  chart: [7, 350],

  "data-table": [8, 450],
  "order-book": [4, 440],
  ledger: [5, 370],
  "log-table": [7, 380],
  "departure-board": [12, 260],
  "cohort-table": [6, 290],
  "slot-grid": [6, 300],
  "month-calendar": [12, 560],
  board: [7, 300],
  thread: [5, 350],
  "org-chart": [6, 270],
  "statement-table": [6, 230],

  button: [6, 180],
  knob: [3, 180],
  switch: [3, 170],
  checkbox: [3, 190],
  input: [5, 350],
  select: [4, 150],
  tabs: [7, 190],
  slider: [5, 170],
  "date-range": [4, 150],
  "filter-bar": [8, 150],
  "password-input": [7, 260],
  segmented: [5, 150],
  "command-menu": [5, 160],
  popover: [4, 150],
  menu: [3, 150],

  alert: [7, 310],
  "empty-state": [5, 340],
  badge: [5, 150],
  loader: [3, 150],
  avatar: [4, 150],
  skeleton: [7, 270],
  accordion: [5, 220],
  tooltip: [5, 150],
  modal: [7, 150],

  "dashboard-shell": [8, 460],
  "flip-card": [4, 370],
  hero: [6, 500],
  carousel: [6, 420],
  "github-button": [5, 150],
  "image-card": [7, 340],
  "destination-card": [6, 350],
  footer: [6, 370],
  "agent-run": [7, 470],
  "approval-card": [5, 470],
  composer: [5, 430],
  "answer-card": [7, 430],
  "trace-chart": [12, 420],
  "eval-table": [12, 430],
  thinking: [6, 380],
  "image-loader": [6, 380],
  "agent-roster": [12, 430],
  "change-card": [7, 420],
  "question-card": [5, 420],
  "model-picker": [5, 380],

  "weather-card": [6, 380],
  "quote-card": [6, 380],
  "flight-card": [5, 400],
  "meeting-card": [7, 400],
  "choice-card": [12, 400],

  "member-table": [12, 460],
  "permission-table": [7, 460],
  "notification-list": [5, 460],
  "key-list": [7, 380],
  "plan-card": [5, 440],
  "invoice-table": [7, 400],
  "sign-in-card": [5, 480],
  "settings-list": [7, 420],
  "integration-card": [8, 380],
  "workspace-menu": [4, 380],

  "account-page": [6, 460],
  "settings-page": [6, 460],
  "billing-page": [7, 460],
  "support-page": [5, 460],
  "notifications-page": [5, 460],
  "chat-page": [7, 460],

  textarea: [5, 230],
  "number-field": [5, 230],
  "multi-select": [6, 260],
  "radio-cards": [6, 300],
  calendar: [5, 400],
  "file-drop": [7, 400],
  toast: [6, 260],
  progress: [6, 260],
  "page-bar": [12, 160],
  breadcrumbs: [6, 200],
  pagination: [6, 330],
  drawer: [6, 330],
  "workspace-pages": [12, 460],
};
const order = Object.keys(wall) as ComponentName[];

export function Gallery() {
  return (
    <DocPage
      crumbs={[["Components"]]}
      title="Components"
      about={`${components.length} parts for dashboards, drawn live with sample data. Open one for its code, its props and the command that adds it.`}
    >
      <nav aria-label="Groups on this page" className="mt-7">
        <ul className="flex flex-wrap gap-1.5 text-[13px]">
          {catalog.map(g => (
            <li key={g.group}>
              <a
                href={`#${anchorOf(g.group)}`}
                className="bg-card hover:bg-muted shadow-raised flex h-8 items-center gap-2 rounded-full px-3 transition-colors"
              >
                {g.group}
                <span className="text-muted-foreground font-figure text-xs">{g.items.length}</span>
              </a>
            </li>
          ))}
        </ul>
      </nav>
      {catalog.map(({ group, about, items }) => (
        <DocSection key={group} id={anchorOf(group)} title={group} about={about}>
          <ul className="grid gap-3 md:grid-cols-12">
            {order
              .filter(name => (items as readonly string[]).includes(name))
              .map(name => {
                const [columns, height] = wall[name];
                return (
                  <li
                    key={name}
                    style={{ "--w": columns, "--h": `${height}px` } as React.CSSProperties}
                    className="group bg-tray ring-foreground/6 relative flex min-w-0 flex-col rounded-2xl p-1.5 ring-1 ring-inset md:col-[span_var(--w)]"
                  >
                    <DemoTile
                      name={name}
                      className="bg-background shadow-raised min-h-[calc(var(--h)*0.8)] flex-1 rounded-xl md:min-h-(--h)"
                    />
                    <div className="px-3 pt-3 pb-2">
                      <h3 className="text-sm font-medium">
                        <Link
                          href={`/docs/${name}`}
                          className="decoration-foreground/30 underline-offset-4 group-hover:underline after:absolute after:inset-0"
                        >
                          {titleOf(name)}
                        </Link>
                      </h3>
                      <p className="text-muted-foreground mt-0.5 line-clamp-2 max-w-[60ch] text-[13px] text-pretty">
                        {aboutOf(name).replaceAll("`", "")}
                      </p>
                    </div>
                  </li>
                );
              })}
          </ul>
        </DocSection>
      ))}
    </DocPage>
  );
}
