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

/** An open incident: what is broken, for how long, who works on it and what changed last. */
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
      <h4 className="text-[15px] leading-snug font-medium text-balance">{title}</h4>
      <p className="text-muted-foreground mt-1 text-[13px] text-pretty">{impact}</p>
      <dl className="text-muted-foreground mt-4 flex gap-8 text-xs">
        <div>
          <dt>Open for</dt>
          <dd className="text-foreground font-display mt-1 text-xl leading-6 font-medium tracking-tight tabular-nums">
            {duration}
          </dd>
        </div>
        <div>
          <dt>Working on it</dt>
          <dd className="mt-1 h-6">
            <AvatarGroup names={responders} limit={4} />
          </dd>
        </div>
      </dl>
      <ActivityFeed items={updates} className="mt-4 border-t pt-4" />
    </Panel>
  );
}
