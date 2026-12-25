import { Button } from "@/components/dashlet/button";
import { LineChart } from "@/components/dashlet/line-chart";
import { Panel } from "@/components/dashlet/panel";

const week = [
  { day: "Mon", rain: 4 },
  { day: "Tue", rain: 11 },
  { day: "Wed", rain: 18 },
  { day: "Thu", rain: 9 },
  { day: "Fri", rain: 2 },
  { day: "Sat", rain: 0 },
  { day: "Sun", rain: 6 },
];

export default function Demo() {
  return (
    <Panel
      className="w-full max-w-xl"
      title="Rainfall"
      hint="Kochi, mm"
      action={
        <Button size="sm" variant="secondary">
          Share
        </Button>
      }
      footer="Measured at 06:00 each morning"
    >
      <LineChart
        label="Rainfall in Kochi"
        data={week}
        x="day"
        series={[{ key: "rain", label: "Rain" }]}
        height={190}
      />
    </Panel>
  );
}
