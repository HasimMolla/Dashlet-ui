"use client";

import * as React from "react";
import { ChangeCard, type ChangeCardProps } from "@/components/dashlet/change-card";

export default function Demo() {
  const [saved, setSaved] = React.useState<ChangeCardProps["saved"]>();
  return (
    <ChangeCard
      className="w-full max-w-xl"
      agent="Record keeper"
      record="Harbor Foods"
      changes={[
        {
          id: "contact",
          field: "Contact",
          before: "Lena Smit",
          after: "Daan Visser",
          reason: "Lena Smit left on 1 December, says her automatic reply.",
        },
        {
          id: "phone",
          field: "Phone",
          before: "+31 10 555 0142",
          after: "+31 10 555 0187",
          reason: "From the signature of an email sent on 21 December.",
        },
        {
          id: "address",
          field: "Address",
          before: "Maaskade 14, Rotterdam",
          after: "Maaskade 41, Rotterdam",
          reason: "Two parcels came back. Their last invoice has the new number.",
        },
        {
          id: "terms",
          field: "Payment",
          before: "30 days",
          after: "45 days",
          reason: "Agreed with Raj Patel in the call on 18 December.",
        },
        {
          id: "vat",
          field: "VAT number",
          after: "NL 8612 34 567 B01",
          reason: "Printed on their invoice of 3 December.",
        },
      ]}
      saved={saved}
      onSave={() => setSaved({ by: "Omar Haddad", time: "16:12" })}
      onUndo={() => setSaved(undefined)}
    />
  );
}
