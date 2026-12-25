import { PikaIcon } from "@pikaicons/react";
import { Package01Icon, PrinterIcon, Share01Icon } from "@pikaicons/core-free";
import { Button } from "@/components/dashlet/button";
import { Tooltip } from "@/components/dashlet/tooltip";

export default function Demo() {
  return (
    <div className="flex items-center gap-2.5">
      <Tooltip text="Print">
        <Button size="icon" variant="secondary" aria-label="Print">
          <PikaIcon icon={PrinterIcon} />
        </Button>
      </Tooltip>
      <Tooltip text="Share" side="bottom">
        <Button size="icon" variant="secondary" aria-label="Share">
          <PikaIcon icon={Share01Icon} />
        </Button>
      </Tooltip>
      <Tooltip text="Move to the archive" side="right">
        <Button size="icon" variant="secondary" aria-label="Archive">
          <PikaIcon icon={Package01Icon} />
        </Button>
      </Tooltip>
    </div>
  );
}
