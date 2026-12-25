import { CompareCard } from "@/components/dashlet/compare-card";
import { money } from "@/lib/dashlet";

export default function Demo() {
  return (
    <CompareCard
      className="w-full max-w-sm"
      label="Invoices of December"
      format={money}
      sides={[
        { label: "Paid", value: 184_200, note: "212 invoices" },
        { label: "Still open", value: 61_400, note: "48 invoices" },
      ]}
    />
  );
}
