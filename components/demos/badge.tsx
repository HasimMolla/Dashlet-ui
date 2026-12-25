import { Badge } from "@/components/dashlet/badge";

export default function Demo() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-2.5">
      <Badge>Draft</Badge>
      <Badge tone="accent">New</Badge>
      <Badge tone="good">Paid</Badge>
      <Badge tone="warn">Due soon</Badge>
      <Badge tone="critical">Overdue</Badge>
      <Badge tone="good" size="md">
        Delivered
      </Badge>
    </div>
  );
}
