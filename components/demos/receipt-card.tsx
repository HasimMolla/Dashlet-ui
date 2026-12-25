import { ReceiptCard } from "@/components/dashlet/receipt-card";

export default function Demo() {
  return (
    <ReceiptCard
      title="Corner Bakery"
      meta="24 December, 09:42, till 2"
      items={[
        { label: "Croissant", amount: 7.5, quantity: 3 },
        { label: "Flat white", amount: 7, quantity: 2 },
        { label: "Rye bread", amount: 5.2, quantity: 1 },
      ]}
      extras={[{ label: "Tax, 7%", amount: 1.38 }]}
    />
  );
}
