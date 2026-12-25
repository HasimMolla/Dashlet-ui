"use client";

import * as React from "react";

/** Counts up while the page is visible. Drives the live demos. */
export function useTick(ms: number) {
  const [tick, setTick] = React.useState(0);
  React.useEffect(() => {
    const id = setInterval(() => !document.hidden && setTick(t => t + 1), ms);
    return () => clearInterval(id);
  }, [ms]);
  return tick;
}
