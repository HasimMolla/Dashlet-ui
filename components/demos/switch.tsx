import { Switch } from "@/components/dashlet/switch";

export default function Demo() {
  return (
    <div className="flex flex-col items-start gap-4">
      <Switch label="Water the garden at night" defaultChecked />
      <Switch label="Tell me when the door opens" />
      <Switch label="Guest network" disabled />
    </div>
  );
}
