import { QuotaCard } from "@/components/dashlet/quota-card";

export default function Demo() {
  return (
    <QuotaCard
      className="w-full max-w-md"
      title="Your plan"
      hint="Resets on 1 January"
      items={[
        { label: "Members", used: 8, limit: 10 },
        { label: "Projects", used: 24, limit: 100 },
        { label: "Storage", used: 47, limit: 50, note: "GB" },
      ]}
    />
  );
}
