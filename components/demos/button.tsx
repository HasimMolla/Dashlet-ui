"use client";

import * as React from "react";
import { PikaIcon } from "@pikaicons/react";
import { DeleteDustbin01Icon, PlusIcon } from "@pikaicons/core-free";
import { Button } from "@/components/dashlet/button";

export default function Demo() {
  const [saving, setSaving] = React.useState(false);
  const save = () => {
    setSaving(true);
    setTimeout(() => setSaving(false), 1500);
  };
  return (
    <div className="flex flex-col items-center gap-5">
      <div className="flex flex-wrap items-center justify-center gap-2.5">
        <Button loading={saving} onClick={save}>
          Save changes
        </Button>
        <Button variant="secondary">
          <PikaIcon icon={PlusIcon} /> Add a guest
        </Button>
        <Button variant="ghost">Not now</Button>
        <Button variant="danger">
          <PikaIcon icon={DeleteDustbin01Icon} /> Delete
        </Button>
      </div>
      <div className="flex flex-wrap items-center justify-center gap-2.5">
        <Button size="sm">Small</Button>
        <Button>Medium</Button>
        <Button size="lg">Large</Button>
        <Button size="icon" variant="secondary" aria-label="Add">
          <PikaIcon icon={PlusIcon} />
        </Button>
      </div>
    </div>
  );
}
