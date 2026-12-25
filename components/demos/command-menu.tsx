"use client";

import * as React from "react";
import { PikaIcon } from "@pikaicons/react";
import { File02Icon, Settings01Icon, UserPlusIcon } from "@pikaicons/core-free";
import { Button } from "@/components/dashlet/button";
import { CommandMenu } from "@/components/dashlet/command-menu";

export default function Demo() {
  const [open, setOpen] = React.useState(false);
  const [last, setLast] = React.useState("");
  const pick = (label: string) => () => setLast(label);
  return (
    <div className="flex flex-col items-center gap-3">
      <Button variant="secondary" onClick={() => setOpen(true)}>
        Open the menu
      </Button>
      <p className="text-muted-foreground h-5 text-[13px]">{last && `You chose “${last}”.`}</p>
      <CommandMenu
        open={open}
        onOpenChange={setOpen}
        shortcut={false}
        groups={[
          {
            label: "Pages",
            items: [
              {
                label: "Invoices",
                icon: <PikaIcon icon={File02Icon} />,
                onSelect: pick("Invoices"),
              },
              {
                label: "Settings",
                icon: <PikaIcon icon={Settings01Icon} />,
                onSelect: pick("Settings"),
              },
            ],
          },
          {
            label: "Actions",
            items: [
              {
                label: "Invite someone",
                keywords: "add user member",
                icon: <PikaIcon icon={UserPlusIcon} />,
                onSelect: pick("Invite someone"),
              },
            ],
          },
        ]}
      />
    </div>
  );
}
