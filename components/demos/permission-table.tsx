"use client";

import * as React from "react";
import { PermissionTable } from "@/components/dashlet/permission-table";

export default function Demo() {
  const [value, setValue] = React.useState<Record<string, string[]>>({
    admin: ["see", "edit", "cancel", "stock", "count", "write-off", "margin", "price"],
    buyer: ["see", "edit", "stock", "margin"],
    warehouse: ["see", "stock", "count"],
  });
  return (
    <PermissionTable
      className="w-full max-w-2xl"
      value={value}
      onSave={setValue}
      roles={[
        { id: "owner", name: "Owner", note: "1 person", locked: true },
        { id: "admin", name: "Admin", note: "1 person" },
        { id: "buyer", name: "Buyer", note: "2 people" },
        { id: "warehouse", name: "Warehouse", note: "2 people" },
      ]}
      groups={[
        {
          label: "Orders",
          items: [
            { id: "see", label: "See orders" },
            { id: "edit", label: "Create and change orders" },
            { id: "cancel", label: "Cancel orders" },
          ],
        },
        {
          label: "Stock",
          items: [
            { id: "stock", label: "See stock" },
            { id: "count", label: "Correct a count" },
            { id: "write-off", label: "Write off goods" },
          ],
        },
        {
          label: "Money",
          items: [
            { id: "margin", label: "See prices and margins" },
            { id: "price", label: "Change prices" },
            { id: "refund", label: "Refund more than $500" },
          ],
        },
      ]}
    />
  );
}
