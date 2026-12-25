import { ActivityFeed } from "@/components/dashlet/activity-feed";
import { Panel } from "@/components/dashlet/panel";

export default function Demo() {
  return (
    <Panel className="w-full max-w-md" title="Contract C-1042" hint="Harbor Foods">
      <ActivityFeed
        items={[
          {
            time: "14:20",
            title: "Signed by Lucia Vega",
            note: "24 months, starts on 1 January",
            status: "good",
          },
          {
            time: "11:05",
            title: "Legal asked for a change",
            note: "Payment within 30 days, was 60",
            status: "warn",
          },
          { time: "09:40", title: "Sent for signature" },
          { time: "23 Dec", title: "Draft approved by Omar Haddad" },
        ]}
      />
    </Panel>
  );
}
