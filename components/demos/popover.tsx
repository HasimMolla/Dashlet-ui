"use client";

import { PikaIcon } from "@pikaicons/react";
import { InformationCircleIcon } from "@pikaicons/core-free";
import { Button } from "@/components/dashlet/button";
import { Popover } from "@/components/dashlet/popover";

export default function Demo() {
  return (
    <Popover
      button={
        <>
          <PikaIcon icon={InformationCircleIcon} /> How is this counted?
        </>
      }
    >
      {close => (
        <div className="max-w-60 space-y-3 p-2 text-[13px]">
          <p>A visit starts when someone opens a page, and ends after 30 quiet minutes.</p>
          <Button size="sm" variant="secondary" onClick={close}>
            Got it
          </Button>
        </div>
      )}
    </Popover>
  );
}
