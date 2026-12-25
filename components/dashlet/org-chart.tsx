import { cn } from "@/lib/utils";
import { Avatar } from "@/components/dashlet/avatar";

export interface OrgNode {
  name: string;
  role?: string;
  /** A small figure or badge at the end, such as the size of the team. */
  note?: React.ReactNode;
  /** An open position: a dashed card without a photo. */
  vacant?: boolean;
  reports?: OrgNode[];
}

export interface OrgChartProps extends React.ComponentProps<"div"> {
  /** Names the chart for screen readers. */
  label: string;
  root: OrgNode;
}

function Card({ node }: { node: OrgNode }) {
  return (
    <div
      className={cn(
        "flex w-44 items-center gap-2.5 rounded-lg p-2 text-left text-[13px]",
        node.vacant ? "border-input border border-dashed" : "bg-card shadow-raised",
      )}
    >
      {node.vacant ? (
        <span className="border-input size-8 shrink-0 rounded-full border border-dashed" />
      ) : (
        <Avatar name={node.name} shape="circle" />
      )}
      <div className="min-w-0 flex-1">
        <div className="truncate font-medium">{node.name}</div>
        {node.role && <div className="text-muted-foreground truncate text-xs">{node.role}</div>}
      </div>
      {node.note && <span className="text-muted-foreground shrink-0 text-xs">{node.note}</span>}
    </div>
  );
}

/** `edge` says where a node sits among its neighbours, which decides how its line is drawn. */
function Branch({ node, edge }: { node: OrgNode; edge?: { first: boolean; last: boolean } }) {
  const kids = node.reports ?? [];
  return (
    <li className={cn("relative flex flex-col items-center px-1.5", edge && "pt-5")}>
      {edge && (
        <>
          <span
            aria-hidden
            className={cn(
              "bg-input absolute top-0 h-px",
              edge.first ? "left-1/2" : "left-0",
              edge.last ? "right-1/2" : "right-0",
            )}
          />
          <span className="bg-input absolute top-0 left-1/2 h-5 w-px" aria-hidden />
        </>
      )}
      <Card node={node} />
      {kids.length > 0 && (
        <>
          <span className="bg-input h-5 w-px" aria-hidden />
          <ul className="flex">
            {kids.map((k, i) => (
              <Branch key={i} node={k} edge={{ first: !i, last: i === kids.length - 1 }} />
            ))}
          </ul>
        </>
      )}
    </li>
  );
}

/** Who works with whom, from the top down. Scrolls sideways when a team is wide. */
export function OrgChart({ label, root, className, ...props }: OrgChartProps) {
  return (
    <div
      className={cn("overflow-x-auto p-1", className)}
      tabIndex={0}
      role="group"
      aria-label={label}
      {...props}
    >
      <ul className="mx-auto w-max">
        <Branch node={root} />
      </ul>
    </div>
  );
}
