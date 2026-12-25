"use client";

import * as React from "react";
import { Button } from "@/components/dashlet/button";
import { Input } from "@/components/dashlet/input";
import { Modal } from "@/components/dashlet/modal";

export default function Demo() {
  const [open, setOpen] = React.useState<"dialog" | "drawer" | null>(null);
  const close = () => setOpen(null);
  return (
    <div className="flex gap-2.5">
      <Button onClick={() => setOpen("dialog")}>Open a dialog</Button>
      <Button variant="secondary" onClick={() => setOpen("drawer")}>
        Open a drawer
      </Button>
      <Modal
        open={open === "dialog"}
        onClose={close}
        title="Delete this playlist?"
        description="Its 48 songs stay in your library."
        size="sm"
        footer={
          <>
            <Button variant="ghost" onClick={close}>
              Keep it
            </Button>
            <Button variant="danger" onClick={close}>
              Delete playlist
            </Button>
          </>
        }
      />
      <Modal
        open={open === "drawer"}
        onClose={close}
        side="right"
        title="Add a plant"
        description="We will remind you when it is thirsty."
        footer={<Button onClick={close}>Add plant</Button>}
      >
        <div className="space-y-4">
          <Input label="Name" placeholder="Kitchen basil" />
          <Input label="Water every" inputMode="numeric" defaultValue="3" after="days" />
        </div>
      </Modal>
    </div>
  );
}
