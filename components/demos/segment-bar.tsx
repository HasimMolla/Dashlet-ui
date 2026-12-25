import { SegmentBar } from "@/components/dashlet/segment-bar";

export default function Demo() {
  return (
    <div className="w-full max-w-lg space-y-8">
      <SegmentBar
        label="Energy by source"
        data={[
          { label: "Solar", value: 46 },
          { label: "Wind", value: 31 },
          { label: "Bought", value: 23 },
        ]}
      />
      <SegmentBar
        label="Tickets by age"
        thin
        ordered
        data={[
          { label: "Under a day", value: 64, color: "var(--good)" },
          { label: "Under a week", value: 22, color: "var(--warn)" },
          { label: "Older", value: 9, color: "var(--critical)" },
        ]}
      />
    </div>
  );
}
