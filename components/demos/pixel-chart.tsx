import { Panel } from "@/components/dashlet/panel";
import { PixelChart } from "@/components/dashlet/pixel-chart";

const guests = [
  2, 1, 1, 0, 1, 4, 12, 26, 41, 38, 30, 34, 47, 44, 31, 28, 33, 42, 49, 40, 27, 18, 9, 5,
];

export default function Demo() {
  return (
    <Panel className="w-full max-w-lg" title="Guests in the café" hint="By hour">
      <PixelChart
        label="Guests"
        data={guests.map((value, i) => ({ label: String(i).padStart(2, "0"), value }))}
      />
    </Panel>
  );
}
