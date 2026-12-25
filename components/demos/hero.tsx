"use client";

import { AreaChart } from "@/components/dashlet/area-chart";
import { Button } from "@/components/dashlet/button";
import { Hero } from "@/components/dashlet/hero";
import { MascotRun } from "@/components/dashlet/mascot-run";
import { Panel } from "@/components/dashlet/panel";

const hours = ["06", "09", "12", "15", "18", "21"].map((time, i) => ({
  time,
  bikes: [40, 120, 96, 140, 210, 88][i],
}));

export default function Demo() {
  return (
    <Hero
      className="w-full"
      title="Know where every bike is."
      description="Pedal shows city teams which stations are full, which are empty, and which bike needs a new chain."
      actions={
        <MascotRun>
          <Button size="lg">Try it for free</Button>
          <Button size="lg" variant="secondary">
            See prices
          </Button>
        </MascotRun>
      }
    >
      <Panel look="tray" title="Bikes in use" hint="Today">
        <AreaChart
          label="Bikes in use"
          data={hours}
          x="time"
          series={[{ key: "bikes", label: "Bikes in use" }]}
        />
      </Panel>
    </Hero>
  );
}
