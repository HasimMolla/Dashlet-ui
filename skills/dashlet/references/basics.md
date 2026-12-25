# Basics

The card everything sits in, and small parts that show one reading.

## panel

**`Panel`** The base of every card. It comes in twelve card styles, so two dashboards never have to look the same. Any chart inside gets a button that shows its numbers.

- `title?: React.ReactNode`. The heading.
- `hint?: React.ReactNode`. Quiet context after the title: a unit, a period, a count.
- `action?: React.ReactNode`. Controls at the right of the title.
- `footer?: React.ReactNode`. A line under the content.
- `look?: CardLook`. Card style for this one panel. To set it for a whole screen, put data-cards on a wrapper.
- `flush?: boolean`. No padding around the content, for tables, maps and full-bleed charts.
- `bodyClassName?: string`. Classes for the box around the content.

Also takes every prop of <section>.

## delta

**`Delta`** A change since the last period. The colour says whether it is good news; bad news also has a frame around the arrow.

- `value: number`. Change since the last period. The sign sets the arrow.
- `good?: "up" | "down" | "neither"` = `"up"`. Which direction is good news. Use "down" for churn, cost or latency, "neither" when it is only a fact.
- `suffix?: string` = `"%"`. Text after the number.
- `digits?: number` = `1`

Also takes every prop of <span>.

## sparkline

**`Sparkline`** A word-sized trend. Decorative by default: print the number beside it.

- `values: number[]`
- `type?: "line" | "bars"` = `"line"`. "bars" suits counts per period; "line" suits a level that moves.
- `color?: string` = `"var(--chart-1)"`. Any CSS colour.
- `fill?: boolean`. Shade the area below the line.
- `wash?: boolean`. A fading area from edge to edge, for the bottom of a card.

Also takes every prop of <svg>.

## lamp

**`Lamp`** A status light: circle, triangle, diamond or empty ring.

- `status: Status`. Each status has its own shape, so it still reads without colour.
- `live?: boolean`. Pulse, for something that is happening right now.
- `children?: React.ReactNode`. Text beside the lamp. Without it, the status word is read aloud.

Also takes every prop of <span>.

## gauge

**`Gauge`** One reading on its scale, for a pressure, a load or a score. Zones show where it should be.

- `label: string`. Names the gauge for screen readers.
- `value: number`. The current value.
- `min?: number` = `0`. Lowest value.
- `max?: number` = `100`. Highest value.
- `zones?: { to: number; color: string }[]`. Coloured bands around the rim, each running up to `to`. The one with the value stands out.
- `format?: (v: number) => string` = `v => String(v)`. Formats the reading in the middle and both ends of the scale.
- `caption?: string`. Unit or note under the reading.

Also takes every prop of <div>.

## tick-meter

**`TickMeter`** How full something is, on a fine scale: storage, seats, a price between two limits.

- `label: string`. Names the meter for screen readers.
- `value: number`. The current value.
- `max?: number` = `100`. Highest value.
- `target?: number`. Marks a goal on the scale.
- `warnAt?: number` = `Infinity`. Values from which the meter turns amber, then red.
- `criticalAt?: number` = `Infinity`. Turns red from this value up.
- `color?: string`. Any CSS colour. Overrides the thresholds.
- `valueText?: string`. Reads the value aloud with its unit.

Also takes every prop of <div>.

## tank

**`Tank`** A level that people compare side by side: stock in each depot, fuel, a battery.

- `label: string`. Printed under the level and read aloud.
- `value: number`. The current value.
- `max?: number` = `100`. Highest value.
- `format?: (v: number) => string` = `v => `${v}%``. Turns a value into text.
- `warnBelow?: number` = `-Infinity`. Turn amber, then red, when the level drops to these values.
- `criticalBelow?: number` = `-Infinity`. Turns red below this value.
- `color?: string`. Any CSS colour. Overrides the thresholds.

Also takes every prop of <div>.

## readout

**`DotText`** One line of text that takes its size from the height you give it. Give the text to screen readers yourself.

- `text: string`
- `even?: boolean`. Keeps the digits as wide as each other in fonts that are not monospaced.

Also takes every prop of <svg>.

**`Readout`** A figure on a quiet plate that keeps its width while it changes: a clock, a queue, a counter on a wall screen.

- `value: string`. The current value.
- `label?: string`. What the number is, for screen readers.
- `chars?: number` = `0`. Pad to this many characters so the display does not change width.
- `dotClassName?: string`. Height and other classes for the text.

Also takes every prop of <div>.

## ticker-tape

**`TickerTape`** One line of short messages that passes by: prices, rates, the state of each site. It stops while the pointer is on it.

- `label: string`. Names the tape for screen readers.
- `items: string[]`. Short messages. What follows ↑ or ↓ is coloured as good or bad news.

Also takes every prop of <div>.

## mascot

**`Mascot`** Dash, a bar chart that grew legs. It blinks, looks at the pointer, and jumps and puts on a hat when poked. It takes the colour of the theme, or set --mascot.

- `mood?: Mood` = `"idle"`
- `outfit?: Outfit`. What it wears. Every poke puts on the next hat.
- `running?: boolean`. Legs and bars move, for when something carries it along.
- `still?: boolean`. No blinking, no looking around: for logos.

Also takes every prop of <svg>.

## mascot-run

**`MascotRun`** Dash runs along the top edge of whatever you put inside, jumps from one to the next, and comes over when you point at one. It stands still for people who asked for less motion.

- `size?: number` = `42`. Width of the mascot in pixels. Multiples of 14 stay sharp.
- `outfit?: MascotProps["outfit"]`

Also takes every prop of <div>.
