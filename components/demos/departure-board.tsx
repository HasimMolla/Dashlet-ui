import { DepartureBoard } from "@/components/dashlet/departure-board";

export default function Demo() {
  return (
    <DepartureBoard
      className="w-full max-w-2xl"
      label="Ferries"
      columns={[
        { label: "Time", chars: 5 },
        { label: "To", chars: 10 },
        { label: "Pier", chars: 2 },
        { label: "Status", chars: 8 },
      ]}
      rows={[
        ["18:05", "Elephanta", "3", "Boarding"],
        ["18:30", "Alibag", "1", "On time"],
        ["19:10", "Mandwa", "2", "Late 15"],
      ]}
    />
  );
}
