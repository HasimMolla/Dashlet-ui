import { QuotaCard } from "@/components/dashlet/quota-card";

export default function Demo() {
  return (
    <QuotaCard
      className="w-full max-w-md"
      title="Team plan"
      hint="Starts again on 1 January"
      items={[
        { label: "Members", used: 31, limit: 50 },
        { label: "Requests", used: 846_200, limit: 1_000_000 },
        { label: "Storage", used: 483, limit: 500, note: "GB" },
      ]}
    />
  );
}
