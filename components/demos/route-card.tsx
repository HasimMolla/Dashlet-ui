import { Panel } from "@/components/dashlet/panel";
import { RouteCard } from "@/components/dashlet/route-card";

export default function Demo() {
  return (
    <Panel className="w-full max-w-md" title="On the road" hint="2 of 14 lorries">
      <RouteCard
        code="NL-2291"
        from={{ place: "Rotterdam", time: "05:30" }}
        to={{ place: "Gdansk", time: "17:35, planned 17:10" }}
        progress={0.64}
        status="warn"
        statusText="25 min late"
        note="Machine parts, 4.2 t"
      />
      <RouteCard
        className="mt-5 border-t pt-4"
        code="NL-2304"
        from={{ place: "Rotterdam", time: "09:15" }}
        to={{ place: "Hamburg", time: "14:50" }}
        progress={0.31}
        status="good"
        statusText="On time"
        note="Medical supplies, 1.8 t"
      />
    </Panel>
  );
}
