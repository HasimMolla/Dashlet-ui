import { ActivityFeed } from "@/components/dashlet/activity-feed";
import { Panel } from "@/components/dashlet/panel";

export default function Demo() {
  return (
    <Panel className="w-full max-w-md" title="Parcel 88-104">
      <ActivityFeed
        items={[
          {
            time: "14:20",
            title: "Out for delivery",
            note: "Arrives before 17:00",
            status: "good",
          },
          { time: "09:05", title: "Held at customs", note: "Form was missing", status: "warn" },
          { time: "06:40", title: "Landed in Mumbai" },
          { time: "Thu", title: "Left Lisbon" },
        ]}
      />
    </Panel>
  );
}
