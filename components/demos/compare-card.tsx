import { CompareCard } from "@/components/dashlet/compare-card";
import { money } from "@/lib/dashlet";

export default function Demo() {
  return (
    <CompareCard
      className="w-full max-w-sm"
      label="Money this month"
      format={money}
      sides={[
        { label: "Came in", value: 8240, note: "41 payments" },
        { label: "Went out", value: 5130, note: "88 payments" },
      ]}
    />
  );
}
