# Controls

Buttons, fields, pickers and switches.

## button

**`Button`** A key lit from above, with a thin ring. It gives a little when pressed.

- `variant?: "primary" | "secondary" | "soft" | "ghost" | "danger"`
- `size?: "sm" | "md" | "lg" | "icon" | "icon-sm"`. How big it is.
- `loading?: boolean`. Shows a spinner and blocks clicks. The label stays, so the width does not jump.

Also takes every prop of <button>.

## segmented

**`Segmented`** A row of linked keys where one stays down. Built on radio buttons, so arrow keys work.

- `label: string`. Names the group for screen readers.
- `options: readonly (T | { value: T; label: React.ReactNode })[]`. The choices.
- `value: T`. The current value.
- `onChange: (value: T) => void`. Called with the new value.
- `size?: "sm" | "md"` = `"sm"`. How big it is.
- `className?: string`. Classes for the outer element.

## switch

**`Switch`** On or off, applied right away. A native checkbox underneath.

- `label?: React.ReactNode`. Text beside the switch. Leave it out only if you pass aria-label.

Also takes every prop of <input>.

## checkbox

**`Checkbox`** A native checkbox, drawn to match.

- `label?: React.ReactNode`. Text beside the box. Leave it out only if you pass aria-label.
- `indeterminate?: boolean` = `false`. Part of a group is checked.

Also takes every prop of <input>.

## slider

**`Slider`** Pick a value on a track with ten marks. A native range input, so keys and touch work.

- `label: string`. Shown above the track and read aloud.
- `valueText?: string`. The current value as text, shown at the right.

Also takes every prop of <input>.

## knob

**`Knob`** A rotary dial. Drag it up or down, or use the arrow keys.

- `label: string`. Printed under the knob and read aloud.
- `value: number`. The current value.
- `onChange: (value: number) => void`. Called with the new value.
- `min?: number` = `0`. Lowest value.
- `max?: number` = `100`. Highest value.
- `step?: number` = `1`. Smallest change.
- `marks?: string[]`. Named positions, such as ["1D", "1W", "1M"]. The value is then the index.
- `format?: (v: number) => string` = `String`. Turns a value into text.
- `className?: string`. Classes for the outer element.

## input

**`Input`** A recessed text field with its label, help and error in one piece.

- `label?: React.ReactNode`. Shown above the field. Leave it out only if you pass aria-label.
- `hint?: React.ReactNode`. Help under the field.
- `error?: React.ReactNode`. Replaces the hint and marks the field as invalid.
- `before?: React.ReactNode`. An icon or unit inside the field, at the start or the end.
- `after?: React.ReactNode`

Also takes every prop of <input>.

## password-input

**`PasswordInput`** A password field that can be shown, with an optional strength meter.

- `meter?: boolean`. Shows a length meter for new passwords.

## select

**`Select`** A native select, so phones show their own picker and typing jumps to an option.

- `label: string`. Read aloud, and shown above the field unless `inline` is set.
- `options: readonly (string | { value: string; label: string })[]`. The choices.
- `inline?: boolean`. Put the label inside, in front of the value. Suits toolbars.
- `size?: "sm" | "md"` = `"md"`. How big it is.

Also takes every prop of <select>.

## date-range

**`DateRange`** Common periods first, exact dates below.

- `value: Range`. The current value.
- `onChange: (value: Range) => void`. Called with the new value.
- `today?: string` = `iso(new Date())`. The day presets count back from. Defaults to today in UTC.
- `align?: "start" | "end"` = `"end"`. Which edge of the button the panel lines up with.
- `size?: "sm" | "md"` = `"sm"`. How big it is.

## filter-bar

**`FilterBar`** Filters that say what they are doing: each button names its current choice.

- `filters: { key: string; label: string; options: string[] }[]`. The filters to offer, each with its options.
- `value: Record<string, string[]>`. Picked options per filter key. An empty or missing list means everything.
- `onChange: (value: Record<string, string[]>) => void`. Called with the new value.
- `className?: string`. Classes for the outer element.

## tabs

**`Tabs`** Views that share one place. The open tab is marked by a lit bar.

- `label: string`. Names the tab list for screen readers.
- `tabs: { id: string; label: React.ReactNode; count?: number; content: React.ReactNode }[]`
- `defaultTab?: string` = `tabs[0].id`. Tab open at first.
- `className?: string`. Classes for the outer element.

## menu

**`Menu`** Actions behind a button. Up and Down move between them.

- `items: ( | { label: string; icon?: React.ReactNode; hint?: string; onSelect?: () => void; href?: string; danger?: boolean; disabled?: boolean; } | "divider" )[]`. What to show, in order.
- `header?: React.ReactNode`. Text above the actions, for example who is signed in.

Also takes every prop of <Popover>.

## popover

**`Popover`** A button with a floating panel. The browser handles Escape, outside clicks and stacking.

- `button: React.ReactNode`. What the button shows.
- `children: React.ReactNode | ((close: () => void) => React.ReactNode)`. Panel content. Pass a function to receive a close handler.
- `align?: "start" | "end"` = `"start"`. Edge of the button to line up with.
- `panelClassName?: string`. Classes for the panel that opens.

## command-menu

**`CommandMenu`** Jump to any page, record or action by typing.

- `open: boolean`. Whether it is showing.
- `onOpenChange: (open: boolean) => void`
- `groups: { label: string; items: Command[] }[]`
- `placeholder?: string` = `"Search or jump to…"`
- `shortcut?: boolean` = `true`. Open with Cmd+K, Ctrl+K or a slash from anywhere on the page.

## textarea

**`Textarea`** A field for several lines that grows with the text. With maxLength it counts the characters.

- `label?: React.ReactNode`. Shown above the field. Leave it out only if you pass aria-label.
- `hint?: React.ReactNode`. Help under the field.
- `error?: React.ReactNode`. Replaces the hint and marks the field as invalid.
- `maxRows?: number` = `10`. Lines it can grow to before it scrolls. It starts with `rows` lines.

Also takes every prop of <textarea>.

## number-field

**`NumberField`** A number to type or to step. Hold a button to go faster; the arrow keys work as well.

- `value: number`. The current value.
- `onChange: (value: number) => void`. Called while someone types or steps, always with a number inside the limits.
- `label?: React.ReactNode`. Shown above the field. Leave it out only if you pass aria-label.
- `hint?: React.ReactNode`. Help under the field.
- `error?: React.ReactNode`. Replaces the hint and marks the field as invalid.
- `min?: number` = `-Infinity`. Lowest value.
- `max?: number` = `Infinity`. Highest value.
- `step?: number` = `1`. What one press adds. Its decimals are the ones the field keeps.
- `unit?: React.ReactNode`. Shown after the number: a currency, a weight, a time.

Also takes every prop of <input>.

## multi-select

**`MultiSelect`** Several choices from a long list. Type to search, Enter to add, Backspace to take the last one off.

- `label: string`. Shown above the field.
- `options: readonly (string | { value: string; label: string; hint?: string })[]`. The choices. A hint is shown at the right and is searched as well.
- `value: string[]`. The chosen values, in the order they were chosen.
- `onChange: (value: string[]) => void`. Called with the new value.
- `hint?: React.ReactNode`. Help under the field.
- `error?: React.ReactNode`. Replaces the hint and marks the field as invalid.
- `limit?: number` = `Infinity`. The most that can be chosen. Adds a count under the field.
- `placeholder?: string` = `"Search"`

Also takes every prop of <div>.

## radio-cards

**`RadioCards`** One choice out of a few that each need a line of explanation: a plan, a delivery, a role.

- `label: string`. The question, shown above the choices.
- `options: readonly { value: T; label: string; description?: React.ReactNode; icon?: React.ReactNode; price?: React.ReactNode; disabled?: boolean; }[]`. The choices.
- `value: T`. The current value.
- `onChange: (value: T) => void`. Called with the new value.
- `columns?: 1 | 2 | 3` = `1`. Put the choices side by side when there is room.

Also takes every prop of <fieldset>.

## calendar

**`Calendar`** A month to pick a day or a range from. Arrows move by day and week, Page Up and Down by month.

- `onChange: (value: R extends true ? Range : string) => void`. Called with the new value.
- `range?: R`. Pick a first and a last day in place of one day.
- `value?: R extends true ? Range : string`. The chosen day as YYYY-MM-DD, or the first and last day of a range.
- `min?: string` = `""`. The first day that can be chosen.
- `max?: string` = `"9999"`. The last day that can be chosen.
- `daysOff?: readonly { day: string; label: string }[]`. Public holidays and closed days. They get a dot, and their names stand under the month.
- `weekNumbers?: boolean`. Adds the number of each week at the left.
- `today?: string` = `new Date().toISOString().slice(0, 10)`. The day to mark as today. Defaults to today in UTC.

Also takes every prop of <div>.

## file-drop

**`FileDrop`** A place to drop files or browse for them, with the progress, the error and the size of each.

- `label: string`. Shown above the field.
- `files: DroppedFile[]`. The list under the field. You keep it, together with the progress of every upload.
- `onAdd: (files: File[]) => void`. Called with new files that passed `accept` and `maxSize`. Start the upload here.
- `onRemove: (id: string) => void`
- `hint?: React.ReactNode`. What is welcome, for example "PDF or CSV, up to 10 MB each".
- `onRetry?: (id: string) => void`
- `accept?: string` = `""`. Endings and types as in HTML, for example ".pdf,.csv,image/*".
- `maxSize?: number` = `Infinity`. The largest file, in bytes.

Also takes every prop of <div>.
