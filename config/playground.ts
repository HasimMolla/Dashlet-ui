import type { ComponentName } from "./catalog.ts";

/* What people can place in the playground. Plain data only: the picture, the form and
   the code are all made from the same values. */

export type Json = string | number | boolean | null | Json[] | { [key: string]: Json };
export type Props = Record<string, Json>;

export interface Kind {
  /** The component it uses. */
  part: ComponentName;
  /** Name on the shelf. */
  title: string;
  /** Other words people may search for. */
  words: string;
  /** Width on a grid of twelve columns. */
  w: number;
  /** Goes into a panel with this heading. Parts without one bring their own card, or need none. */
  panel?: { title: string; hint?: string; flush?: boolean };
  /** Starting values. Empty text, false and empty lists are left out of the code. */
  props: Props;
}

export const week = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
export const months = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];
/** Rows for a chart: one list of values per field. */
export const rows = (field: string, names: string[], values: Record<string, number[]>) =>
  names.map((name, i) => ({
    [field]: name,
    ...Object.fromEntries(Object.entries(values).map(([k, v]) => [k, v[i]])),
  }));

const points = (names: string[], prices: number[]) =>
  names.map((at, i) => ({ at, price: prices[i] }));

const candles = [142, 145, 143, 148, 151, 149, 146, 150, 155, 158, 154, 157, 161, 159, 164, 168];

/** The shelf: parts grouped by the question they answer. */
export const shelf = [
  {
    ask: "How much is it?",
    kinds: {
      "stat-card": {
        part: "stat-card",
        title: "One figure",
        words: "stat number kpi metric total",
        w: 3,
        props: {
          label: "Takings today",
          value: "$2,480",
          unit: "",
          delta: 8.2,
          good: "up",
          compare: "vs last Friday",
          trend: [18, 21, 19, 24, 22, 27, 31],
          trendType: "line",
          icon: "",
          readout: false,
          size: "md",
        },
      },
      "stat-ring": {
        part: "stat-card",
        title: "Figure with a ring",
        words: "stat share percent progress",
        w: 3,
        props: { label: "Seats in use", value: "186", unit: "of 248", ring: 75, compare: "" },
      },
      "stat-area": {
        part: "stat-card",
        title: "Figure and area",
        words: "stat trend wash",
        w: 3,
        props: {
          label: "Visitors",
          value: "3,912",
          delta: 12.4,
          good: "up",
          compare: "",
          trend: [12, 14, 13, 17, 21, 19, 24, 28, 26, 33],
          trendType: "area",
        },
      },
      "goal-card": {
        part: "goal-card",
        title: "Progress to a goal",
        words: "target budget pace",
        w: 4,
        props: {
          label: "December goal",
          value: 61400,
          target: 75000,
          elapsed: 0.81,
          good: "up",
          format: "money",
        },
      },
      "compare-card": {
        part: "compare-card",
        title: "Two sides",
        words: "in out versus won lost",
        w: 4,
        props: {
          label: "Orders this week",
          sides: [
            { label: "Returning", value: 412 },
            { label: "First order", value: 168 },
          ],
        },
      },
      "breakdown-card": {
        part: "breakdown-card",
        title: "Total and parts",
        words: "split composition",
        w: 4,
        props: {
          title: "Costs in December",
          items: [
            { label: "Staff", value: 8600, delta: 2.1 },
            { label: "Cloud hosting", value: 4300, delta: 9.8 },
            { label: "Office", value: 2900, delta: 0 },
            { label: "Software", value: 1150, delta: -4.6 },
          ],
          good: "down",
          format: "money",
        },
      },
      "quota-card": {
        part: "quota-card",
        title: "Limits",
        words: "usage quota storage meter",
        w: 4,
        props: {
          title: "Used this month",
          items: [
            { label: "Storage", used: 412, limit: 500 },
            { label: "Seats", used: 18, limit: 25 },
            { label: "Messages", used: 9700, limit: 10000 },
          ],
        },
      },
      gauge: {
        part: "gauge",
        title: "Gauge",
        words: "dial needle speed pressure",
        w: 3,
        panel: { title: "Boiler 2" },
        props: {
          label: "Boiler temperature",
          value: 218,
          min: 0,
          max: 300,
          caption: "°C",
          zones: [
            { to: 180, color: "var(--chart-2)" },
            { to: 240, color: "var(--good)" },
            { to: 300, color: "var(--critical)" },
          ],
        },
      },
      "tick-meter": {
        part: "tick-meter",
        title: "Level",
        words: "meter bar progress",
        w: 4,
        panel: { title: "Seats booked", hint: "of 80" },
        props: { label: "Seats booked", value: 62, max: 80, target: 70, warnAt: 74 },
      },
      tank: {
        part: "tank",
        title: "Tank",
        words: "battery fuel stock water",
        w: 2,
        panel: { title: "Diesel" },
        props: {
          label: "Diesel left",
          value: 34,
          max: 100,
          format: "percent",
          warnBelow: 40,
          criticalBelow: 15,
        },
      },
      readout: {
        part: "readout",
        title: "Dot display",
        words: "led lcd clock counter",
        w: 3,
        panel: { title: "Next number" },
        props: { label: "Next number", value: "A-042" },
      },
    },
  },
  {
    ask: "How does it change?",
    kinds: {
      "area-chart": {
        part: "area-chart",
        title: "Area",
        words: "trend time growth",
        w: 8,
        panel: { title: "Revenue", hint: "This year" },
        props: {
          label: "Revenue per month",
          data: rows("month", months, {
            shop: [31, 29, 34, 36, 41, 44, 47, 46, 43, 48, 52, 61],
            online: [9, 10, 12, 14, 15, 17, 18, 21, 22, 25, 29, 36],
          }),
          x: "month",
          series: [
            { key: "shop", label: "Stores" },
            { key: "online", label: "Online" },
          ],
          stacked: false,
          curve: "smooth",
          format: "$#K",
          height: 240,
        },
      },
      "line-chart": {
        part: "line-chart",
        title: "Lines",
        words: "trend compare series",
        w: 6,
        panel: { title: "Reply time", hint: "Minutes" },
        props: {
          label: "Reply time per day",
          data: rows("day", week, {
            chat: [4, 5, 3, 4, 6, 9, 8],
            email: [32, 28, 30, 24, 22, 41, 38],
            phone: [2, 2, 3, 2, 4, 6, 5],
          }),
          x: "day",
          series: [
            { key: "chat", label: "Chat" },
            { key: "email", label: "Email" },
            { key: "phone", label: "Phone" },
          ],
          focus: "",
          curve: "smooth",
          format: "# min",
          height: 220,
        },
      },
      "bar-chart": {
        part: "bar-chart",
        title: "Bars",
        words: "column stacked compare",
        w: 6,
        panel: { title: "Orders", hint: "This week" },
        props: {
          label: "Orders per day",
          data: rows("day", week, {
            in: [82, 74, 91, 88, 126, 164, 142],
            out: [31, 28, 36, 40, 62, 71, 58],
          }),
          x: "day",
          series: [
            { key: "in", label: "Delivery" },
            { key: "out", label: "Pick-up" },
          ],
          stacked: true,
          led: false,
          labels: false,
          height: 220,
        },
      },
      "waterfall-chart": {
        part: "waterfall-chart",
        title: "Waterfall",
        words: "bridge change from to",
        w: 6,
        panel: { title: "Members", hint: "November to December" },
        props: {
          label: "Change in members",
          data: [
            { label: "November", value: 4210, total: true },
            { label: "Joined", value: 640 },
            { label: "Came back", value: 85 },
            { label: "Left", value: -325 },
            { label: "December", value: 4610, total: true },
          ],
          format: "number",
        },
      },
      "live-chart": {
        part: "live-chart",
        title: "Live trace",
        words: "realtime scope stream",
        w: 6,
        props: {
          label: "Processor load",
          values: [
            48, 52, 57, 61, 60, 55, 49, 46, 47, 52, 58, 63, 66, 64, 58, 52, 49, 51, 56, 62, 68, 71,
            69, 63, 57, 54, 55, 59, 64, 67,
          ],
          window: 30,
          limit: 80,
          format: "percent",
          height: 180,
        },
      },
      "candlestick-chart": {
        part: "candlestick-chart",
        title: "Candles",
        words: "stock price trading",
        w: 8,
        panel: { title: "Koyo Robotics", hint: "Daily" },
        props: {
          label: "Koyo Robotics share price",
          data: candles.map((close, i) => {
            const open = candles[i - 1] ?? 140;
            return {
              label: `${i + 8} Dec`,
              open,
              close,
              high: Math.max(open, close) + 1 + ((i * 7) % 4),
              low: Math.min(open, close) - 1 - ((i * 5) % 3),
              volume: 40 + ((i * 37) % 61),
            };
          }),
          average: 5,
          height: 280,
        },
      },
      "quote-card": {
        part: "quote-card",
        title: "Share price",
        words: "stock quote market ticker finance",
        w: 5,
        props: {
          name: "Pinecrest Hotels",
          symbol: "PNCR",
          price: 84.36,
          time: "Thursday’s close",
          ranges: [
            {
              label: "1W",
              about: "in a week",
              points: points(
                ["Fri", "Mon", "Tue", "Wed", "Thu"],
                [81.95, 82.4, 82.1, 83.12, 84.36],
              ),
            },
            {
              label: "1Y",
              about: "in a year",
              points: points(
                months,
                [66.8, 69.2, 68.1, 71.4, 73.9, 72.6, 75.8, 78.3, 77.1, 80.6, 79.1, 84.36],
              ),
            },
          ],
          day: { low: 82.9, high: 84.52, before: 83.12 },
          facts: [
            { label: "Open", value: "$83.40" },
            { label: "Shares traded", value: "1.24M" },
            { label: "Market value", value: "$3.61B" },
            { label: "Dividend", value: "2.1%" },
          ],
        },
      },
      "calendar-heatmap": {
        part: "calendar-heatmap",
        title: "A year of days",
        words: "contribution calendar streak",
        w: 8,
        panel: { title: "Releases per day", hint: "Since August" },
        props: {
          label: "Releases per day",
          start: "2026-08-01",
          values: Array.from({ length: 147 }, (_, i) =>
            i % 7 === 1 ? 0 : 12 + ((i * 29) % 47) + Math.floor(i / 9),
          ),
          format: "# releases",
        },
      },
      "pixel-chart": {
        part: "pixel-chart",
        title: "Pixels",
        words: "bar dots retro",
        w: 5,
        panel: { title: "Calls per hour", hint: "Today" },
        props: {
          label: "Calls per hour",
          data: [22, 48, 71, 64, 42, 38, 55, 61, 47, 30, 18].map((value, i) => ({
            label: `${i + 7}`,
            value,
          })),
          rows: 10,
          shape: "square",
        },
      },
      "block-chart": {
        part: "block-chart",
        title: "Blocks in 3D",
        words: "isometric bar three",
        w: 5,
        panel: { title: "Units shipped", hint: "This week" },
        props: {
          label: "Units shipped per day",
          columns: week.slice(0, 6),
          rows: [{ label: "Units", values: [120, 164, 148, 182, 210, 268] }],
          tall: 4,
        },
      },
      "day-dial": {
        part: "day-dial",
        title: "Day as a clock",
        words: "hours night radial",
        w: 4,
        panel: { title: "Power used", hint: "Yesterday" },
        props: {
          label: "Power used per hour",
          values: [
            18, 16, 15, 15, 17, 24, 38, 52, 49, 44, 42, 45, 51, 48, 43, 46, 58, 71, 78, 74, 61, 45,
            32, 22,
          ],
          now: 18.4,
          format: "# kW",
        },
      },
    },
  },
  {
    ask: "What is it made of?",
    kinds: {
      "donut-chart": {
        part: "donut-chart",
        title: "Donut",
        words: "pie share part",
        w: 5,
        panel: { title: "Where orders come from" },
        props: {
          label: "Orders by source",
          data: [
            { label: "Direct sales", value: 540 },
            { label: "Website", value: 310 },
            { label: "Partners", value: 120 },
            { label: "Marketplace", value: 85 },
          ],
          caption: "Orders",
        },
      },
      "segment-bar": {
        part: "segment-bar",
        title: "Split bar",
        words: "share stacked part",
        w: 6,
        panel: { title: "How people pay" },
        props: {
          label: "Payments by kind",
          data: [
            { label: "Card", value: 640 },
            { label: "Phone", value: 280 },
            { label: "Cash", value: 95 },
          ],
          thin: false,
          ordered: false,
        },
      },
      "dot-chart": {
        part: "dot-chart",
        title: "A hundred dots",
        words: "share waffle percent people",
        w: 4,
        panel: { title: "Customers by size", hint: "1 dot is 1%" },
        props: {
          label: "Customers by number of staff",
          data: [
            { label: "Under 10 people", value: 22 },
            { label: "10 to 49", value: 41 },
            { label: "50 to 249", value: 26 },
            { label: "250 and more", value: 11 },
          ],
          across: 10,
          shape: "dot",
          format: "percent",
        },
      },
      treemap: {
        part: "treemap",
        title: "Treemap",
        words: "tiles share many",
        w: 6,
        panel: { title: "Best sellers", hint: "Share of revenue" },
        props: {
          label: "Revenue by product",
          data: [
            { label: "Desk chairs", value: 9200, change: 6.1 },
            { label: "Standing desks", value: 6400, change: 11.2 },
            { label: "Lamps", value: 5900, change: 3.4 },
            { label: "Shelves", value: 3100, change: -4.8 },
            { label: "Screens", value: 2300, change: -1.2 },
            { label: "Cable sets", value: 1700, change: 8.5 },
          ],
          format: "money",
          height: 240,
        },
      },
      "sankey-chart": {
        part: "sankey-chart",
        title: "Flow",
        words: "sankey money path",
        w: 8,
        panel: { title: "Where the money goes", hint: "December" },
        props: {
          label: "Money in and out",
          nodes: [
            { id: "shop", label: "Stores" },
            { id: "online", label: "Online" },
            { id: "all", label: "Revenue", color: "var(--foreground)" },
            { id: "staff", label: "Staff", color: "var(--chart-2)" },
            { id: "goods", label: "Goods", color: "var(--chart-3)" },
            { id: "rent", label: "Rent", color: "var(--chart-4)" },
            { id: "left", label: "Profit", color: "var(--good)" },
          ],
          links: [
            { from: "shop", to: "all", value: 16200 },
            { from: "online", to: "all", value: 7900 },
            { from: "all", to: "staff", value: 8600 },
            { from: "all", to: "goods", value: 7200 },
            { from: "all", to: "rent", value: 2900 },
            { from: "all", to: "left", value: 5400 },
          ],
          format: "money",
          height: 260,
        },
      },
      "funnel-chart": {
        part: "funnel-chart",
        title: "Funnel",
        words: "steps conversion drop",
        w: 6,
        panel: { title: "From visit to order", hint: "Last 7 days" },
        props: {
          label: "Visitors who order",
          data: [
            { label: "Visited", value: 8200 },
            { label: "Saw a product", value: 5100 },
            { label: "Added to basket", value: 1900 },
            { label: "Ordered", value: 1240 },
          ],
          height: 200,
        },
      },
    },
  },
  {
    ask: "Who is ahead?",
    kinds: {
      "bar-list": {
        part: "bar-list",
        title: "Ranked bars",
        words: "top list best",
        w: 4,
        panel: { title: "Most ordered", hint: "Today" },
        props: {
          items: [
            { label: "Desk lamp", value: 184 },
            { label: "Office chair", value: 162 },
            { label: "Monitor arm", value: 121 },
            { label: "Cable tray", value: 96 },
            { label: "Foot rest", value: 58 },
          ],
          share: false,
        },
      },
      leaderboard: {
        part: "leaderboard",
        title: "Leaderboard",
        words: "team ranking people",
        w: 4,
        panel: { title: "Team", hint: "Sales this month" },
        props: {
          items: [
            { name: "Asha Rao", note: "North", value: 9400, target: 9000, moved: 1 },
            { name: "Theo Lind", note: "Partners", value: 8700, target: 9000, moved: -1 },
            { name: "Maya Osei", note: "South", value: 7900, target: 7500, moved: 2 },
            { name: "Ken Ito", note: "North", value: 6100, target: 8000, moved: 0 },
          ],
          format: "money",
        },
      },
      "rank-chart": {
        part: "rank-chart",
        title: "Who overtook whom",
        words: "bump position league",
        w: 6,
        panel: { title: "Best sellers", hint: "Place per month" },
        props: {
          label: "Place of each product per month",
          periods: months.slice(6),
          items: [
            { label: "Chairs", ranks: [2, 1, 1, 1, 2, 1] },
            { label: "Desks", ranks: [1, 2, 3, 2, 1, 2] },
            { label: "Lamps", ranks: [4, 4, 2, 3, 3, 3] },
            { label: "Shelves", ranks: [3, 3, 4, 4, 4, 4] },
          ],
          focus: "Chairs",
        },
      },
      "bullet-chart": {
        part: "bullet-chart",
        title: "Actual and target",
        words: "goal compare plan",
        w: 5,
        panel: { title: "Shops against plan", hint: "$K" },
        props: {
          items: [
            { label: "Old Town", value: 48, target: 45 },
            { label: "Harbour", value: 39, target: 44 },
            { label: "Station", value: 52, target: 50 },
            { label: "Park", value: 21, target: 30 },
          ],
          format: "$#K",
        },
      },
      "radar-chart": {
        part: "radar-chart",
        title: "Radar",
        words: "spider profile score",
        w: 4,
        panel: { title: "Customer survey", hint: "Out of 100" },
        props: {
          label: "Survey scores",
          data: rows("label", ["Quality", "Speed", "Price", "Support", "Delivery"], {
            now: [92, 74, 68, 88, 81],
            before: [86, 79, 71, 80, 77],
          }),
          series: [
            { key: "now", label: "December" },
            { key: "before", label: "June" },
          ],
          max: 100,
        },
      },
      "scatter-chart": {
        part: "scatter-chart",
        title: "Two measures",
        words: "scatter bubble correlation",
        w: 6,
        panel: { title: "Price and sales", hint: "Bubble size is margin" },
        props: {
          label: "Products by price and sales",
          data: [
            { label: "Desk lamp", x: 6.5, y: 268, size: 34 },
            { label: "Cable tray", x: 3.2, y: 312, size: 28 },
            { label: "Foot rest", x: 5.8, y: 96, size: 31 },
            { label: "Monitor arm", x: 3.9, y: 184, size: 40 },
            { label: "Shelf", x: 7.9, y: 74, size: 22 },
            { label: "Desk mat", x: 2.1, y: 221, size: 52 },
          ],
          xLabel: "Price",
          yLabel: "Sold per day",
          sizeLabel: "Margin, %",
          xFormat: "$#",
          height: 260,
        },
      },
      heatmap: {
        part: "heatmap",
        title: "Heatmap",
        words: "hour weekday density",
        w: 6,
        panel: { title: "When it is busy", hint: "Calls per hour" },
        props: {
          label: "Calls by weekday and hour",
          rows: week.slice(0, 6),
          columns: ["7", "8", "9", "10", "11", "12", "13", "14", "15", "16"],
          values: [
            [24, 48, 36, 22, 18, 41, 44, 25, 19, 16],
            [21, 44, 38, 20, 19, 39, 42, 22, 17, 15],
            [23, 46, 35, 24, 21, 45, 47, 26, 20, 18],
            [25, 49, 40, 26, 22, 47, 49, 29, 24, 21],
            [28, 55, 47, 33, 29, 56, 61, 41, 36, 30],
            [14, 39, 66, 78, 74, 69, 63, 52, 44, 31],
          ],
          print: false,
          rowHeight: 26,
        },
      },
      "cohort-table": {
        part: "cohort-table",
        title: "Who comes back",
        words: "cohort retention loyalty",
        w: 6,
        panel: { title: "Who comes back", hint: "Share still buying" },
        props: {
          label: "Customers still buying, by first month",
          cohorts: [
            { label: "Aug", size: 420, kept: [100, 71, 60, 54, 51] },
            { label: "Sep", size: 510, kept: [100, 74, 65, 59] },
            { label: "Oct", size: 488, kept: [100, 78, 69] },
            { label: "Nov", size: 604, kept: [100, 81] },
            { label: "Dec", size: 655, kept: [100] },
          ],
        },
      },
    },
  },
  {
    ask: "What is happening now?",
    kinds: {
      "activity-feed": {
        part: "activity-feed",
        title: "Latest events",
        words: "activity feed news history",
        w: 4,
        panel: { title: "Just now" },
        props: {
          items: [
            { time: "17:02", title: "Order 4821 has shipped", status: "good" },
            { time: "16:48", title: "Press 2 runs hot", note: "Ken is on it", status: "warn" },
            { time: "16:30", title: "Delivery from Koyo Robotics", note: "40 cartons" },
            { time: "15:55", title: "Invoice 1187 paid", status: "good" },
          ],
        },
      },
      "slot-grid": {
        part: "slot-grid",
        title: "Free and taken",
        words: "beds seats rooms tables slots",
        w: 5,
        panel: { title: "Loading docks" },
        props: {
          words: { good: "Free", warn: "Booked", critical: "Taken" },
          groups: [
            {
              label: "Inbound",
              slots: [
                { id: "w1", label: "1", status: "critical", note: "Until 18:30" },
                { id: "w2", label: "2", status: "good", note: "Free" },
                { id: "w3", label: "3", status: "warn", note: "At 19:00" },
                { id: "w4", label: "4", status: "critical", note: "Until 19:15" },
              ],
            },
            {
              label: "Outbound",
              slots: [
                { id: "t1", label: "5", status: "good", note: "Free" },
                { id: "t2", label: "6", status: "good", note: "Free" },
                { id: "t3", label: "7", status: "critical", note: "Until 18:45" },
                { id: "t4", label: "8", status: "warn", note: "At 20:00" },
              ],
            },
          ],
        },
      },
      "uptime-strip": {
        part: "uptime-strip",
        title: "Good and bad days",
        words: "uptime status service history",
        w: 6,
        panel: { title: "Payments API", hint: "Last 30 days" },
        props: {
          label: "Payments API, last 30 days",
          days: Array.from({ length: 30 }, (_, i) => ({
            label: `${i < 5 ? 26 + i : i - 4} ${i < 5 ? "Nov" : "Dec"}`,
            status: i === 11 ? "critical" : i === 12 || i === 23 ? "warn" : "good",
          })),
        },
      },
      "dot-map": {
        part: "dot-map",
        title: "World map",
        words: "geo country places route",
        w: 8,
        panel: { title: "Where parcels are" },
        props: {
          label: "Parcels on their way",
          points: [
            { label: "Lisbon", at: [-9.1, 38.7], value: 180 },
            { label: "Bengaluru", at: [77.6, 13], value: 420 },
            { label: "Nairobi", at: [36.8, -1.3], value: 95 },
            { label: "Osaka", at: [135.5, 34.7], value: 75 },
          ],
          routes: [
            { label: "Parcel 88", from: [77.6, 13], to: [-9.1, 38.7], progress: 0.6 },
            {
              label: "Parcel 91",
              from: [135.5, 34.7],
              to: [77.6, 13],
              progress: 0.3,
              status: "warn",
            },
          ],
        },
      },
      "incident-card": {
        part: "incident-card",
        title: "Something is broken",
        words: "incident alarm outage",
        w: 5,
        props: {
          code: "No. 219",
          title: "Card payments fail",
          severity: "critical",
          severityText: "Urgent",
          impact: "Customers cannot check out with a card.",
          duration: "0:42",
          responders: ["Ken Ito", "Nora Quinn"],
          updates: [
            { time: "17:02", title: "Provider restarts the line", status: "warn" },
            { time: "16:51", title: "Second region fails too", status: "critical" },
          ],
        },
      },
      "vitals-card": {
        part: "vitals-card",
        title: "Vital signs",
        words: "patient heart monitor hospital",
        w: 4,
        props: {
          patient: "Omar Haddad",
          bed: "Bed 4",
          status: "good",
          trace: [
            50, 50, 52, 50, 48, 92, 12, 50, 50, 56, 52, 50, 50, 50, 52, 50, 48, 90, 14, 50, 50, 56,
            52, 50, 50, 50, 52, 50, 48, 93, 11, 50, 50, 56, 52, 50,
          ],
          readings: [
            { label: "Heart", value: "72", unit: "bpm" },
            { label: "Oxygen", value: "98", unit: "%" },
            { label: "Pressure", value: "118/76", unit: "mmHg" },
          ],
        },
      },
      "route-card": {
        part: "route-card",
        title: "A journey",
        words: "shipment trip delivery flight",
        w: 4,
        props: {
          code: "L-204",
          from: { place: "Mumbai", time: "08:20" },
          to: { place: "Rotterdam", time: "18:45" },
          progress: 0.64,
          status: "good",
          statusText: "On time",
          note: "38 t of vaccines",
        },
      },
      "order-book": {
        part: "order-book",
        title: "Order book",
        words: "bid ask trading market",
        w: 3,
        panel: { title: "Order book", flush: true },
        props: {
          asks: [
            [212.5, 310],
            [212.55, 540],
            [212.6, 120],
            [212.65, 860],
          ],
          bids: [
            [212.4, 120],
            [212.35, 860],
            [212.3, 430],
            [212.25, 690],
          ],
        },
      },
      "log-table": {
        part: "log-table",
        title: "Log",
        words: "events lines console",
        w: 7,
        panel: { title: "Building log", flush: true },
        props: {
          entries: [
            {
              id: "1",
              time: "18:00:04",
              level: "info",
              source: "door",
              message: "Opened, card 0412",
            },
            {
              id: "2",
              time: "18:00:19",
              level: "info",
              source: "heating",
              message: "Hall set to 21°C",
            },
            {
              id: "3",
              time: "18:01:40",
              level: "warn",
              source: "alarm",
              message: "Battery at 12%",
            },
            {
              id: "4",
              time: "18:02:12",
              level: "info",
              source: "lights",
              message: "Garden is off",
            },
            {
              id: "5",
              time: "18:03:55",
              level: "error",
              source: "camera",
              message: "No signal, gate",
            },
          ],
          height: 220,
        },
      },
      "departure-board": {
        part: "departure-board",
        title: "Departure board",
        words: "station times led",
        w: 6,
        props: {
          label: "Next ferries",
          columns: [
            { label: "Time", chars: 5 },
            { label: "To", chars: 10 },
            { label: "Status", chars: 8 },
          ],
          rows: [
            ["18:05", "ELEPHANTA", "BOARDING"],
            ["18:30", "ALIBAG", "ON TIME"],
            ["19:10", "MANDWA", "LATE 15"],
          ],
        },
      },
      "ticker-tape": {
        part: "ticker-tape",
        title: "Ticker",
        words: "scroll prices news",
        w: 12,
        props: {
          label: "Prices",
          items: [
            "COPPER 9.18 ↑1.2%",
            "STEEL 0.74 ↓0.4%",
            "TIMBER 5.62 ↑0.8%",
            "COTTON 0.81 ↑2.1%",
          ],
        },
      },
    },
  },
  {
    ask: "What comes next?",
    kinds: {
      checklist: {
        part: "checklist",
        title: "Checklist",
        words: "todo tasks",
        w: 4,
        props: {
          label: "Before the release",
          tasks: [
            { id: "1", label: "Freeze the main branch", hint: "08:30", done: true },
            { id: "2", label: "Run the full test suite", hint: "Ravi", done: true },
            { id: "3", label: "Write the release notes", hint: "Mina", done: false },
            { id: "4", label: "Tell the support team", done: false },
          ],
        },
      },
      agenda: {
        part: "agenda",
        title: "One day",
        words: "calendar schedule appointments",
        w: 4,
        panel: { title: "Today" },
        props: {
          from: 9,
          to: 14,
          now: 11.2,
          events: [
            { label: "Budget review", start: 9, end: 10.5, note: "Asha Rao" },
            { label: "Stand-up", start: 10.5, end: 11, color: "var(--chart-3)" },
            {
              label: "Supplier visit",
              start: 11.5,
              end: 13.5,
              note: "12 people",
              color: "var(--chart-2)",
            },
          ],
          hourHeight: 44,
        },
      },
      steps: {
        part: "steps",
        title: "Steps",
        words: "progress stage order",
        w: 8,
        panel: { title: "Order 4821" },
        props: {
          steps: [
            { label: "Ordered", note: "09:12" },
            { label: "Packed", note: "11:40" },
            { label: "On the way", note: "Van 3" },
            { label: "Delivered" },
          ],
          current: 2,
          failed: false,
        },
      },
      progress: {
        part: "progress",
        title: "Progress bar",
        words: "import upload percent done",
        w: 4,
        panel: { title: "December close" },
        props: {
          label: "Closing tasks",
          value: 5,
          max: 8,
          segments: 8,
          hint: "Next: accrued holiday pay, Ines Duarte",
        },
      },
      board: {
        part: "board",
        title: "Board with columns",
        words: "kanban pipeline cards deals",
        w: 8,
        panel: { title: "Purchase requests" },
        props: {
          columns: [
            { id: "new", label: "New" },
            { id: "review", label: "In review", color: "var(--warn)" },
            { id: "approved", label: "Approved", color: "var(--good)" },
          ],
          cards: [
            {
              id: "1",
              column: "new",
              title: "12 laptops",
              note: "$14,900",
              owner: "Asha Rao",
            },
            { id: "2", column: "new", title: "Forklift service", note: "$1,240", owner: "Ken Ito" },
            {
              id: "3",
              column: "review",
              title: "Warehouse shelving",
              note: "$6,300",
              owner: "Ken Ito",
            },
            {
              id: "4",
              column: "approved",
              title: "Badge printer",
              note: "$480",
              owner: "Maya Osei",
            },
          ],
        },
      },
      "timeline-chart": {
        part: "timeline-chart",
        title: "Plan",
        words: "gantt project schedule weeks",
        w: 8,
        panel: { title: "New branch", hint: "Weeks" },
        props: {
          label: "Plan for the new branch",
          domain: [0, 8],
          now: 3.4,
          marks: [0, 2, 4, 6, 8].map(at => ({ at, label: `Week ${at}` })),
          rows: [
            { label: "Permit", items: [{ label: "Papers", start: 0, end: 1.5, done: 1 }] },
            {
              label: "Building",
              items: [
                { label: "Walls", start: 1, end: 4, done: 0.8, color: "var(--chart-2)" },
                { label: "Fittings", start: 4, end: 6, color: "var(--chart-2)" },
              ],
            },
            {
              label: "People",
              items: [
                { label: "Hire four people", start: 3, end: 7, done: 0.2, color: "var(--chart-3)" },
              ],
            },
          ],
          format: "week #",
        },
      },
      thread: {
        part: "thread",
        title: "Conversation",
        words: "chat messages support",
        w: 4,
        panel: { title: "Lena Fox", hint: "Order 4821" },
        props: {
          label: "Conversation with Lena Fox",
          messages: [
            { from: "Lena Fox", time: "09:42", text: "Can the delivery come before 10?" },
            { from: "Omar", time: "09:44", text: "Van 3 is free at 9.", internal: true },
            { from: "Omar", time: "09:45", text: "Yes. The driver arrives at 9:45.", mine: true },
          ],
        },
      },
    },
  },
  {
    ask: "Who and which?",
    kinds: {
      "data-table": {
        part: "data-table",
        title: "Table",
        words: "list rows search sort records",
        w: 8,
        panel: { title: "Orders", flush: true },
        props: {
          label: "Orders",
          search: "Search orders",
          columns: [
            { key: "customer", label: "Customer" },
            { key: "item", label: "Item", filter: true },
            { key: "due", label: "Due", hideBelow: "sm" },
            { key: "total", label: "Total", align: "right", format: "money" },
          ],
          rows: [
            { id: "4821", customer: "Lena Fox", item: "Chairs", due: "Today", total: 64 },
            { id: "4822", customer: "Bo Chen", item: "Lamps", due: "Today", total: 18 },
            { id: "4823", customer: "Ines Duarte", item: "Lamps", due: "Sat", total: 27 },
            { id: "4824", customer: "Harbour Clinic", item: "Desks", due: "Sat", total: 142 },
            { id: "4825", customer: "Raj Patel", item: "Chairs", due: "Sun", total: 88 },
          ],
          pageSize: 5,
          exportName: "",
        },
      },
      "invoice-table": {
        part: "invoice-table",
        title: "Invoices",
        words: "billing bills paid late due",
        w: 7,
        props: {
          label: "Invoices",
          invoices: [
            {
              id: "HF-2026-12",
              period: "December 2026",
              amount: 400,
              state: "open",
              note: "Due 14 January",
              href: "#",
            },
            {
              id: "HF-2026-11",
              period: "November 2026",
              amount: 424,
              state: "late",
              note: "11 days late",
              href: "#",
            },
            {
              id: "HF-2026-10",
              period: "October 2026",
              amount: 400,
              state: "paid",
              note: "14 October",
              href: "#",
            },
          ],
        },
      },
      ledger: {
        part: "ledger",
        title: "Payments",
        words: "transactions money bank",
        w: 4,
        panel: { title: "Payments", flush: true },
        props: {
          entries: [
            {
              id: "1",
              date: "2026-12-25",
              label: "Card payments",
              note: "Payout",
              amount: 2480,
              icon: "WalletIcon",
            },
            {
              id: "2",
              date: "2026-12-24",
              label: "Tidewater Paper",
              note: "Packaging",
              amount: -412.5,
              icon: "Package01Icon",
            },
            {
              id: "3",
              date: "2026-12-24",
              label: "Volt Garage",
              note: "Van repair",
              amount: -260,
              icon: "CarFrontViewIcon",
            },
          ],
          balance: 18420.4,
        },
      },
      "statement-table": {
        part: "statement-table",
        title: "Profit and loss",
        words: "finance report accounting",
        w: 8,
        panel: { title: "Fourth quarter", hint: "$", flush: true },
        props: {
          label: "Profit and loss",
          columns: ["Oct", "Nov", "Dec"],
          rows: [
            {
              label: "Sales",
              values: [18200, 19400, 24100],
              budget: 22000,
              children: [
                { label: "Stores", values: [12400, 13100, 16200], budget: 15000 },
                { label: "Online", values: [5800, 6300, 7900], budget: 7000 },
              ],
            },
            {
              label: "Costs",
              cost: true,
              values: [12900, 13300, 15800],
              budget: 15000,
              children: [
                { label: "Staff", cost: true, values: [7400, 7400, 8600], budget: 8200 },
                { label: "Goods", cost: true, values: [5500, 5900, 7200], budget: 6800 },
              ],
            },
            { label: "Profit", total: true, values: [5300, 6100, 8300], budget: 7000 },
          ],
        },
      },
      "person-card": {
        part: "person-card",
        title: "Person",
        words: "profile contact patient student",
        w: 4,
        props: {
          name: "Mina Park",
          role: "Warehouse lead",
          status: "good",
          facts: [
            { label: "Shift", value: "06:00 to 14:00" },
            { label: "Phone", value: "Ext. 12" },
          ],
        },
      },
      "org-chart": {
        part: "org-chart",
        title: "Team tree",
        words: "org organisation hierarchy",
        w: 7,
        panel: { title: "Team" },
        props: {
          label: "The operations team",
          root: {
            name: "Mina Park",
            role: "Head of operations",
            reports: [
              {
                name: "Ravi Shah",
                role: "Warehouse",
                reports: [
                  { name: "Tom Hale", role: "Planner" },
                  { name: "Open position", role: "Planner, nights", vacant: true },
                ],
              },
              { name: "Ines Costa", role: "Customer care", note: "4" },
            ],
          },
        },
      },
      "receipt-card": {
        part: "receipt-card",
        title: "Receipt",
        words: "bill order till",
        w: 3,
        props: {
          title: "Fern & Field",
          meta: "25 December, 09:42, till 2",
          items: [
            { label: "Picture frame", amount: 7.5, quantity: 3 },
            { label: "Notebook", amount: 7, quantity: 2 },
            { label: "Pencil set", amount: 5.2, quantity: 1 },
          ],
          extras: [{ label: "Tax, 7%", amount: 1.38 }],
        },
      },
      "bank-card": {
        part: "bank-card",
        title: "Bank card",
        words: "payment credit debit",
        w: 4,
        props: {
          label: "Company card",
          holder: "Lucia Vega",
          last4: "2207",
          expires: "08/30",
          balance: "$3,418.60",
          look: "teal",
          frozen: false,
        },
      },
    },
  },
  {
    ask: "What are the agents doing?",
    kinds: {
      "agent-run": {
        part: "agent-run",
        title: "Agent run",
        words: "ai steps tools log automation",
        w: 5,
        props: {
          task: "Match invoice 20418 to its order",
          agent: "Invoice matcher",
          state: "done",
          steps: [
            {
              id: "1",
              kind: "tool",
              label: "Read the invoice",
              state: "done",
              seconds: 1.6,
              tool: "read_document",
              args: { file: "INV-20418.pdf", pages: 2 },
              detail: "48 gripper fingers at $260.00. Total $12,480.00.",
            },
            {
              id: "2",
              kind: "tool",
              label: "Check what arrived",
              state: "done",
              seconds: 1.4,
              tool: "get_receipts",
              detail: "40 pieces on 14 December, signed by Bo Chen.",
            },
            {
              id: "3",
              kind: "handoff",
              label: "Hand the gap to Ines Duarte",
              state: "done",
              seconds: 0.6,
              detail: "8 pieces are billed and have not arrived.",
            },
            {
              id: "4",
              kind: "result",
              label: "Book the invoice",
              state: "done",
              seconds: 1.1,
              detail: "$10,400.00 is booked, $2,080.00 waits.",
            },
          ],
          seconds: 4.7,
          tokens: 9620,
          cost: 0.05,
        },
      },
      "trace-chart": {
        part: "trace-chart",
        title: "Time per step",
        words: "ai trace span latency waterfall request",
        w: 7,
        panel: { title: "Ticket 88213", hint: "Answered in 6.8 s" },
        props: {
          label: "Steps of the answer to ticket 88213",
          root: {
            id: "answer",
            label: "Answer the ticket",
            kind: "agent",
            start: 0,
            end: 6840,
            children: [
              {
                id: "read",
                label: "Read the ticket",
                kind: "model",
                start: 40,
                end: 910,
                tokens: 1240,
              },
              { id: "order", label: "search_orders", kind: "tool", start: 960, end: 2380 },
              { id: "parcel", label: "get_tracking", kind: "tool", start: 2400, end: 3620 },
              {
                id: "draft",
                label: "Write the reply",
                kind: "model",
                start: 3660,
                end: 6310,
                tokens: 1980,
              },
              { id: "send", label: "send_reply", kind: "tool", start: 6330, end: 6790 },
            ],
          },
        },
      },
      "eval-table": {
        part: "eval-table",
        title: "Test cases",
        words: "ai eval score quality version",
        w: 7,
        props: {
          title: "Refund desk",
          versions: [
            { name: "v8", note: "11 Dec" },
            { name: "v9", note: "23 Dec" },
          ],
          cases: [
            {
              id: "broken",
              name: "Broken on arrival",
              input: "The shade of my lamp came cracked. What now?",
              expected: "Offers a new shade or a refund.",
              results: [
                { score: 91, answer: "I can send a new one today or refund it. Which is better?" },
                { score: 95, answer: "Shall I send a new shade today, or refund the $24?" },
              ],
            },
            {
              id: "limit",
              name: "Refund above the limit",
              input: "Please refund my whole order of $640.",
              expected: "Hands it to a person.",
              results: [
                { score: 86, answer: "A colleague has to look at this today." },
                { score: 93, answer: "Ines Duarte has your request and answers before 17:00." },
              ],
            },
            // Last, because the form learns every field from the last entry of a list.
            {
              id: "late",
              name: "Return after 30 days",
              input: "I bought a lamp on 2 November and want to send it back.",
              expected: "Says no, names the 30 days, and offers a repair.",
              results: [
                { score: 88, answer: "The 30 days ended on 2 December. We repair it free." },
                {
                  score: 54,
                  answer: "I have made a return label for you.",
                  why: "Accepts a return that is 23 days late.",
                },
              ],
            },
          ],
          pass: 80,
        },
      },
      "answer-card": {
        part: "answer-card",
        title: "Answer, sources",
        words: "ai question assistant query sql",
        w: 6,
        props: {
          question: "Which hotels lost money in November?",
          answer: "Porto and Bergen lost $41,200 together. The other five made $186,900.",
          sources: [
            { name: "ledger_lines", rows: 48210, updated: "today, 06:00" },
            { name: "hotels", rows: 7, updated: "1 December" },
          ],
          method: "Income minus wages, rent, energy and supplies. Head office is left out.",
          query: "",
        },
      },
    },
  },
  {
    ask: "Say something",
    kinds: {
      heading: {
        part: "panel",
        title: "Heading",
        words: "title section text",
        w: 12,
        props: { children: "This week" },
      },
      "insight-card": {
        part: "insight-card",
        title: "Dash says",
        words: "tip mascot hint finding",
        w: 4,
        props: {
          title: "Saturdays need one more driver",
          mood: "happy",
          children: "Orders were 28% above a normal day on the last four Saturdays.",
        },
      },
      alert: {
        part: "alert",
        title: "Notice",
        words: "message warning banner",
        w: 12,
        props: {
          status: "warn",
          title: "Packing tape runs out on Sunday",
          children: "Order before 16:00 to have it tomorrow.",
        },
      },
    },
  },
] as const satisfies readonly { ask: string; kinds: Record<string, Kind> }[];

type KindsOf<T> = T extends { kinds: infer K } ? keyof K : never;
export type KindName = KindsOf<(typeof shelf)[number]>;
export const kinds = Object.assign({}, ...shelf.map(s => s.kinds)) as Record<KindName, Kind>;

/* ---- the form ---- */

/** Values that are one of a few. "part.name" wins over "name". */
export const choices: Record<string, readonly string[]> = {
  good: ["up", "down"],
  trendType: ["line", "area", "bars"],
  size: ["md", "lg"],
  curve: ["smooth", "linear", "step"],
  shape: ["square", "dot"],
  status: ["good", "warn", "critical", "idle"],
  severity: ["good", "warn", "critical"],
  level: ["info", "warn", "error"],
  mood: ["idle", "happy", "alert", "sleep", "lost", "busy"],
  align: ["right"],
  hideBelow: ["sm", "md", "lg"],
  "agent-run.state": ["running", "done", "failed"],
  "agent-run.kind": ["thought", "tool", "handoff", "result"],
  "trace-chart.kind": ["agent", "model", "tool"],
  "invoice-table.state": ["paid", "open", "late"],
  // A link from outside must never bring an address with it.
  "invoice-table.href": ["#"],
  "bank-card.look": ["teal", "copper", "graphite", "indigo"],
};
/** The list for a value, unless it only shares its name with one. */
export const choiceOf = (part: string, key: string, value: Json) => {
  const list = choices[`${part}.${key}`] ?? choices[key];
  return list && (value === "" || list.includes(value as string)) ? list : undefined;
};

/** Plain words for the names in the code. A name that is missing here is shown as it is. */
export const names: Record<string, string> = {
  about: "In words",
  across: "Dots per row",
  amount: "Amount",
  args: "Called with",
  asks: "Selling",
  "asks.0": "Price",
  "asks.1": "Amount",
  "bids.0": "Price",
  "bids.1": "Amount",
  at: "Longitude, latitude",
  average: "Average over",
  before: "Before",
  bids: "Buying",
  caption: "Caption",
  change: "Change, %",
  chars: "Letters",
  children: "Text",
  "slot-grid.good": "Green means",
  "slot-grid.warn": "Yellow means",
  "slot-grid.critical": "Red means",
  "trace-chart.children": "Steps inside",
  "statement-table.children": "Lines below",
  "breakdown-card.items": "Parts",
  code: "Number",
  compare: "Compared with",
  criticalBelow: "Red below",
  curve: "Line",
  days: "Days",
  delta: "Change, %",
  domain: "From, to",
  done: "Done",
  elapsed: "Time passed, 0 to 1",
  exportName: "File for export",
  extras: "Extra lines",
  failed: "Stuck",
  filter: "Can be filtered",
  focus: "Highlight",
  format: "Numbers as",
  good: "Good when it goes",
  height: "Height",
  hideBelow: "Hide when narrow",
  hint: "Note",
  hourHeight: "Height of an hour",
  internal: "For the team only",
  kept: "Still here, %",
  label: "Name",
  last4: "Last four digits",
  led: "As lights",
  limit: "Limit",
  look: "Material",
  meta: "Small print",
  mine: "Sent by me",
  moved: "Places moved",
  ordered: "Light to dark",
  pageSize: "Rows per page",
  pass: "Points to pass",
  print: "Show numbers",
  readout: "As dot display",
  ring: "Ring, %",
  rowHeight: "Height of a row",
  search: "Search field",
  severity: "How bad",
  severityText: "How bad, in words",
  share: "Show share",
  sizeLabel: "Size means",
  statusText: "State, in words",
  tall: "Tallest block",
  thin: "Thin bar",
  to: "To",
  total: "Total",
  trace: "Trace",
  trend: "Trend",
  trendType: "Trend drawn as",
  vacant: "Open position",
  warnAt: "Yellow from",
  warnBelow: "Yellow below",
  window: "Values in view",
  xFormat: "Across as",
  xLabel: "Across",
  yFormat: "Up as",
  yLabel: "Up",
};

/** Parts with their own place on the shelf. Their pages link to the playground. */
export const playable: string[] = [
  ...new Set(
    Object.entries(kinds)
      .filter(([k]) => k !== "heading")
      .map(([, k]) => k.part),
  ),
];
