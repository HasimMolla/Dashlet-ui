"use client";

import * as React from "react";
import { PikaIcon } from "@pikaicons/react";
import { GraphBarLineIcon, MapIcon, Settings01Icon, TagIcon } from "@pikaicons/core-free";
import { Avatar } from "@/components/dashlet/avatar";
import { DashboardShell } from "@/components/dashlet/dashboard-shell";
import { Segmented } from "@/components/dashlet/segmented";
import { StatCard } from "@/components/dashlet/stat-card";

export default function Demo() {
  const [layout, setLayout] = React.useState<"sidebar" | "rail" | "top">("sidebar");
  return (
    <div className="w-full overflow-hidden rounded-xl shadow-[0_0_0_1px_var(--border)]">
      <DashboardShell
        layout={layout}
        className="min-h-96"
        brand={
          <>
            <PikaIcon icon={TagIcon} className="text-primary-text size-5" /> Pedal
          </>
        }
        nav={[
          {
            items: [
              { label: "Today", icon: <PikaIcon icon={GraphBarLineIcon} />, active: true },
              { label: "Bikes", icon: <PikaIcon icon={TagIcon} />, badge: 2 },
              { label: "Stations", icon: <PikaIcon icon={MapIcon} /> },
              { label: "Settings", icon: <PikaIcon icon={Settings01Icon} /> },
            ],
          },
        ]}
        account={<Avatar name="Theo Lind" size="sm" />}
        title="Today"
        description="48 stations"
        actions={
          <Segmented
            label="Layout"
            options={["sidebar", "rail", "top"]}
            value={layout}
            onChange={setLayout}
          />
        }
      >
        <div className="grid gap-2.5 @xl:grid-cols-2">
          <StatCard label="Rides" value="1,284" delta={6.2} trend={[4, 5, 7, 6, 8, 9]} />
          <StatCard label="Bikes out" value="212" delta={-3.1} trend={[9, 8, 8, 7, 6, 6]} />
        </div>
      </DashboardShell>
    </div>
  );
}
