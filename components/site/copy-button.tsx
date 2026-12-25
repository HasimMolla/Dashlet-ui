"use client";

import * as React from "react";
import { PikaIcon } from "@pikaicons/react";
import { CheckTickCircleIcon, CopyIcon } from "@pikaicons/core-free";
import { Button } from "@/components/dashlet/button";
import { cn } from "@/lib/utils";

/** A small button that copies a text. The label says what is copied. */
export function CopyButton({
  text,
  label = "Copy",
  className,
}: {
  text: string;
  label?: string;
  className?: string;
}) {
  const [done, setDone] = React.useState(false);
  const copy = async () => {
    await navigator.clipboard.writeText(text);
    setDone(true);
    setTimeout(() => setDone(false), 1500);
  };
  return (
    <Button
      variant="ghost"
      size="icon-sm"
      onClick={copy}
      aria-label={label}
      title={label}
      className={cn("max-sm:size-9", className)}
    >
      <PikaIcon
        icon={done ? CheckTickCircleIcon : CopyIcon}
        className={done ? "text-good-text" : undefined}
      />
      <span role="status" className="sr-only">
        {done && "Copied"}
      </span>
    </Button>
  );
}
