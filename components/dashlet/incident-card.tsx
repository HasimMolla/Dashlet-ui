import type { Status } from "@/lib/dashlet";
import { AvatarGroup } from "@/components/dashlet/avatar";
import { ActivityFeed, type ActivityFeedProps } from "@/components/dashlet/activity-feed";
import { Badge } from "@/components/dashlet/badge";
import { Panel, type PanelProps } from "@/components/dashlet/panel";

export interface IncidentCardProps extends Omit<PanelProps, "title" | "children"> {
  code: string;
  title: string;
  severity: Exclude<Status, "idle">;
  /** Names the severity in your own scale, such as "SEV 1". */
  severityText: string;
  /** What users notice. */
  impact: string;
  /** Time since it began, already formatted. */
  duration: string;
  responders: string[];
  updates: ActivityFeedProps["items"];
}

/** An open incident: what is broken, for how long, who is on it, what changed last. */
export function IncidentCard({
  code,
  title,
  severity,
  severityText,
  impact,
  duration,
  responders,
  updates,
  ...props
}: IncidentCardProps) {
  return (
    <Panel
      title={code}
      action={
        <Badge tone={severity} className="mr-1">
          {severityText}
        </Badge>
      }
      {...props}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <h4 className="text-[15px] leading-snug font-medium text-balance">{title}</h4>
          <p className="text-muted-foreground mt-1 text-[13px] text-pretty">{impact}</p>
        </div>
        <div className="shrink-0 text-right">
          <div className="font-figure text-lg leading-none font-bold">{duration}</div>
          <div className="mt-1.5">
            <AvatarGroup names={responders} limit={3} />
          </div>
        </div>
      </div>
      <ActivityFeed items={updates} className="mt-3.5 border-t pt-3.5" />
    </Panel>
  );
}
