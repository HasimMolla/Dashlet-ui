import { Button } from "@/components/dashlet/button";
import { PersonCard } from "@/components/dashlet/person-card";

export default function Demo() {
  return (
    <PersonCard
      className="w-full max-w-sm"
      name="Asha Rao"
      role="Nurse, ward 4"
      status="good"
      facts={[
        { label: "Shift", value: "07:00 to 15:00" },
        { label: "Patients", value: 6 },
        { label: "Since", value: "2019" },
      ]}
    >
      <Button size="sm">Message</Button>
      <Button size="sm" variant="secondary">
        Swap shift
      </Button>
    </PersonCard>
  );
}
