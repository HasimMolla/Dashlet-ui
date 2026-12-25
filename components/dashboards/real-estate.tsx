"use client";

import { DashboardShell, type DashboardProps } from "@/components/dashlet/dashboard-shell";

export default function RealEstate(props: DashboardProps) {
  return <DashboardShell brand="RealEstate" nav={[]} title="RealEstate" {...props} />;
}
