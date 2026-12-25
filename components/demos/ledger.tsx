"use client";

import { PikaIcon } from "@pikaicons/react";
import {
  BuildingApartmentTwoIcon,
  CoffeeCup01Icon,
  HomeSimpleIcon,
  TrainIcon,
} from "@pikaicons/core-free";
import { Ledger } from "@/components/dashlet/ledger";
import { Panel } from "@/components/dashlet/panel";

export default function Demo() {
  return (
    <Panel className="w-full max-w-md" title="Payments" flush>
      <Ledger
        balance={3418.6}
        format={v => v.toLocaleString("en-US", { style: "currency", currency: "USD" })}
        entries={[
          {
            id: "1",
            date: "2026-12-25",
            label: "Harbour Coffee",
            note: "Food",
            amount: -6.4,
            icon: <PikaIcon icon={CoffeeCup01Icon} />,
            pending: true,
          },
          {
            id: "2",
            date: "2026-12-24",
            label: "Salary",
            note: "Fable Studio",
            amount: 2850,
            icon: <PikaIcon icon={BuildingApartmentTwoIcon} />,
          },
          {
            id: "3",
            date: "2026-12-24",
            label: "Tram card",
            note: "Travel",
            amount: -20,
            icon: <PikaIcon icon={TrainIcon} />,
          },
          {
            id: "4",
            date: "2026-12-22",
            label: "Rent",
            note: "Home",
            amount: -1240,
            icon: <PikaIcon icon={HomeSimpleIcon} />,
          },
        ]}
      />
    </Panel>
  );
}
