import { MONTHS, noise } from "@/lib/demo";
import { QuoteCard } from "@/components/dashlet/quote-card";

const price = 84.36;

/** A wandering line that starts at one price and ends at today's. */
const walk = (seed: number, names: string[], from: number, swing: number) => {
  const next = noise(seed);
  const last = names.length - 1;
  let sum = 0;
  const path = names.map((_, i) => (i ? (sum += next() - 0.5) : 0));
  return names.map((at, i) => {
    const line = from + ((price - from) * i) / last;
    return { at, price: Number((line + (path[i] - (path[last] * i) / last) * swing).toFixed(2)) };
  });
};
const clock = (min: number) =>
  [Math.floor(min / 60), min % 60].map(n => String(n).padStart(2, "0")).join(":");
const day = Array.from({ length: 27 }, (_, i) => clock(570 + i * 15));
const week = ["Fri", "Mon", "Tue", "Wed", "Thu"].flatMap(d =>
  ["10:00", "12:00", "14:00", "16:00"].map(t => `${d} ${t}`),
);
/** Trading days only, from 25 November to 24 December. */
const month = Array.from({ length: 30 }, (_, i) => i)
  .filter(i => (i + 2) % 7 < 5)
  .map(i => (i < 6 ? `${25 + i} Nov` : `${i - 5} Dec`));
const year = Array.from({ length: 52 }, (_, i) => MONTHS[Math.floor((i * 12) / 52)]);
const five = Array.from({ length: 60 }, (_, i) => `${MONTHS[i % 12]} ${2022 + Math.floor(i / 12)}`);

export default function Demo() {
  return (
    <QuoteCard
      className="w-full max-w-lg"
      name="Pinecrest Hotels"
      symbol="PNCR"
      price={price}
      time="Thursday’s close"
      ranges={[
        { label: "1D", about: "since Wednesday", points: walk(11, day, 83.4, 0.7) },
        { label: "1W", about: "in a week", points: walk(23, week, 81.95, 1.6) },
        { label: "1M", about: "in a month", points: walk(5, month, 79.1, 2.6) },
        { label: "1Y", about: "in a year", points: walk(42, year, 66.8, 7) },
        { label: "5Y", about: "in five years", points: walk(8, five, 41.2, 9) },
      ]}
      day={{ low: 82.9, high: 84.52, before: 83.12 }}
      facts={[
        { label: "Open", value: "$83.40" },
        { label: "Shares traded", value: "1.24M" },
        { label: "Market value", value: "$3.61B" },
        { label: "Dividend", value: "2.1%" },
      ]}
    />
  );
}
