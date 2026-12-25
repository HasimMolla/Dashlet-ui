# Generated answers

Cards an assistant can fill in and send back in place of a paragraph.

## weather-card

**`WeatherCard`** The weather in one place: now, hour by hour with rain, and the days ahead on one scale.

- `place: string`
- `time: string`. Day and time there, such as "Friday 14:00".
- `now: { temp: number; feels: number; sky: Sky; text: string }`. Every temperature is in °C. The card works out °F.
- `hours: { time: string; temp: number; rain: number }[]`. The next hours, the current one first. Rain is in millimetres.
- `days: { day: string; sky: Sky; low: number; high: number; rain: number }[]`. The next days, today first. Rain is the chance in percent.
- `facts?: { label: string; value: string }[]` = `[]`. Up to three short facts beside the temperature, such as wind or sunset.

Also takes every prop of <section>.

## quote-card

**`QuoteCard`** The price of a share or a currency pair, how it got there, and where it sits in today's range.

- `name: string`. The company or the pair in words.
- `symbol: string`. Ticker or pair, such as "PNCR" or "EUR/USD".
- `price: number`
- `time: string`. When the price is from, such as "Closed at 16:00".
- `ranges: { label: string; about: string; points: { at: string; price: number }[] }[]`. Prices per range, the day first. Each one ends at the current price, and `about` says what the change is measured from: "since Wednesday", "in a month".
- `day: { low: number; high: number; before: number }`. Lowest and highest price of the day, and the last price of the day before.
- `facts: { label: string; value: string }[]`. Four more figures, already formatted.
- `format?: (v: number) => string` = `v => money(v, 2)`. Turns a value into text.

Also takes every prop of <section>.

## flight-card

**`FlightCard`** A trip by air: times where the plane is or on your own clock, gate, seat, delay and the change in between.

- `date: string`. Day of departure, as text.
- `legs: FlightLeg[]`. One flight, or more when there is a connection.
- `home: { city: string; offset: string }`. Where the reader is. Offers all times on that clock as well.

Also takes every prop of <section>.

## meeting-card

**`MeetingCard`** Three times that suit everyone, with whose working day each one falls into, ready to book.

- `title: string`. The heading.
- `length: number`. Length in minutes.
- `people: MeetingPerson[]`. Everyone who has to be there, the reader first.
- `slots: MeetingSlot[]`. Three times when nobody has anything else, the best one first.
- `onBook: (id: string) => void`
- `onCancel: () => void`. Takes the booking back.
- `booked?: string`. Id of the time that is booked.

Also takes every prop of <section>.

## choice-card

**`ChoiceCard`** Three options on the same criteria, with one recommended and the reason in a sentence.

- `title: string`. The heading.
- `criteria: string[]`
- `options: ChoiceOption[]`. Three options, side by side.
- `best: string`. Id of the option to recommend.
- `reason: string`. Why, in one sentence.
- `onChoose: (id: string) => void`
- `onCancel: () => void`. Takes the choice back.
- `hint?: string`. What limits the choice, such as a deadline or a budget.
- `verb?: string` = `"Choose"`. Word on the button before the name: "Book", "Order".
- `note?: string`. What to know before choosing, such as how long the offers hold.
- `chosen?: string`. Id of the option that was taken.

Also takes every prop of <section>.
