import { ReceiptCard } from "@/components/dashlet/receipt-card";

export default function Demo() {
  return (
    <ReceiptCard
      title="Order 48-2207"
      meta="Harbor Foods, 24 December, 09:42"
      items={[
        { label: "Label printer", amount: 578, quantity: 2 },
        { label: "Barcode scanner", amount: 447, quantity: 3 },
        { label: "Paper rolls, box of 50", amount: 64, quantity: 1 },
      ]}
      extras={[
        { label: "Delivery", amount: 18 },
        { label: "VAT, 21%", amount: 232.47 },
      ]}
    />
  );
}
