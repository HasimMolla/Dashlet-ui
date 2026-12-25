"use client";

import * as React from "react";
import { PikaIcon } from "@pikaicons/react";
import { CheckTickCircleIcon, CopyIcon } from "@pikaicons/core-free";
import { Button, type ButtonProps } from "@/components/dashlet/button";

/** A button with words on it that copies a longer text. */
export function CopyText({ text, children, ...props }: ButtonProps & { text: string }) {
  const [done, setDone] = React.useState(false);
  return (
    <Button
      onClick={async () => {
        await navigator.clipboard.writeText(text);
        setDone(true);
        setTimeout(() => setDone(false), 1500);
      }}
      {...props}
    >
      <PikaIcon icon={done ? CheckTickCircleIcon : CopyIcon} />
      <span aria-live="polite">{done ? "Copied" : children}</span>
    </Button>
  );
}
