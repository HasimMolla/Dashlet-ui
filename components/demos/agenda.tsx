import { Agenda } from "@/components/dashlet/agenda";
import { Panel } from "@/components/dashlet/panel";

export default function Demo() {
  return (
    <Panel className="w-full max-w-md" title="Friday, 25 December" hint="Sana Malik">
      <Agenda
        from={9}
        to={14}
        now={11.2}
        events={[
          { label: "Budget for 2027", start: 9, end: 10.5, note: "Room 4" },
          { label: "Stand-up", start: 10.5, end: 11, color: "var(--chart-3)" },
          {
            label: "Supplier call",
            start: 11.5,
            end: 13,
            note: "Koyo Robotics",
            color: "var(--chart-2)",
          },
          { label: "Interview", start: 12, end: 13.5, note: "Analyst", color: "var(--chart-4)" },
        ]}
      />
    </Panel>
  );
}
