"use client";

import * as React from "react";
import { PikaIcon } from "@pikaicons/react";
import { EyeOffIcon, EyeOnIcon } from "@pikaicons/core-free";
import { Input, type InputProps } from "@/components/dashlet/input";
import { TickMeter } from "@/components/dashlet/tick-meter";

export interface PasswordInputProps extends Omit<InputProps, "type" | "after"> {
  /** Shows a length meter for new passwords. */
  meter?: boolean;
}

/** A password field that can be shown, with an optional strength meter. */
export function PasswordInput({ meter, onChange, ...props }: PasswordInputProps) {
  const [show, setShow] = React.useState(false);
  const [length, setLength] = React.useState(0);
  return (
    <div>
      <Input
        {...props}
        type={show ? "text" : "password"}
        onChange={e => {
          setLength(e.target.value.length);
          onChange?.(e);
        }}
        after={
          <button
            type="button"
            aria-pressed={show}
            aria-label="Show password"
            onClick={() => setShow(!show)}
            className="hover:bg-muted hover:text-foreground grid size-7 place-items-center rounded-sm"
          >
            {show ? <PikaIcon icon={EyeOffIcon} /> : <PikaIcon icon={EyeOnIcon} />}
          </button>
        }
      />
      {meter && (
        // ponytail: length only, the strongest single signal. Add zxcvbn if you need dictionary checks.
        <TickMeter
          label="Password length"
          className="mt-2 h-2.5"
          value={length}
          max={16}
          color={length < 8 ? "var(--critical)" : length < 12 ? "var(--warn)" : "var(--good)"}
          valueText={`${length} characters. ${length < 12 ? "Use at least 12." : "Good length."}`}
        />
      )}
    </div>
  );
}
