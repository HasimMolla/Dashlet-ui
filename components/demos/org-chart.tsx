import { OrgChart } from "@/components/dashlet/org-chart";

export default function Demo() {
  return (
    <OrgChart
      label="The bakery team"
      className="w-full"
      root={{
        name: "Mina Park",
        role: "Owner",
        reports: [
          {
            name: "Ravi Shah",
            role: "Head baker",
            reports: [
              { name: "Tom Hale", role: "Baker" },
              { name: "Open position", role: "Baker, nights", vacant: true },
            ],
          },
          { name: "Ines Costa", role: "Shop", note: "4" },
        ],
      }}
    />
  );
}
