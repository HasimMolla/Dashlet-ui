import { Checklist } from "@/components/dashlet/checklist";

export default function Demo() {
  return (
    <Checklist
      className="w-full max-w-sm"
      label="Before we open"
      tasks={[
        { id: "till", label: "Count the till", hint: "08:30", done: true },
        { id: "oven", label: "Warm up the oven", hint: "Ravi", done: true },
        { id: "sign", label: "Put out the sign", hint: "Mina" },
        { id: "plants", label: "Water the plants" },
      ]}
    />
  );
}
