"use client";

import * as React from "react";
import { LiveChart } from "@/components/dashlet/live-chart";

const next = (last: number) => Math.min(96, Math.max(12, last + (Math.random() - 0.48) * 14));

const past = Array.from({ length: 60 }, (_, i) =>
  Math.round(50 + 16 * Math.sin(i / 6) + 6 * Math.sin(i * 1.7)),
);

export default function Demo() {
  const [values, setValues] = React.useState(past);
  React.useEffect(() => {
    const id = setInterval(() => setValues(v => [...v.slice(-59), next(v[v.length - 1])]), 500);
    return () => clearInterval(id);
  }, []);
  return (
    <LiveChart
      className="w-full max-w-xl"
      label="Engine load"
      values={values}
      limit={80}
      format={v => `${Math.round(v)}%`}
      height={200}
    />
  );
}
