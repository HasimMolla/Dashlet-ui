import { BreakdownCard } from "@/components/dashlet/breakdown-card";

export default function Demo() {
  return (
    <BreakdownCard
      className="w-full max-w-md"
      title="Water use"
      hint="Litres this week"
      good="down"
      items={[
        { label: "Garden", value: 940, delta: 22.5 },
        { label: "Shower", value: 610, delta: -4.1 },
        { label: "Washing", value: 385, delta: -1.8 },
        { label: "Kitchen", value: 240, delta: 3.2 },
      ]}
    />
  );
}
