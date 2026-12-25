"use client";

import * as React from "react";
import { PikaIcon } from "@pikaicons/react";
import { AirplaneIcon, BuildingApartmentTwoIcon, TruckIcon } from "@pikaicons/core-free";
import { RadioCards } from "@/components/dashlet/radio-cards";

const ways = {
  road: "Harbor Foods has it on Thursday 31 December",
  air: "Harbor Foods has it on Monday 28 December",
  depot: "Ready at the Rotterdam depot from Saturday, 8:00",
};

export default function Demo() {
  const [way, setWay] = React.useState<keyof typeof ways>("road");
  return (
    <div className="w-full max-w-md">
      <RadioCards
        label="How should these 6 pallets travel?"
        value={way}
        onChange={setWay}
        options={[
          {
            value: "road",
            label: "Road",
            description: "3 to 4 working days, with a delivery window of 2 hours",
            icon: <PikaIcon icon={TruckIcon} />,
            price: "$640",
          },
          {
            value: "air",
            label: "Air",
            description: "Next working day. Goods up to 1.6 m high",
            icon: <PikaIcon icon={AirplaneIcon} />,
            price: "$2,180",
          },
          {
            value: "depot",
            label: "Collect from the depot",
            description: "They bring their own truck and the release code",
            icon: <PikaIcon icon={BuildingApartmentTwoIcon} />,
            price: "Free",
          },
        ]}
      />
      <p className="text-muted-foreground mt-3 text-xs" aria-live="polite">
        {ways[way]}
      </p>
    </div>
  );
}
