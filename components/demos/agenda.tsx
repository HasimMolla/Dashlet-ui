import { Agenda } from "@/components/dashlet/agenda";
import { Panel } from "@/components/dashlet/panel";

export default function Demo() {
  return (
    <Panel className="w-full max-w-sm" title="Studio A" hint="Friday">
      <Agenda
        from={9}
        to={14}
        now={11.2}
        events={[
          { label: "Drums", start: 9, end: 10.5, note: "Asha Rao" },
          { label: "Tuning", start: 10.5, end: 11, color: "var(--chart-3)" },
          { label: "Vocals", start: 11.5, end: 13.5, note: "Theo Lind", color: "var(--chart-2)" },
        ]}
      />
    </Panel>
  );
}
