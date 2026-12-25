import { Lamp } from "@/components/dashlet/lamp";

export default function Demo() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-6">
      <Lamp status="good">Running</Lamp>
      <Lamp status="warn">Slow</Lamp>
      <Lamp status="critical" live>
        Stopped
      </Lamp>
      <Lamp status="idle">Switched off</Lamp>
    </div>
  );
}
