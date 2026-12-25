import { PikaIcon } from "@pikaicons/react";
import { ArrowRightIcon } from "@pikaicons/core-free";
import { Button } from "@/components/dashlet/button";
import { MascotRun } from "@/components/dashlet/mascot-run";

export default function Demo() {
  return (
    <MascotRun className="justify-center">
      <Button size="lg">Start for free</Button>
      <Button size="lg" variant="secondary">
        See prices <PikaIcon icon={ArrowRightIcon} />
      </Button>
    </MascotRun>
  );
}
