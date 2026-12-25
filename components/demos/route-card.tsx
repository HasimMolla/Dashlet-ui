import { Panel } from "@/components/dashlet/panel";
import { RouteCard } from "@/components/dashlet/route-card";

export default function Demo() {
  return (
    <Panel className="w-full max-w-md" title="Truck 12">
      <RouteCard
        code="KA-05-2291"
        from={{ place: "Mysuru", time: "05:30" }}
        to={{ place: "Goa", time: "17:10" }}
        progress={0.64}
        status="warn"
        statusText="25 min late"
        note="Mangoes, 4.2 tonnes"
      />
    </Panel>
  );
}
