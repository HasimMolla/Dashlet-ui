import { cn } from "@/lib/utils";
import type { Status } from "@/lib/dashlet";
import { Avatar } from "@/components/dashlet/avatar";
import { Panel, type PanelProps } from "@/components/dashlet/panel";

export interface PersonCardProps extends Omit<PanelProps, "title" | "children" | "role"> {
  name: string;
  /** Job, room, class: what this person is here. */
  role?: React.ReactNode;
  src?: string;
  status?: Status;
  /** Two to four facts. */
  facts?: { label: string; value: React.ReactNode }[];
  /** A button or link below the facts. */
  children?: React.ReactNode;
}

/** One person and the facts that matter here. */
export function PersonCard({
  name,
  role,
  src,
  status,
  facts = [],
  children,
  ...props
}: PersonCardProps) {
  return (
    <Panel {...props}>
      <div className="flex items-center gap-3">
        <Avatar name={name} src={src} size="lg" shape="circle" status={status} />
        <div className="min-w-0 text-[13px]">
          <div className="truncate text-[15px] font-medium">{name}</div>
          {role && <div className="text-muted-foreground truncate">{role}</div>}
        </div>
      </div>
      {facts.length > 0 && (
        <dl
          className={cn(
            "mt-4 grid gap-x-4 gap-y-3 border-t pt-4 text-[13px]",
            facts.length === 3 ? "grid-cols-3" : "grid-cols-2",
          )}
        >
          {facts.map(f => (
            <div key={f.label} className="min-w-0">
              <dt className="text-muted-foreground truncate text-xs">{f.label}</dt>
              <dd className="mt-0.5 truncate font-medium">{f.value}</dd>
            </div>
          ))}
        </dl>
      )}
      {children && <div className="mt-4 flex flex-wrap gap-2">{children}</div>}
    </Panel>
  );
}
