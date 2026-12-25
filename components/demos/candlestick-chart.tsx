import { CandlestickChart } from "@/components/dashlet/candlestick-chart";
import { Panel } from "@/components/dashlet/panel";

const closes = [
  142, 145, 143, 148, 151, 149, 146, 150, 155, 158, 154, 157, 161, 159, 164, 168, 165, 170, 174,
  171, 176, 181, 178, 183,
];
const candles = closes.map((close, i) => {
  const open = closes[i - 1] ?? 140;
  return {
    label: `${i + 1} Dec`,
    open,
    close,
    high: Math.max(open, close) + 1 + ((i * 7) % 4),
    low: Math.min(open, close) - 1 - ((i * 5) % 3),
    volume: 40 + ((i * 37) % 61),
  };
});

export default function Demo() {
  return (
    <Panel className="w-full max-w-2xl" title="Koyo Robotics" hint="Daily, with 7-day average">
      <CandlestickChart label="Koyo Robotics share price" data={candles} average={7} height={280} />
    </Panel>
  );
}
