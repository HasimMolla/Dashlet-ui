import { Sparkline } from "@/components/dashlet/sparkline";

const values = [12, 14, 13, 17, 19, 16, 21, 24, 22, 27, 26, 31];

export default function Demo() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-10">
      <Sparkline values={values} className="h-10 w-36" />
      <Sparkline values={values} fill className="h-10 w-36" />
      <Sparkline values={values} type="bars" color="var(--chart-2)" className="h-10 w-36" />
    </div>
  );
}
