"use client";

import { Panel } from "@/components/dashlet/panel";
import { Skeleton } from "@/components/dashlet/skeleton";

export default function Demo() {
  return (
    <div className="grid w-full max-w-2xl gap-2.5 sm:grid-cols-2" aria-busy>
      {[0, 1].map(i => (
        <Panel key={i}>
          <Skeleton className="h-3 w-20" />
          <Skeleton className="mt-4 h-8 w-32" />
          <Skeleton className="mt-4 h-24 w-full" />
        </Panel>
      ))}
    </div>
  );
}
