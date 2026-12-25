# Cards

Finished answers to common questions.

## stat-card

**`StatCard`** One number, where it is heading, and whether that is good.

- `label: string`. Name shown on the frame and read to screen readers.
- `value: string`. The figure, already formatted.
- `unit?: string`. A unit after the figure, smaller and quieter.
- `delta?: number`. Change since the last period.
- `good?: DeltaProps["good"]`. Which direction is good news.
- `deltaSuffix?: string`
- `compare?: string`. What the change is measured against.
- `trend?: number[]`. Recent values for the small chart.
- `trendType?: "line" | "bars" | "area"`. "line" and "bars" sit beside the figure, "area" fills the bottom of the card.
- `ring?: number`. A share from 0 to 100, drawn as a ring in place of a trend.
- `icon?: React.ReactNode`. A picture for the metric, on a soft square.
- `size?: "md" | "lg"` = `"md"`. "lg" is for the one number that matters most.
- `status?: Status`. Sets the lamp and its colour.
- `readout?: boolean`. Puts the figure on a plate that keeps its width, for a number that changes all the time.

Also takes every prop of <Panel>.

## metric-rail

**`MetricRail`** A row of figures that double as tabs. Pick one and the chart below follows.

- `label: string`. Names the group for screen readers.
- `metrics: { key: K; label: string; value: string; delta?: number; good?: DeltaProps["good"]; deltaSuffix?: string; }[]`
- `value: K`. The current value.
- `onChange: (key: K) => void`. Called with the new value.
- `children: React.ReactNode`. The chart for the chosen metric.
- `className?: string`. Classes for the outer element.

## compare-card

**`CompareCard`** Two amounts that belong together, on one bar: in and out, new and returning, won and lost.

- `label: string`. Name shown on the frame and read to screen readers.
- `sides: readonly [ { label: string; value: number; note?: React.ReactNode }, { label: string; value: number; note?: React.ReactNode }, ]`. The two sides. The first one takes the main colour.
- `format?: (v: number) => string` = `v => v.toLocaleString("en-US")`. Turns a value into text.

Also takes every prop of <Panel>.

## goal-card

**`GoalCard`** Progress to a goal against the clock: how far it is, and whether that is fast enough.

- `label: string`. Name shown on the frame and read to screen readers.
- `value: number`. The current value.
- `target: number`
- `elapsed: number`. Share of the period that has passed, from 0 to 1. Sets the pace mark.
- `good?: "up" | "down"` = `"up"`. Use "down" for a budget, where getting there early is bad news.
- `format?: (v: number) => string` = `v => v.toLocaleString("en-US")`. Turns a value into text.

Also takes every prop of <Panel>.

## breakdown-card

**`BreakdownCard`** A total, what it is made of, and which part moved.

- `items: { label: string; value: number; delta?: number; color?: string }[]`. Up to six parts, in the order you want them listed.
- `format?: (v: number) => string` = `v => v.toLocaleString("en-US")`. Turns a value into text.
- `good?: DeltaProps["good"]`

Also takes every prop of <Panel>.

## quota-card

**`QuotaCard`** Limits and how close each one is.

- `items: { label: string; used: number; limit: number; note?: string }[]`. What to show, in order.
- `format?: (v: number) => string` = `v => v.toLocaleString("en-US")`. Turns a value into text.
- `warnAt?: number` = `0.8`. Shares of the limit where the bar turns amber and red.
- `criticalAt?: number` = `0.95`. Turns red from this value up.

Also takes every prop of <Panel>.

## person-card

**`PersonCard`** One person and the facts that matter here.

- `name: string`
- `role?: React.ReactNode`. Job, room, class: what this person is here.
- `src?: string`
- `status?: Status`. Sets the lamp and its colour.
- `facts?: { label: string; value: React.ReactNode }[]` = `[]`. Two to four facts.
- `children?: React.ReactNode`. A button or link below the facts.

Also takes every prop of <Panel>.

## receipt-card

**`ReceiptCard`** One order, line by line, with the total worked out from the lines.

- `title: React.ReactNode`. Customer, shop or order number.
- `items: { label: string; amount: number; quantity?: number }[]`. What to show, in order.
- `meta?: React.ReactNode`. Date, number, till: a small line under the name.
- `extras?: { label: string; amount: number }[]` = `[]`. Lines between the items and the total, such as tax or a discount.
- `totalLabel?: string` = `"Total"`
- `format?: (v: number) => string` = `v => money(v, 2)`. Turns a value into text.

Also takes every prop of <div>.

## bank-card

**`BankCard`** A payment card with its balance, last four digits and expiry.

- `label: string`. Card name or issuing bank.
- `holder: string`
- `last4: string`. Only the last four digits. Never pass a full card number to the browser.
- `expires: string`
- `balance?: string`. Balance or limit, already formatted.
- `look?: "teal" | "copper" | "graphite" | "indigo"` = `"teal"`
- `frozen?: boolean`. Greys the card out and says so.

Also takes every prop of <div>.

## vitals-card

**`VitalsCard`** A bedside monitor for one patient.

- `patient: string`
- `bed: string`. Bed or room.
- `status: Status`. Sets the lamp and its colour.
- `trace: number[]`. Points of the heart trace, oldest first, from 0 to 100.
- `readings: { label: string; value: string; unit: string; status?: Status }[]`

Also takes every prop of <Panel>.

## incident-card

**`IncidentCard`** An open incident: what is broken, for how long, who works on it and what changed last.

- `code: string`
- `title: string`. The heading.
- `severity: Exclude<Status, "idle">`
- `severityText: string`. Names the severity in your own scale, such as "SEV 1".
- `impact: string`. What users notice.
- `duration: string`. Time since it began, already formatted.
- `responders: string[]`
- `updates: ActivityFeedProps["items"]`

Also takes every prop of <Panel>.

## route-card

**`RouteCard`** One journey: where it started, where it is now and when it should arrive.

- `code: string`. Shipment, trip or flight number.
- `from: { place: string; time: string }`
- `to: { place: string; time: string }`
- `progress: number`. How far along, from 0 to 1.
- `status: Status`. Sets the lamp and its colour.
- `statusText: string`. Says what the status means, such as "On time" or "2 h late".
- `note?: string`. Vehicle, carrier or load.

Also takes every prop of <div>.

## insight-card

**`InsightCard`** One finding in a sentence, with what to do about it. Use it once on a page.

- `title: React.ReactNode`. The finding, in one plain sentence.
- `mood?: "idle" | "happy" | "alert" | "busy" | "sleep" | "lost"` = `"idle"`. Picks the icon: "happy" for good news, "alert" for a warning, "idle" for a remark.
- `action?: React.ReactNode`. What to do about it.

Also takes every prop of <div>.

## activity-feed

**`ActivityFeed`** What happened, newest first, along a line.

- `items: { time: string; title: React.ReactNode; note?: React.ReactNode; status?: Status; }[]`. What to show, in order.

Also takes every prop of <ol>.

## leaderboard

**`Leaderboard`** Who is ahead, who is climbing, and who is still short of target.

- `items: { name: string; note?: string; value: number; target?: number; moved?: number; }[]`. Best first.
- `format?: (v: number) => string` = `v => v.toLocaleString("en-US")`. Turns a value into text.

Also takes every prop of <ol>.

## checklist

**`Checklist`** Things to do, with a ring that fills up as they get done.

- `label: string`. Name shown on the frame and read to screen readers.
- `tasks: Task[]`
- `onChange?: (tasks: Task[]) => void`. Called with every task after one is ticked. Without it the list keeps its own state.

Also takes every prop of <Panel>.

## agenda

**`Agenda`** One day by the hour. Events at the same time sit side by side.

- `from: number`. First and last hour shown, on a 24-hour clock.
- `to: number`
- `events: { label: string; start: number; end: number; note?: string; color?: string }[]`. `start` and `end` are hours, so 9.5 is half past nine.
- `now?: number`. Draws a line at the current time.
- `hourHeight?: number` = `44`. Pixels per hour.

Also takes every prop of <div>.

## steps

**`Steps`** Where something is in a fixed sequence: an order, a release, an application.

- `steps: { label: string; note?: string }[]`
- `current: number`. Index of the step in progress. Use steps.length when all are done.
- `failed?: boolean`. Mark the current step as failed.

Also takes every prop of <ol>.
