"use client";

import { Panel } from "@/components/dashlet/panel";
import { TraceChart } from "@/components/dashlet/trace-chart";

export default function Demo() {
  return (
    <Panel
      className="w-full max-w-3xl"
      title="Ticket 88213"
      hint="Answered in 6.84 s"
      footer="The first draft alone takes 27% of the time."
    >
      <TraceChart
        label="Steps of the answer to ticket 88213"
        root={{
          id: "answer",
          label: "Answer the ticket",
          kind: "agent",
          start: 0,
          end: 6840,
          children: [
            {
              id: "read",
              label: "Read the ticket",
              kind: "model",
              start: 40,
              end: 910,
              tokens: 1240,
            },
            {
              id: "order",
              label: "Look up the order",
              kind: "agent",
              start: 930,
              end: 3620,
              children: [
                { id: "search", label: "search_orders", kind: "tool", start: 960, end: 1380 },
                { id: "tracking", label: "get_tracking", kind: "tool", start: 1400, end: 3180 },
                {
                  id: "pick",
                  label: "Pick the right parcel",
                  kind: "model",
                  start: 3200,
                  end: 3600,
                  tokens: 320,
                },
              ],
            },
            { id: "rules", label: "get_refund_rules", kind: "tool", start: 930, end: 1300 },
            {
              id: "reply",
              label: "Write the reply",
              kind: "agent",
              start: 3640,
              end: 6800,
              children: [
                {
                  id: "draft",
                  label: "First draft",
                  kind: "model",
                  start: 3660,
                  end: 5480,
                  tokens: 1980,
                },
                {
                  id: "check",
                  label: "Check facts and tone",
                  kind: "model",
                  start: 5500,
                  end: 6310,
                  tokens: 1120,
                },
                { id: "send", label: "send_reply", kind: "tool", start: 6330, end: 6790 },
              ],
            },
          ],
        }}
      />
    </Panel>
  );
}
