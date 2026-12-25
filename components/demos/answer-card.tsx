"use client";

import * as React from "react";
import { moneyShort } from "@/lib/dashlet";
import { AnswerCard } from "@/components/dashlet/answer-card";
import { BarChart } from "@/components/dashlet/bar-chart";
import { LineChart } from "@/components/dashlet/line-chart";
import { WaterfallChart } from "@/components/dashlet/waterfall-chart";

const november = [
  { hotel: "Lisbon", profit: 58_400 },
  { hotel: "Seville", profit: 47_100 },
  { hotel: "Nice", profit: 39_800 },
  { hotel: "Naples", profit: 26_300 },
  { hotel: "Split", profit: 15_300 },
  { hotel: "Bergen", profit: -12_700 },
  { hotel: "Porto", profit: -28_500 },
];
const porto = [
  { label: "Rooms", value: 71_200 },
  { label: "Food", value: 18_400 },
  { label: "Wages", value: -52_900 },
  { label: "Rent", value: -32_000 },
  { label: "Supplies", value: -18_500 },
  { label: "Energy", value: -14_700 },
  { label: "Result", value: -28_500, total: true },
];
/* Running totals after every second day. */
const december = [
  [-0.4, -0.6],
  [-0.2, -1.1],
  [0.7, -0.9],
  [1.6, -1.6],
  [1.4, -2.2],
  [2.3, -2.7],
  [3.4, -2.4],
  [3.9, -3.1],
  [4.2, -3.8],
  [4.8, -4.2],
  [5.7, -3.9],
  [6.1, -3.4],
].map(([porto, bergen], i) => ({
  day: String(i * 2 + 2),
  porto: Math.round(porto * 1000),
  bergen: Math.round(bergen * 1000),
}));

const answers = {
  "Which hotels lost money in November?": {
    answer: "Porto and Bergen lost $41,200 together. The other five hotels made $186,900.",
    sources: [
      { name: "ledger_lines", rows: 48_210, updated: "today, 06:00" },
      { name: "hotels", rows: 7, updated: "1 December" },
    ],
    method:
      "Income from rooms, food and events, minus wages, rent, energy and supplies. The costs of the head office are left out.",
    query: `select h.city, sum(l.amount) as profit
from ledger_lines l
join hotels h on h.id = l.hotel_id
where l.booked_on between '2026-11-01' and '2026-11-30'
  and l.cost_centre <> 'head_office'
group by h.city
order by profit desc`,
    chart: (
      <BarChart
        label="Profit per hotel in November"
        data={november}
        x="hotel"
        series={[{ key: "profit", label: "Profit" }]}
        format={moneyShort}
        highlight={h => h.profit < 0}
        labels
        axis={false}
        height={208}
      />
    ),
  },
  "Why did Porto lose money?": {
    answer:
      "Repairs closed 41 of its 96 rooms from 3 to 28 November. Wages and rent stayed the same.",
    sources: [
      { name: "ledger_lines", rows: 6_940, updated: "today, 06:00" },
      { name: "room_status", rows: 2_880, updated: "today, 06:00" },
    ],
    method:
      "Every booking of the Porto hotel in November, by kind. A room counts as closed when nobody could book it that night.",
    query: `select l.kind, sum(l.amount) as amount
from ledger_lines l
where l.hotel_id = 'porto'
  and l.booked_on between '2026-11-01' and '2026-11-30'
group by l.kind
order by amount desc`,
    chart: (
      <WaterfallChart
        label="Income and costs of the Porto hotel in November"
        data={porto}
        format={moneyShort}
        height={208}
      />
    ),
  },
  "Is December better so far?": {
    answer: "Yes. In 24 days Porto made $6,100, and Bergen is down to a loss of $3,400.",
    sources: [
      { name: "ledger_lines", rows: 11_460, updated: "today, 06:00" },
      { name: "fixed_costs", rows: 84, updated: "1 December" },
    ],
    method:
      "Running total per hotel since 1 December. Rent and other costs that are booked at the end of the month are spread over all 31 days.",
    query: `select day, hotel_id,
  sum(amount) over (partition by hotel_id order by day) as profit
from daily_result
where hotel_id in ('porto', 'bergen')
  and day >= '2026-12-01'`,
    chart: (
      <LineChart
        label="Profit since 1 December"
        data={december}
        x="day"
        series={[
          { key: "porto", label: "Porto" },
          { key: "bergen", label: "Bergen" },
        ]}
        format={moneyShort}
        height={186}
      />
    ),
  },
};
type Question = keyof typeof answers;
const questions = Object.keys(answers) as Question[];

export default function Demo() {
  const [question, setQuestion] = React.useState(questions[0]);
  const [loading, setLoading] = React.useState(false);
  const [pins, setPins] = React.useState<Question[]>([]);
  const { chart, ...rest } = answers[question];

  React.useEffect(() => {
    if (!loading) return;
    const id = setTimeout(() => setLoading(false), 1100);
    return () => clearTimeout(id);
  }, [loading]);

  return (
    <AnswerCard
      className="w-full max-w-xl"
      question={question}
      {...rest}
      followUps={questions.filter(q => q !== question)}
      onAsk={q => {
        setQuestion(q as Question);
        setLoading(true);
      }}
      loading={loading}
      pinned={pins.includes(question)}
      onPin={() =>
        setPins(pins.includes(question) ? pins.filter(p => p !== question) : [...pins, question])
      }
    >
      {chart}
    </AnswerCard>
  );
}
