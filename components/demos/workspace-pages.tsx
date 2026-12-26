"use client";

import * as React from "react";
import { PikaIcon } from "@pikaicons/react";
import {
  CalendarIcon,
  GridDashboard02Icon,
  Package01Icon,
  QuestionMarkCircleIcon,
  Settings01Icon,
} from "@pikaicons/core-free";
import { DashboardShell } from "@/components/dashlet/dashboard-shell";
import { StatCard } from "@/components/dashlet/stat-card";
import { useWorkspacePages } from "@/components/dashlet/workspace-pages";

export default function Demo() {
  const pages = useWorkspacePages({
    name: "Maya Osei",
    email: "maya@pedal.example",
    company: "Pedal",
  });
  return (
    <div className="h-[42rem] w-full overflow-y-auto rounded-xl shadow-[0_0_0_1px_var(--border)]">
      <DashboardShell
        className="min-h-full"
        mark="soft"
        brand={
          <>
            <PikaIcon icon={Package01Icon} className="text-primary-text size-5" /> Pedal
          </>
        }
        nav={pages.nav({ Settings: "settings", Support: "support" }, [
          {
            items: [
              { label: "Today", icon: <PikaIcon icon={GridDashboard02Icon} />, active: true },
              { label: "Rota", icon: <PikaIcon icon={CalendarIcon} /> },
              { label: "Support", icon: <PikaIcon icon={QuestionMarkCircleIcon} /> },
              { label: "Settings", icon: <PikaIcon icon={Settings01Icon} /> },
            ],
          },
        ])}
        {...pages.frame}
        title="Today"
        description="Open the menu of Maya Osei, or choose Settings."
      >
        <div className="grid gap-4 @xl:grid-cols-2">
          <StatCard label="Rides" value="1,284" delta={6.2} trend={[4, 5, 7, 6, 8, 9]} />
          <StatCard label="Bikes out" value="212" delta={-3.1} trend={[9, 8, 8, 7, 6, 6]} />
        </div>
      </DashboardShell>
    </div>
  );
}
