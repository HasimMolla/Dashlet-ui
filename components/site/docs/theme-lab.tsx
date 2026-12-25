"use client";

import * as React from "react";
import { AreaChart } from "@/components/dashlet/area-chart";
import { BarList } from "@/components/dashlet/bar-list";
import { Panel } from "@/components/dashlet/panel";
import { StatCard } from "@/components/dashlet/stat-card";
import { CopyButton } from "@/components/site/copy-button";
import {
  ColorPicker,
  CornerPicker,
  FontPicker,
  LookPicker,
  reveal,
  useStyle,
} from "@/components/site/style";

const weeks = [31, 34, 33, 39, 44, 41, 48, 55].map((orders, i) => ({
  week: `W${i + 44}`,
  orders,
  last: orders - 6 + (i % 3) * 2,
}));

const Row = ({ label, children }: { label: string; children: React.ReactNode }) => (
  <div>
    <p className="mb-2 text-[13px] font-medium">{label}</p>
    {children}
  </div>
);

/** Every choice of the theme next to a small dashboard, and the line of code that sets it. */
export function ThemeLab() {
  const [color, setColor] = useStyle("color");
  const [corner, setCorner] = useStyle("corner");
  const [font, setFont] = useStyle("font");
  const [cards, setCards] = useStyle("cards");
  const code = `<html data-color="${color}" data-corner="${corner}" data-font="${font}" data-cards="${cards}">`;
  return (
    <div className="bg-tray ring-foreground/6 mt-9 rounded-2xl p-1.5 ring-1 ring-inset">
      <div className="grid gap-1.5 lg:grid-cols-[17rem_minmax(0,1fr)]">
        <div className="space-y-5 p-3">
          <Row label="Colour">
            <ColorPicker value={color} onChange={(c, from) => reveal(() => setColor(c), from)} />
          </Row>
          <Row label="Corners">
            <CornerPicker value={corner} onChange={setCorner} />
          </Row>
          <Row label="Cards">
            <LookPicker value={cards} onChange={setCards} />
          </Row>
          <Row label="Font">
            <FontPicker value={font} onChange={setFont} />
          </Row>
        </div>
        <div className="bg-background shadow-raised @container rounded-xl p-3 sm:p-5">
          <div className="grid gap-3 @md:grid-cols-3">
            <StatCard label="Orders" value="1,284" delta={12.4} trend={[4, 6, 5, 7, 8, 7, 9, 11]} />
            <StatCard label="Refunds" value="1.8%" delta={-0.4} good="down" deltaSuffix=" pts" />
            <StatCard label="Stock value" value="$84,200" ring={68} />
            <Panel title="Orders per week" className="@md:col-span-3">
              <AreaChart
                label="Orders per week"
                height={200}
                data={weeks}
                x="week"
                series={[
                  { key: "orders", label: "This year" },
                  { key: "last", label: "Last year" },
                ]}
              />
            </Panel>
            <Panel title="Where orders come from" className="@md:col-span-3">
              <BarList
                items={[
                  { label: "Online shop", value: 612 },
                  { label: "Sales team", value: 384 },
                  { label: "Marketplace", value: 288 },
                ]}
              />
            </Panel>
          </div>
        </div>
      </div>
      <div className="bg-card shadow-raised mt-1.5 flex items-center gap-2 rounded-lg py-1.5 pr-1.5 pl-3.5">
        <code className="min-w-0 flex-1 [scrollbar-width:none] overflow-x-auto font-mono text-[12.5px] whitespace-nowrap">
          {code}
        </code>
        <CopyButton text={code} label="Copy this line" />
      </div>
    </div>
  );
}
