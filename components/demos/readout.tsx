import { Readout } from "@/components/dashlet/readout";

export default function Demo() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-3">
      <Readout label="Balance" value="₹4,82,190" />
      <Readout label="Room temperature" value="21.5°C" />
      <Readout label="Queue" value="7" chars={3} dotClassName="h-12" />
    </div>
  );
}
