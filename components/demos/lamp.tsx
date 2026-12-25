import { Lamp } from "@/components/dashlet/lamp";
import { Panel } from "@/components/dashlet/panel";
import type { Status } from "@/lib/dashlet";

const systems: { name: string; status: Status; says: string; live?: boolean }[] = [
  { name: "Orders", status: "good", says: "Running" },
  { name: "Search", status: "warn", says: "Slow, 1.8 s" },
  { name: "Card payments", status: "critical", says: "Stopped", live: true },
  { name: "Old import", status: "idle", says: "Switched off" },
];

export default function Demo() {
  return (
    <Panel className="w-full max-w-sm" title="Systems">
      <dl className="-my-1 divide-y text-[13px]">
        {systems.map(s => (
          <div key={s.name} className="flex h-9 items-center justify-between gap-4">
            <dt>{s.name}</dt>
            <dd className="w-28">
              <Lamp status={s.status} live={s.live} className="text-xs">
                {s.says}
              </Lamp>
            </dd>
          </div>
        ))}
      </dl>
    </Panel>
  );
}
