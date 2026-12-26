# Tables

Rows to search, sort, compare and move.

## data-table

**`DataTable`** Search, sort, filter, pick, page and export, for rows that are already in the browser. For very large sets, page on the server and pass one page at a time.

- `label: string`. Names the table for screen readers.
- `columns: Column<T>[]`. The columns, from left to right.
- `rows: T[]`. The rows, from top to bottom.
- `search?: string`. Placeholder for the search field. Leave out to hide it.
- `pageSize?: number` = `10`
- `sort?: { key: keyof T & string; down?: boolean }`
- `bulk?: (picked: T[], clear: () => void) => React.ReactNode`. Adds checkboxes, and shows these actions while rows are picked.
- `onRowClick?: (row: T) => void`
- `exportName?: string`. Adds a CSV button. The file gets this name.
- `className?: string`. Classes for the outer element.

## statement-table

**`StatementTable`** Profit and loss, or any report with lines inside lines.

- `label: string`. Names the table for screen readers.
- `columns: string[]`. The columns, from left to right.
- `rows: StatementRow[]`. The rows, from top to bottom.
- `format?: (v: number) => string` = `money`. Turns a value into text.
- `className?: string`. Classes for the outer element.

## ledger

**`Ledger`** Money in and out, grouped by day, with each day's closing balance.

- `entries: { id: string; date: string; label: string; note?: string; amount: number; icon?: React.ReactNode; pending?: boolean; }[]`. Newest first. Money in is positive, money out is negative.
- `balance?: number`. Balance after the newest entry. Adds a closing balance to each day.
- `format?: (v: number) => string` = `v => money(v, 2)`. Turns a value into text.

Also takes every prop of <div>.

## cohort-table

**`CohortTable`** How many of each starting group are still around, month after month.

- `label: string`. Names the table for screen readers.
- `cohorts: { label: string; size: number; kept: number[] }[]`. One row per starting group. `kept` is the percent still active in each period.
- `period?: (i: number) => string` = `i => `M${i}``. Heading of a period column, given its index.
- `color?: string`. Any CSS colour. Defaults to the first chart colour.

Also takes every prop of <div>.

## order-book

**`OrderBook`** Live buy and sell interest. The bars show depth: everything up to that price.

- `bids: Level[]`. Buyers and sellers, best price first.
- `asks: Level[]`
- `digits?: number` = `2`. Decimals in the price.

Also takes every prop of <div>.

## log-table

**`LogTable`** Log lines that stay pinned to the newest until you scroll up to read.

- `entries: LogEntry[]`. Oldest first, as they arrive.
- `height?: number` = `260`. Height in pixels.
- `className?: string`. Classes for the outer element.

## board

**`Board`** A pipeline. Drag cards between columns, or use the move button from the keyboard or a phone.

- `columns: { id: string; label: string; color?: string }[]`. The columns, from left to right.
- `cards: BoardCard[]`
- `onMove?: (id: string, column: string) => void`. Called when a card changes column. Without it the board keeps its own state.
- `format?: (v: number) => string` = `compact`. Formats card values and column totals.
- `className?: string`. Classes for the outer element.

## slot-grid

**`SlotGrid`** Every bed, seat, bay or server at once.

- `groups: { label: string; slots: Slot[] }[]`. Wards, floors, racks or zones.
- `words: Partial<Record<Status, string>>`. What each status means here, such as { good: "Free", warn: "Cleaning" }.
- `onSelect?: (slot: Slot) => void`
- `className?: string`. Classes for the outer element.

## month-calendar

**`MonthCalendar`** A month with what happens on each day. Where there is little room, the days keep a mark and the list stands below.

- `events: CalendarEvent[]`
- `today: string`. Today as YYYY-MM-DD. The calendar opens on this month.
- `onOpen?: (event: CalendarEvent) => void`
- `onAdd?: (day: string) => void`. Shows a button that adds something on the chosen day.

Also takes every prop of <section>.

## org-chart

**`OrgChart`** Who works with whom, from the top down. Scrolls sideways when a team is wide.

- `label: string`. Names the chart for screen readers.
- `root: OrgNode`

Also takes every prop of <div>.

## departure-board

**`DepartureBoard`** A station board for trips, gates, orders or queues. Best on a wall screen.

- `label: string`. Names the board for screen readers.
- `columns: { label: string; chars: number }[]`. Column headings and their width in characters.
- `rows: string[][]`. Text per column. Anything longer than the column is cut.

Also takes every prop of <div>.

## thread

**`Thread`** A conversation, oldest first. Notes for the team look different from what the customer sees.

- `label: string`. Names the conversation for screen readers.
- `messages: Message[]`

Also takes every prop of <ol>.
