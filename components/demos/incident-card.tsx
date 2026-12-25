import { IncidentCard } from "@/components/dashlet/incident-card";

export default function Demo() {
  return (
    <IncidentCard
      className="w-full max-w-lg"
      code="INC-204"
      title="Card payments fail on phones"
      severity="critical"
      severityText="SEV 1"
      impact="About 300 people an hour cannot pay. Bank transfers still work."
      duration="00:18"
      responders={["Sana Malik", "Ken Ito", "Bo Chen"]}
      updates={[
        { time: "11:42", title: "Ken Ito is testing a fix", status: "warn" },
        { time: "11:31", title: "Cause found in checkout 8.4", status: "warn" },
        { time: "11:24", title: "Alarm: 4 of 10 payments fail", status: "critical" },
      ]}
    />
  );
}
