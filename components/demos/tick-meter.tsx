import { Panel } from "@/components/dashlet/panel";
import { TickMeter } from "@/components/dashlet/tick-meter";

const shelves = [
  { name: "Contracts", used: 412 },
  { name: "Call recordings", used: 798 },
  { name: "Backups", used: 951 },
];

export default function Demo() {
  return (
    <Panel
      className="w-full max-w-md"
      title="File storage"
      hint="1,000 GB each"
      bodyClassName="grid gap-5"
    >
      {shelves.map(s => (
        <div key={s.name}>
          <div className="mb-2 flex items-baseline justify-between text-[13px]">
            <span className="font-medium">{s.name}</span>
            <span className="font-figure text-muted-foreground text-xs">
              {s.used >= 900 ? "almost full, " : ""}
              {s.used} GB
            </span>
          </div>
          <TickMeter
            label={`${s.name}, storage used`}
            value={s.used}
            max={1000}
            warnAt={750}
            criticalAt={900}
            valueText={`${s.used} of 1,000 GB`}
          />
        </div>
      ))}
    </Panel>
  );
}
