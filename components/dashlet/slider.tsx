"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export interface SliderProps extends Omit<React.ComponentProps<"input">, "type" | "size"> {
  /** Shown above the track and read aloud. */
  label: string;
  /** The current value as text, shown at the right. */
  valueText?: string;
}

/** Pick a value on a track with ten marks. A native range input, so keys and touch work. */
export function Slider({ label, valueText, className, onChange, ...props }: SliderProps) {
  const min = Number(props.min ?? 0);
  const max = Number(props.max ?? 100);
  const [own, setOwn] = React.useState(Number(props.defaultValue ?? (min + max) / 2));
  const at = ((Number(props.value ?? own) - min) / (max - min || 1)) * 100;
  return (
    <label className={cn("block text-[13px]", className)}>
      <span className="mb-1.5 flex justify-between gap-2">
        {label}
        {valueText && <span className="font-figure text-xs">{valueText}</span>}
      </span>
      <span className="relative block h-8">
        <span
          className="border-input absolute inset-x-2.5 bottom-0 h-1.5 border-r bg-[linear-gradient(90deg,var(--input)_1px,transparent_1px)] bg-size-[10%_100%]"
          aria-hidden
        />
        <input
          type="range"
          aria-valuetext={valueText}
          onChange={e => {
            setOwn(e.currentTarget.valueAsNumber);
            onChange?.(e);
          }}
          style={
            {
              "--track": `linear-gradient(90deg, var(--primary) ${at}%, var(--input) ${at}%)`,
            } as React.CSSProperties
          }
          className="[&::-moz-range-thumb]:bg-white [&::-moz-range-track]:[background:var(--track)] [&::-webkit-slider-runnable-track]:[background:var(--track)] [&::-webkit-slider-thumb]:bg-white relative block h-5 w-full cursor-pointer appearance-none rounded-sm bg-transparent [&::-moz-range-thumb]:h-5 [&::-moz-range-thumb]:w-5 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-[5px] [&::-moz-range-thumb]:border-primary [&::-moz-range-thumb]:shadow-raised [&::-moz-range-track]:h-1.5 [&::-moz-range-track]:rounded-full [&::-webkit-slider-runnable-track]:h-1.5 [&::-webkit-slider-runnable-track]:rounded-full [&::-webkit-slider-thumb]:-mt-[7px] [&::-webkit-slider-thumb]:h-5 [&::-webkit-slider-thumb]:w-5 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-[5px] [&::-webkit-slider-thumb]:border-solid [&::-webkit-slider-thumb]:border-primary [&::-webkit-slider-thumb]:shadow-raised"
          {...props}
        />
      </span>
    </label>
  );
}
