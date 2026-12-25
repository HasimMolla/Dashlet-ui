"use client";

/* eslint-disable @next/next/no-img-element */
import { FlipCard } from "@/components/dashlet/flip-card";

export default function Demo() {
  return (
    <FlipCard
      label="Facts about the harbour"
      front={<img src="/demo/harbour.svg" alt="A sailing boat in a harbour in the evening" />}
      back={
        <>
          <h3 className="text-lg font-medium">Old harbour</h3>
          <dl className="mt-3 space-y-2">
            {[
              ["Built", "1874"],
              ["Depth", "6.2 m"],
              ["Boats", "118"],
              ["Harbour master", "N. Quinn"],
            ].map(([k, v]) => (
              <div key={k} className="flex justify-between border-b pb-2">
                <dt className="text-muted-foreground">{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
        </>
      }
    />
  );
}
