"use client";

import * as React from "react";
import { PikaIcon } from "@pikaicons/react";
import {
  HomeSimpleIcon,
  Package01Icon,
  Settings01Icon,
  ShoppingCartIcon,
  TruckIcon,
} from "@pikaicons/core-free";
import { WorkspaceMenu } from "@/components/dashlet/workspace-menu";

const first = [
  { id: "harbor", name: "Harbor Foods", plan: "Team", orders: 18 },
  { id: "dairy", name: "North Dairy", plan: "Business", orders: 42 },
  { id: "mint", name: "Mint Clinic", plan: "Starter", orders: 3 },
  { id: "quarry", name: "Quarry & Sons", plan: "Team", orders: 7 },
  { id: "pine", name: "Pinecrest Hotels", plan: "Business", orders: 26 },
  { id: "volt", name: "Volt Garage", plan: "Starter", orders: 0 },
];
const pages = [
  { name: "Home", icon: HomeSimpleIcon },
  { name: "Orders", icon: ShoppingCartIcon },
  { name: "Stock", icon: Package01Icon },
  { name: "Deliveries", icon: TruckIcon },
  { name: "Settings", icon: Settings01Icon },
];

export default function Demo() {
  const [all, setAll] = React.useState(first);
  const [current, setCurrent] = React.useState("harbor");
  const [page, setPage] = React.useState("Orders");
  return (
    <div className="bg-tray ring-foreground/6 w-full max-w-64 rounded-xl p-2 ring-1 ring-inset">
      <WorkspaceMenu
        workspaces={all}
        current={current}
        onSwitch={setCurrent}
        onSettings={() => setPage("Settings")}
        onCreate={name => {
          const id = `new${all.length}`;
          setAll([...all, { id, name, plan: "Free trial", orders: 0 }]);
          setCurrent(id);
        }}
      />
      <nav aria-label="Pages" className="mt-2 space-y-0.5 border-t pt-2">
        {pages.map(p => (
          <button
            key={p.name}
            type="button"
            aria-current={p.name === page ? "page" : undefined}
            onClick={() => setPage(p.name)}
            className="text-muted-foreground hover:bg-foreground/5 aria-[current]:bg-foreground/7 aria-[current]:text-foreground flex h-8.5 w-full items-center gap-2.5 rounded-md px-2.5 text-[13px] font-medium"
          >
            <PikaIcon icon={p.icon} size={18} /> {p.name}
            {p.name === "Orders" && (
              <span className="font-figure ml-auto text-xs font-normal">
                {all.find(w => w.id === current)!.orders}
              </span>
            )}
          </button>
        ))}
      </nav>
    </div>
  );
}
