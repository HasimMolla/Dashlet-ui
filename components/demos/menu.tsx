import { PikaIcon } from "@pikaicons/react";
import {
  CopyIcon,
  DeleteDustbin01Icon,
  PencilEditIcon,
  ThreeDotsMenuHorizontalIcon,
} from "@pikaicons/core-free";
import { Menu } from "@/components/dashlet/menu";

export default function Demo() {
  return (
    <Menu
      button={<PikaIcon icon={ThreeDotsMenuHorizontalIcon} />}
      aria-label="More actions"
      items={[
        { label: "Rename", icon: <PikaIcon icon={PencilEditIcon} />, hint: "R" },
        { label: "Make a copy", icon: <PikaIcon icon={CopyIcon} /> },
        "divider",
        { label: "Delete", icon: <PikaIcon icon={DeleteDustbin01Icon} />, danger: true },
      ]}
    />
  );
}
