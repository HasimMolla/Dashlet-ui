# Charts

Plain SVG. Each one works with arrow keys and turns into a table.

## area-chart

**`AreaChart`** A level over time. Only the first series is filled, so the others stay readable.

- `label: string`. Names the chart for screen readers and titles its table.
- `data: T[]`. What to plot, one entry per row.
- `x: keyof T & string`. Field to use along the horizontal axis.
- `series: Series[]`. The fields to draw, each with a label.
- `stacked?: boolean`. Stack the series, so the top edge is the total.
- `curve?: Curve` = `"smooth"`. How points are joined. “linear” and “step” draw exactly what was measured.
- `height?: number`. Height in pixels.
- `format?: (v: number) => string`. Formats values on the axis, in the reading tag and in the table.
- `axisFormat?: (v: number) => string`. Shorter format for the axis only.
- `reference?: { value: number; label: string }`. A dashed line for a target, limit or average.
- `domain?: [number, number]`. Fix the vertical range. By default it covers the data and includes zero.
- `legend?: boolean`. Show the legend. Defaults to on when there is more than one series.
- `axis?: boolean`. Hide the value axis when the numbers are printed elsewhere.
- `grid?: boolean`. Hide the gridlines.
- `className?: string`. Classes for the outer element.

## line-chart

**`LineChart`** Several series over the same axis. Use `focus` when one of them is the story.

- `label: string`. Names the chart for screen readers and titles its table.
- `data: T[]`. What to plot, one entry per row.
- `x: keyof T & string`. Field to use along the horizontal axis.
- `series: Series[]`. The fields to draw, each with a label.
- `curve?: Curve` = `"smooth"`. How points are joined. “linear” and “step” draw exactly what was measured.
- `focus?: string`. Keep this series in colour and turn the others grey.
- `height?: number`. Height in pixels.
- `format?: (v: number) => string`. Formats values on the axis, in the reading tag and in the table.
- `axisFormat?: (v: number) => string`. Shorter format for the axis only.
- `reference?: { value: number; label: string }`. A dashed line for a target, limit or average.
- `domain?: [number, number]`. Fix the vertical range. By default it covers the data and includes zero.
- `legend?: boolean`. Show the legend. Defaults to on when there is more than one series.
- `axis?: boolean`. Hide the value axis when the numbers are printed elsewhere.
- `grid?: boolean`. Hide the gridlines.
- `className?: string`. Classes for the outer element.

## bar-chart

**`BarChart`** Amounts per period or category: grouped, stacked, or below zero.

- `label: string`. Names the chart for screen readers and titles its table.
- `data: T[]`. What to plot, one entry per row.
- `x: keyof T & string`. Field to use along the horizontal axis.
- `series: Series[]`. The fields to draw, each with a label.
- `stacked?: boolean`. Stack the series in one column instead of placing them side by side.
- `led?: boolean`. Draw columns as lit cells, like a level meter. Heights stay exact.
- `highlight?: (row: T, index: number) => boolean`. Keep matching columns in colour and dim the rest.
- `labels?: boolean`. Print the value on each cap. Only for a handful of columns.
- `height?: number`. Height in pixels.
- `format?: (v: number) => string`. Formats values on the axis, in the reading tag and in the table.
- `axisFormat?: (v: number) => string`. Shorter format for the axis only.
- `reference?: { value: number; label: string }`. A dashed line for a target, limit or average.
- `domain?: [number, number]`. Fix the vertical range. By default it covers the data and includes zero.
- `legend?: boolean`. Show the legend. Defaults to on when there is more than one series.
- `axis?: boolean`. Hide the value axis when the numbers are printed elsewhere.
- `grid?: boolean`. Hide the gridlines.
- `className?: string`. Classes for the outer element.

## block-chart

**`BlockChart`** Bars as solid blocks on a floor. For a headline comparison; with one row, the figures are printed in front.

- `label: string`. Names the chart for screen readers and titles its table.
- `columns: string[]`. Names along the front, left to right. Eight at most.
- `rows: { label: string; values: number[]; color?: string }[]`. One row of blocks each, from front to back. One row makes a plain bar chart.
- `format?: (v: number) => string` = `v => v.toLocaleString("en-US")`. Turns a value into text.
- `tall?: number` = `4`. Height of the tallest block, in blocks.
- `className?: string`. Classes for the outer element.

## pixel-chart

**`PixelChart`** Columns of small pixels, lit from the bottom. Values are rounded to one pixel; the exact ones show on hover.

- `label: string`. Names the chart for screen readers and titles its table.
- `data: { label: string; value: number; color?: string }[]`. What to plot, one entry per row.
- `format?: (v: number) => string` = `v => v.toLocaleString("en-US")`. Turns a value into text.
- `rows?: number` = `10`. Pixels in a full column.
- `max?: number` = `Math.max(...data.map(d => d.value))`. The value of a full column. Defaults to the largest one.
- `shape?: "square" | "dot"` = `"square"`. "dot" for round pixels.
- `color?: string` = `"var(--chart-1)"`. Any CSS colour.
- `className?: string`. Classes for the outer element.

## dot-chart

**`DotChart`** A share of a hundred people, seats or orders, drawn as that many dots.

- `label: string`. Names the chart for screen readers and titles its table.
- `data: { label: string; value: number; color?: string }[]`. Up to six groups.
- `format?: (v: number) => string` = `v => v.toLocaleString("en-US")`. Turns a value into text.
- `dots?: number` = `100`. How many dots to share out. With 100, one dot is one percent.
- `across?: number` = `10`. Dots in one row.
- `shape?: "dot" | "square"` = `"dot"`
- `className?: string`. Classes for the outer element.

## day-dial

**`DayDial`** A day as a clock with 24 hours. Midnight is at the top, and longer rays are larger values.

- `label: string`. Names the chart for screen readers and titles its table.
- `values: number[]`. One value per hour, starting at midnight.
- `format?: (v: number) => string` = `v => v.toLocaleString("en-US")`. Turns a value into text.
- `now?: number`. The hour to point at, such as 14.5 for half past two.
- `night?: readonly [number, number]` = `[18, 6]`. Hours to shade as night: from, to.
- `caption?: string`. A line under the figure in the middle.
- `color?: string` = `"var(--chart-1)"`. Any CSS colour.
- `className?: string`. Classes for the outer element.

## live-chart

**`LiveChart`** A trace on a scope for readings that arrive every second.

- `label: string`. Names the chart for screen readers.
- `values: number[]`. Readings so far, oldest first. Add to the end to move the trace.
- `window?: number` = `60`. How many readings fit across the screen.
- `domain?: [number, number]` = `[0, 100]`
- `format?: (v: number) => string` = `String`. Turns a value into text.
- `limit?: number`. Readings above this turn the trace red.
- `height?: number` = `160`. Height in pixels.

Also takes every prop of <div>.

## candlestick-chart

**`CandlestickChart`** Price action with volume. Rising candles are hollow, falling ones are solid.

- `data: Candle[]`. What to plot, one entry per row.
- `label: string`. Names the chart for screen readers and titles its table.
- `average?: number`. Length of the moving average line, in candles.
- `height?: number` = `320`. Height in pixels.
- `format?: (v: number) => string`. Formats values on the axis, in the reading tag and in the table.
- `axisFormat?: (v: number) => string`. Shorter format for the axis only.
- `className?: string`. Classes for the outer element.

## waterfall-chart

**`WaterfallChart`** How an opening figure became a closing one, change by change.

- `data: WaterfallStep[]`. What to plot, one entry per row.
- `label: string`. Names the chart for screen readers and titles its table.
- `height?: number`. Height in pixels.
- `format?: (v: number) => string` = `String`. Formats values on the axis, in the reading tag and in the table.
- `axisFormat?: (v: number) => string`. Shorter format for the axis only.
- `className?: string`. Classes for the outer element.

## donut-chart

**`DonutChart`** Parts of one whole, with the figures beside it so nobody has to judge angles.

- `label: string`. Names the chart for screen readers and titles its table.
- `data: Part[]`. Six slices at most; the smallest are folded into "Other".
- `format?: (v: number) => string` = `v => v.toLocaleString("en-US")`. Turns a value into text.
- `caption?: string` = `"Total"`. Text under the total in the middle.
- `className?: string`. Classes for the outer element.

## segment-bar

**`SegmentBar`** One whole split into parts, on one line.

- `label: string`. Names the chart for screen readers and titles its table.
- `data: Part[]`. Six parts at most; the smallest are folded into "Other".
- `format?: (v: number) => string` = `v => v.toLocaleString("en-US")`. Turns a value into text.
- `thin?: boolean`. A slim bar with no figures or legend, for use above a list.
- `ordered?: boolean`. Keep the given order, for stages or grades.
- `className?: string`. Classes for the outer element.

## bar-list

**`BarList`** A ranked list: top pages, best sellers, biggest accounts.

- `items: { label: string; value: number; href?: string; icon?: React.ReactNode; }[]`. What to show, in order.
- `format?: (v: number) => string` = `v => v.toLocaleString("en-US")`. Turns a value into text.
- `color?: string` = `"var(--chart-1)"`. Any CSS colour. One hue, because length already shows the amount.
- `share?: boolean`. Print each item's share of the total as well.

Also takes every prop of <ul>.

## bullet-chart

**`BulletChart`** Actual against target, many rows at a time, in the space of a list.

- `items: { label: string; value: number; target: number; max?: number; ranges?: [number, number]; note?: string; }[]`. What to show, in order.
- `format?: (v: number) => string` = `String`. Turns a value into text.

Also takes every prop of <div>.

## funnel-chart

**`FunnelChart`** How many make it through each stage, and where the rest are lost.

- `label: string`. Names the chart for screen readers and titles its table.
- `data: { label: string; value: number }[]`. Stages in order. Each value is the number that reached that stage.
- `format?: (v: number) => string` = `v => v.toLocaleString("en-US")`. Turns a value into text.
- `height?: number` = `200`. Height in pixels.
- `className?: string`. Classes for the outer element.

## heatmap

**`ShadeKey`** The "less to more" key shared by every heatmap.

**`Heatmap`** Two categories against each other, such as weekday by hour.

- `label: string`. Names the chart for screen readers and titles its table.
- `rows: string[]`. Row names, top to bottom.
- `columns: string[]`. Column names, left to right.
- `values: (number | null)[][]`. values[row][column]. Use null where there is no data.
- `format?: (v: number) => string` = `v => v.toLocaleString("en-US")`. Turns a value into text.
- `color?: string` = `"var(--chart-1)"`. Any CSS colour for the high end.
- `print?: boolean`. Print the value in each cell. Best under about ten columns.
- `rowHeight?: number` = `22`. Height of one row in pixels.
- `className?: string`. Classes for the outer element.

## calendar-heatmap

**`CalendarHeatmap`** A year of days. Dots grow as well as darken, so it reads without colour.

- `label: string`. Names the chart for screen readers and titles its table.
- `start: string`. Date of the first value, as YYYY-MM-DD.
- `values: number[]`. One value per day, in order.
- `format?: (v: number) => string` = `v => v.toLocaleString("en-US")`. Turns a value into text.
- `color?: string` = `"var(--chart-1)"`. Any CSS colour for the high end.
- `className?: string`. Classes for the outer element.

## scatter-chart

**`ScatterChart`** Two measures against each other. Points to the nearest dot, so small ones are easy to read.

- `label: string`. Names the chart for screen readers and titles its table.
- `data: ScatterPoint[]`. What to plot, one entry per row.
- `xLabel: string`
- `yLabel: string`
- `sizeLabel?: string` = `"Size"`. What the bubble size means.
- `xFormat?: (v: number) => string` = `String`
- `yFormat?: (v: number) => string` = `String`
- `split?: { x: number; y: number }`. Lines that split the plot into four quadrants.
- `height?: number` = `280`. Height in pixels.
- `className?: string`. Classes for the outer element.

## radar-chart

**`RadarChart`** A profile across several scores that share one scale.

- `label: string`. Names the chart for screen readers and titles its table.
- `data: T[]`. One row per spoke. Five to eight spokes read best.
- `series: Series[]`. One shape per series. Two at most, so neither hides.
- `max?: number` = `100`. Value at the outer ring.
- `format?: (v: number) => string` = `String`. Turns a value into text.
- `className?: string`. Classes for the outer element.

## treemap

**`Treemap`** Many parts of one whole, sized by share.

- `label: string`. Names the chart for screen readers and titles its table.
- `data: { label: string; value: number; change?: number }[]`. Area shows `value`. `change` tints the tile green or red. Without it, bigger tiles are darker.
- `format?: (v: number) => string` = `v => v.toLocaleString("en-US")`. Turns a value into text.
- `height?: number` = `260`. Height in pixels.
- `className?: string`. Classes for the outer element.

## sankey-chart

**`SankeyChart`** Where an amount comes from and where it ends up.

- `label: string`. Names the chart for screen readers and titles its table.
- `nodes: { id: string; label: string; color?: string }[]`. Stages, listed in the order they stack from the top.
- `links: { from: string; to: string; value: number }[]`. Amounts that move between them. Loops are not supported.
- `format?: (v: number) => string` = `v => v.toLocaleString("en-US")`. Turns a value into text.
- `height?: number` = `300`. Height in pixels.
- `className?: string`. Classes for the outer element.

## dot-map

**`DotMap`** A dot-matrix world with places, sizes and routes. No tiles, no API key.

- `label: string`. Names the map for screen readers and titles its table.
- `points: { label: string; at: LngLat; value?: number; status?: Status }[]`. Places, as longitude then latitude.
- `routes?: { label: string; from: LngLat; to: LngLat; progress?: number; status?: Status }[]` = `[]`. Curved lines between places. `progress` puts a marker along the way, from 0 to 1.
- `format?: (v: number) => string` = `v => v.toLocaleString("en-US")`. Turns a value into text.
- `bounds?: [number, number, number, number]` = `[-169, -56, 177, 78]`. Crop to [west, south, east, north] in degrees.
- `className?: string`. Classes for the outer element.

## timeline-chart

**`TimelineChart`** Work laid out on a ruler: project plans, theatre lists, shift rotas.

- `label: string`. Names the chart for screen readers and titles its table.
- `rows: { label: string; items: { label: string; start: number; end: number; color?: string; done?: number; }[]; }[]`. One lane per row. `start` and `end` use the same units as `domain`.
- `domain: [number, number]`. First and last value on the ruler.
- `marks: { at: number; label: string }[]`. Major marks on the ruler.
- `now?: number`. Draws the needle at the current moment.
- `format?: (v: number) => string` = `String`. Formats a start or end for the tooltip and the table.
- `className?: string`. Classes for the outer element.

## uptime-strip

**`UptimeStrip`** Service history, one bar per day. Bad days are shorter as well as redder.

- `label: string`. Names the strip for screen readers.
- `days: { label: string; status: Status; note?: string }[]`. One entry per day or hour, oldest first. `note` appears on hover.

Also takes every prop of <div>.

## rank-chart

**`RankChart`** Who overtook whom. Point at a line to follow it.

- `label: string`. Names the chart for screen readers and titles its table.
- `periods: string[]`. Period names, left to right.
- `items: { label: string; ranks: number[]; color?: string }[]`. Each item's position in every period, 1 being the top.
- `focus?: string`. Item shown in colour until another is pointed at.
- `className?: string`. Classes for the outer element.

## chart

**`ChartView`** Wraps any chart with its table twin. Screen readers always get the table; everyone else can switch to it from the panel header.

**`Tip`** The reading tag. Flips to the other side when it would leave the chart.

**`Plot`** The shared base of every chart with an x and a y: ruler, gridlines, needle, reading tag, keyboard control and table twin. Draw the marks as a child.

- `label: string`. Names the chart for screen readers and titles its table.
- `data: T[]`. What to plot, one entry per row.
- `x: keyof T & string`. Field to use along the horizontal axis.
- `series: Series[]`. The fields to draw, each with a label.
- `children: (c: PlotContext) => React.ReactNode`
- `height?: number` = `220`. Height in pixels.
- `format?: (v: number) => string` = `v => v.toLocaleString("en-US")`. Formats values on the axis, in the reading tag and in the table.
- `axisFormat?: (v: number) => string` = `format`. Shorter format for the axis only.
- `reference?: { value: number; label: string }`. A dashed line for a target, limit or average.
- `domain?: [number, number]`. Fix the vertical range. By default it covers the data and includes zero.
- `legend?: boolean` = `series.length > 1`. Show the legend. Defaults to on when there is more than one series.
- `axis?: boolean` = `true`. Hide the value axis when the numbers are printed elsewhere.
- `grid?: boolean` = `true`. Hide the gridlines.
- `className?: string`. Classes for the outer element.
- `tag?: number`. Marks one value on the axis, such as the latest price.
- `total?: boolean` = `false`. Series are stacked: size the axis to their sum and read out the total.
- `band?: boolean` = `false`. Centre marks in equal bands (bars) instead of edge to edge (lines).

## iso

**`Iso`** Blocks in space, drawn as plain SVG. Give it boxes and it works out what covers what. Colours follow the theme, so the same scene works on white and on black.

- `boxes: Box[]`
- `pad?: number` = `0.5`. Space around the drawing, in scene units.
- `frame?: readonly [Vec, Vec]`. Fix the drawn area, so it does not move when boxes change height: two opposite corners in space.

Also takes every prop of <svg>.

**`IsoBox`** One block. Iso places these for you.
