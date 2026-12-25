import type { Metadata } from "next";
import { dashboards } from "@/config/catalog";
import { Overview } from "@/components/site/industries/overview";

export const metadata: Metadata = {
  title: "Industries",
  description: `${dashboards.length} finished React dashboards for banks, shops, wards, hotels, factories and more. Try them, change their style and copy the code.`,
};

export default Overview;
