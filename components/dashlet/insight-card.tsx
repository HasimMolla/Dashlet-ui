import { cn } from "@/lib/utils";
import { Mascot, type Mood } from "@/components/dashlet/mascot";

export interface InsightCardProps extends Omit<React.ComponentProps<"div">, "title"> {
  /** The finding, in one plain sentence. */
  title: React.ReactNode;
  mood?: Mood;
  /** What to do about it. */
  action?: React.ReactNode;
}

/** Dash stands on the edge of the card and points something out. Use it for one finding per page. */
export function InsightCard({
  title,
  mood = "idle",
  action,
  className,
  children,
  ...props
}: InsightCardProps) {
  return (
    <div
      className={cn(
        "bg-soft relative mt-9 min-w-0 rounded-xl p-4 text-[13px] ring-1 ring-inset ring-primary/12",
        className,
      )}
      {...props}
    >
      <Mascot mood={mood} className="absolute right-6 bottom-full w-9" />
      <p className="text-[15px] font-medium text-pretty">{title}</p>
      {children && <div className="text-muted-foreground mt-1 text-pretty">{children}</div>}
      {action && <div className="mt-3 flex flex-wrap gap-2">{action}</div>}
    </div>
  );
}
