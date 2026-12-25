"use client";

import * as React from "react";
import { ApprovalCard, type ApprovalCardProps } from "@/components/dashlet/approval-card";

type Decision = ApprovalCardProps["decision"];

export default function Demo() {
  const [refund, setRefund] = React.useState<Decision>();
  const [order, setOrder] = React.useState<Decision>({
    approved: true,
    by: "Asha Rao",
    time: "15:20",
  });
  const me = { by: "Omar Haddad", time: "16:12" };

  return (
    <div className="w-full max-w-lg space-y-2.5">
      <ApprovalCard
        agent="Refund desk"
        title="Refund Lena Fox for a lost parcel"
        closes={{ text: "48 min left", left: 0.8 }}
        facts={[
          { label: "Pay back", value: "$84.20", note: "to the card ending 4417", edit: true },
          {
            label: "Email",
            value: "Your money is on its way",
            note: "to lena.fox@example.com",
            more: "Dear Lena,\n\nYour lamp was lost on its way to you, and we are sorry. We have sent the full amount back to your card. It should arrive within 3 working days.\n\nThe Fjord team",
          },
          { label: "Order", value: "20918", note: "closed as lost in the post" },
          { label: "Stock", value: "1 Fjord lamp", note: "written off at $31.50" },
        ]}
        reason="The parcel was last scanned in Lyon on 11 December. Our rule calls a parcel lost after 10 days without a scan."
        risk={{
          status: "warn",
          text: "The refund can be stopped until 22:00 tonight. The email cannot be taken back.",
        }}
        approveLabel="Send refund"
        reasons={["Offer a new lamp first", "Wait for the courier"]}
        decision={refund}
        onApprove={changes => {
          const list = Object.entries(changes).map(([label, value]) => `${label} ${value}`);
          setRefund({ ...me, approved: true, note: list.join(", ") });
        }}
        onDecline={note => setRefund({ ...me, approved: false, note })}
        onUndo={() => setRefund(undefined)}
      />
      <ApprovalCard
        agent="Stock counter"
        title="Order 60 glass shades"
        closes={{ text: "Closes tomorrow", left: 0.95 }}
        facts={[
          { label: "Order", value: "60 pieces", note: "from Quarry & Sons at $7.40", edit: true },
          { label: "Pay", value: "$444.00", note: "by invoice, in 30 days" },
        ]}
        reason="12 shades are left. The shop sells 9 a week and delivery takes 8 days."
        risk={{ status: "good", text: "The order can be cancelled free of charge until Monday." }}
        approveLabel="Place order"
        decision={order}
        onApprove={() => setOrder({ ...me, approved: true })}
        onDecline={note => setOrder({ ...me, approved: false, note })}
        onUndo={() => setOrder(undefined)}
      />
    </div>
  );
}
