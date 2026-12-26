# Feedback

What to show while people wait, and when something goes wrong.

## alert

**`Alert`** Something the reader should know, with what to do about it.

- `title: React.ReactNode`. The heading.
- `status?: Status` = `"idle"`. "idle" is for plain information.
- `action?: React.ReactNode`. Buttons or links at the end.
- `onClose?: () => void`. Adds a close button.

Also takes every prop of <div>.

## badge

**`Badge`** A small plate for a state, a category or a count.

- `tone?: "neutral" | "outline" | "solid" | "accent" | "good" | "warn" | "critical"` = `"neutral"`. Status tones bring their own shape, so they never rely on colour alone.
- `size?: "sm" | "md"` = `"sm"`. How big it is.

Also takes every prop of <span>.

## loader

**`Loader`** Twelve ticks that light up in turn. Takes its size and colour from the text.

- `label?: string` = `"Loading"`. Read aloud while loading.

Also takes every prop of <span>.

## skeleton

**`Skeleton`** A field of unlit dots with light passing over it, in place of a grey block.

Also takes every prop of <div>.

## empty-state

**`EmptyState`** What to show when there is nothing to show: why, and what to do next.

- `title: React.ReactNode`. The heading.
- `mood?: "sleep" | "lost" | "alert"` = `"sleep"`. Why it is empty: "sleep" for nothing yet, "lost" for no match, "alert" for a failure.
- `action?: React.ReactNode`. The way out: usually one button.

Also takes every prop of <div>.

## avatar

**`Avatar`** A photo, or initials on a colour that stays the same for the same name.

- `name: string`. Used for the initials, the background colour and the alt text.
- `src?: string`
- `size?: "sm" | "md" | "lg" | "xl"` = `"md"`. How big it is.
- `shape?: "square" | "circle"` = `"square"`
- `status?: Status`. Adds a status lamp at the corner.

Also takes every prop of <span>.

**`AvatarGroup`** Avatars side by side, with a count for the rest. No overlap, so every name stays readable.

- `names: string[]`
- `limit?: number` = `4`. Show this many, then a count.
- `size?: "sm" | "md" | "lg" | "xl"` = `"sm"`. How big it is.

Also takes every prop of <span>.

## accordion

**`Accordion`** Folding sections built on <details>, so browser search can find and open them.

- `items: { title: React.ReactNode; content: React.ReactNode; open?: boolean }[]`. What to show, in order.
- `multiple?: boolean`. Let several sections stay open.

Also takes every prop of <div>.

## tooltip

**`Tooltip`** A label on hover and on keyboard focus. No JavaScript.

- `text: React.ReactNode`. Short text. Put anything important on the page itself.
- `side?: "top" | "bottom" | "right"` = `"top"`. Where it appears.

Also takes every prop of <span>.

## modal

**`Modal`** A native dialog: focus stays inside, Escape closes it, the page behind is inert.

- `open: boolean`. Whether it is showing.
- `onClose: () => void`. Called when someone asks to close it.
- `title: React.ReactNode`. The heading.
- `description?: React.ReactNode`. A line under the heading.
- `footer?: React.ReactNode`
- `size?: "sm" | "md" | "lg" | "xl" | "full"` = `"md"`. How big it is.
- `side?: "right"`. Dock to the right edge at full height, for looking into a row without leaving the page.
- `closeOnOutsideClick?: boolean` = `true`. Turn off closing by clicking outside, for forms that would lose work.

Also takes every prop of <dialog>.

## toast

**`Toaster`** The corner where messages from toast() appear. Put it once in your layout. Messages stay while the pointer or the focus is on them. F8 moves to the newest one and Escape closes it.

Also takes every prop of <section>.

## progress

**`Progress`** How much of a job is done: one bar, countable steps, or a moving bar while the end is unknown.

- `label?: React.ReactNode`. Shown above the bar. Leave it out only if you pass aria-label.
- `value?: number`. How far the work is. Leave it out while nobody can know how long it takes.
- `max?: number` = `100`. The value at the end.
- `format?: (value: number, max: number) => string` = `(v, m) => percent((v / m) * 100)`. Text at the right of the label, for example "5 of 8".
- `segments?: number` = `1`. Draws this many steps side by side, for work that can be counted.
- `hint?: React.ReactNode`. A line under the bar: what happens now, or how long it still takes.
- `status?: Status`. Colours the bar. Say the same in the label or the hint.

Also takes every prop of <div>.
