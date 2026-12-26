/** What the library contains, in reading order. Docs, search, navigation and the registry are built from it. */
export const catalog = [
  {
    group: "Cards",
    about: "Finished answers to common questions.",
    items: [
      "stat-card",
      "metric-rail",
      "compare-card",
      "goal-card",
      "breakdown-card",
      "quota-card",
      "person-card",
      "receipt-card",
      "bank-card",
      "vitals-card",
      "incident-card",
      "route-card",
      "insight-card",
      "activity-feed",
      "leaderboard",
      "checklist",
      "agenda",
      "steps",
    ],
  },
  {
    group: "Charts",
    about: "Plain SVG. Each one works with arrow keys and turns into a table.",
    items: [
      "area-chart",
      "line-chart",
      "bar-chart",
      "block-chart",
      "pixel-chart",
      "dot-chart",
      "day-dial",
      "live-chart",
      "candlestick-chart",
      "waterfall-chart",
      "donut-chart",
      "segment-bar",
      "bar-list",
      "bullet-chart",
      "funnel-chart",
      "heatmap",
      "calendar-heatmap",
      "scatter-chart",
      "radar-chart",
      "treemap",
      "sankey-chart",
      "dot-map",
      "timeline-chart",
      "uptime-strip",
      "rank-chart",
      "chart",
      "iso",
    ],
  },
  {
    group: "Tables",
    about: "Rows to search, sort, compare and move.",
    items: [
      "data-table",
      "statement-table",
      "ledger",
      "cohort-table",
      "order-book",
      "log-table",
      "board",
      "slot-grid",
      "month-calendar",
      "org-chart",
      "departure-board",
      "thread",
    ],
  },
  {
    group: "AI agents",
    about:
      "For products where software does the work and people stay in charge: ask, follow, approve, check.",
    items: [
      "agent-run",
      "approval-card",
      "composer",
      "thinking",
      "image-loader",
      "answer-card",
      "trace-chart",
      "eval-table",
      "agent-roster",
      "change-card",
      "question-card",
      "model-picker",
    ],
  },
  {
    group: "Generated answers",
    about: "Cards an assistant can fill in and send back in place of a paragraph.",
    items: ["weather-card", "quote-card", "flight-card", "meeting-card", "choice-card"],
  },
  {
    group: "Admin",
    about: "The pages every product needs: people, access, plans, invoices and settings.",
    items: [
      "member-table",
      "permission-table",
      "key-list",
      "integration-card",
      "notification-list",
      "plan-card",
      "invoice-table",
      "settings-list",
      "sign-in-card",
      "workspace-menu",
    ],
  },
  {
    group: "Pages",
    about:
      "Whole pages for every dashboard: account, settings, billing, notifications, support, chat.",
    items: [
      "account-page",
      "settings-page",
      "billing-page",
      "notifications-page",
      "support-page",
      "chat-page",
    ],
  },
  {
    group: "Controls",
    about: "Buttons, fields, pickers and switches.",
    items: [
      "button",
      "segmented",
      "switch",
      "checkbox",
      "slider",
      "knob",
      "input",
      "password-input",
      "select",
      "date-range",
      "filter-bar",
      "tabs",
      "menu",
      "popover",
      "command-menu",
      "textarea",
      "number-field",
      "multi-select",
      "radio-cards",
      "calendar",
      "file-drop",
    ],
  },
  {
    group: "Feedback",
    about: "What to show while people wait, and when something goes wrong.",
    items: [
      "alert",
      "badge",
      "loader",
      "skeleton",
      "empty-state",
      "avatar",
      "accordion",
      "tooltip",
      "modal",
      "toast",
      "progress",
    ],
  },
  {
    group: "Layout",
    about: "The frame of a screen, ways to move through it, and the site around it.",
    items: [
      "dashboard-shell",
      "workspace-pages",
      "page-bar",
      "breadcrumbs",
      "pagination",
      "drawer",
      "hero",
      "footer",
      "carousel",
      "image-card",
      "destination-card",
      "flip-card",
      "github-button",
    ],
  },
  {
    group: "Basics",
    about: "The card everything sits in, and small parts that show one reading.",
    items: [
      "panel",
      "delta",
      "sparkline",
      "lamp",
      "gauge",
      "tick-meter",
      "tank",
      "readout",
      "ticker-tape",
      "mascot",
      "mascot-run",
    ],
  },
] as const;

export type ComponentName = (typeof catalog)[number]["items"][number];
export const components: ComponentName[] = catalog.flatMap(g => g.items);

/** Where a group starts on the page with all components. */
export const anchorOf = (group: string) => group.toLowerCase().replaceAll(" ", "-");

const names: Partial<Record<ComponentName, string>> = {
  chart: "Chart base",
  iso: "Isometric scene",
  "file-drop": "File upload",
  "github-button": "GitHub button",
  "key-list": "API keys",
  "mascot-run": "Running mascot",
  "org-chart": "Org chart",
  "chat-page": "AI chat page",
};
export const titleOf = (slug: string) =>
  names[slug as ComponentName] ?? slug[0].toUpperCase() + slug.slice(1).replaceAll("-", " ");

export const colors = ["blue", "violet", "teal", "green", "orange", "rose", "ink"] as const;
export type Color = (typeof colors)[number];

export const fonts = [
  { id: "funnel", name: "Funnel" },
  { id: "instrument", name: "Instrument Sans" },
  { id: "onest", name: "Onest" },
  { id: "figtree", name: "Figtree" },
  { id: "geist", name: "Geist" },
  { id: "bricolage", name: "Bricolage" },
  { id: "editorial", name: "Instrument Serif" },
  { id: "mono", name: "Geist Mono" },
] as const;
export type Font = (typeof fonts)[number]["id"];

export const corners = [
  { id: "square", name: "Square" },
  { id: "small", name: "Small" },
  { id: "soft", name: "Soft" },
  { id: "round", name: "Round" },
] as const;
export type Corner = (typeof corners)[number]["id"];

/** Card styles, with a word on what each one is good for. */
export const looks = [
  { id: "line", name: "Line", about: "A thin outline. Goes with everything." },
  { id: "tray", name: "Tray", about: "A white sheet in a grey tray, for busy screens." },
  { id: "tint", name: "Tint", about: "A soft fill with round corners, calm and friendly." },
  { id: "bare", name: "Bare", about: "One rule on top and nothing else, like a newspaper." },
  { id: "dashed", name: "Dashed", about: "Dashed lines and crosses, like a technical drawing." },
  { id: "dotted", name: "Dotted", about: "A dotted outline, light and abstract." },
  { id: "corner", name: "Corner", about: "Only the four corners, like a camera finder." },
  { id: "ticket", name: "Ticket", about: "A tear-off line with two notches." },
  { id: "folder", name: "Folder", about: "The title sits on a tab." },
  { id: "paper", name: "Paper", about: "A sheet with a double rule, for statements." },
  { id: "cell", name: "Cell", about: "Square cells that share their lines, for dense screens." },
] as const;
export type Look = (typeof looks)[number]["id"];

export const areas = [
  "Business",
  "Money",
  "Selling",
  "People",
  "Operations",
  "Technology",
] as const;

export const dashboards = [
  {
    slug: "admin",
    title: "Admin panel",
    area: "Business",
    color: "ink",
    about: "People, roles, API keys and the audit log of a software workspace.",
  },
  {
    slug: "crm",
    title: "CRM",
    area: "Business",
    color: "blue",
    about: "Companies in saved views, and the full record of the open one beside the list.",
  },
  {
    slug: "erp",
    title: "ERP",
    area: "Business",
    color: "teal",
    about: "The day of a company that makes and trades: decisions, orders, stock and cash.",
  },
  {
    slug: "assistant",
    title: "Ask your data",
    area: "Business",
    color: "green",
    about: "Ask in plain words, check how the answer was worked out, and pin it to a report.",
  },
  {
    slug: "settings",
    title: "Settings",
    area: "Business",
    color: "blue",
    about: "Billing, people, company, integrations, notifications and account of any product.",
  },
  {
    slug: "banking",
    title: "Banking",
    area: "Money",
    color: "blue",
    about: "Cards, payments, spending and savings goals for a personal bank.",
  },
  {
    slug: "trading",
    title: "Trading",
    area: "Money",
    color: "blue",
    dark: true,
    about: "Live price, order book, order ticket and holdings for an exchange.",
  },
  {
    slug: "accounting",
    title: "Accounting",
    area: "Money",
    color: "ink",
    about: "Profit and loss, cash, approvals and unpaid invoices for a finance team.",
  },
  {
    slug: "saas",
    title: "SaaS",
    area: "Money",
    color: "blue",
    about: "Recurring income, churn, plans and cohorts for a subscription business.",
  },
  {
    slug: "retail",
    title: "Retail",
    area: "Selling",
    color: "orange",
    about:
      "Orders to pack, sales by the hour, best sellers and stock that runs out, for a shop with a web store.",
  },
  {
    slug: "marketing",
    title: "Marketing",
    area: "Selling",
    color: "teal",
    about: "Spend, return and budget per channel, with the campaigns and adverts behind them.",
  },
  {
    slug: "sales",
    title: "Sales",
    area: "Selling",
    color: "green",
    about: "Open deals, team targets and what is likely to close.",
  },
  {
    slug: "media",
    title: "Media",
    area: "Selling",
    color: "ink",
    about: "Readers now, how far they read and where they come from, for a news site.",
  },
  {
    slug: "healthcare",
    title: "Healthcare",
    area: "People",
    color: "teal",
    about: "Beds, patients who need someone first, arrivals and waiting times for a ward.",
  },
  {
    slug: "education",
    title: "Education",
    area: "People",
    color: "blue",
    about: "Attendance, pupils who need attention, marks and today's lessons for a school.",
  },
  {
    slug: "hotel",
    title: "Hotels",
    area: "People",
    color: "green",
    about: "Rooms over time, arrivals, departures and housekeeping for a front desk.",
  },
  {
    slug: "people",
    title: "HR",
    area: "People",
    color: "violet",
    about: "Time off, hiring, reviews and pay for a people team.",
  },
  {
    slug: "logistics",
    title: "Logistics",
    area: "Operations",
    color: "blue",
    about: "A control tower for freight: late shipments first, dock slots and carriers.",
  },
  {
    slug: "manufacturing",
    title: "Manufacturing",
    area: "Operations",
    color: "orange",
    about:
      "One shift on five lines: stops and their reasons, effectiveness, orders and maintenance.",
  },
  {
    slug: "energy",
    title: "Energy",
    area: "Operations",
    color: "green",
    about:
      "Power by source for five sites, a battery plan that follows the price, and open alarms.",
  },
  {
    slug: "real-estate",
    title: "Real estate",
    area: "Operations",
    color: "blue",
    about: "Rent due and paid, leases that end, repairs and yield for a property manager.",
  },
  {
    slug: "support",
    title: "Support",
    area: "Technology",
    color: "violet",
    about: "Open tickets, reply times and happy customers for a help desk.",
  },
  {
    slug: "cloud",
    title: "Cloud",
    area: "Technology",
    color: "ink",
    about: "Services, one open incident, releases, 90 days of uptime and cost against budget.",
  },
  {
    slug: "ai",
    title: "AI agents",
    area: "Technology",
    color: "teal",
    about: "An insurer's agents at work: decisions that wait, runs step by step, cost and tests.",
  },
  {
    slug: "projects",
    title: "Projects",
    area: "Technology",
    color: "blue",
    about: "Plan, tasks, workload and today's calendar for a team.",
  },
] as const satisfies readonly {
  slug: string;
  title: string;
  area: (typeof areas)[number];
  color: Color;
  /** Designed for a dark room. */
  dark?: boolean;
  about: string;
}[];

export type Dashboard = (typeof dashboards)[number];
