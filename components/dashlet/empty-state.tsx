import { cn } from "@/lib/utils";
import { Mascot, type Mood } from "@/components/dashlet/mascot";

export interface EmptyStateProps extends Omit<React.ComponentProps<"div">, "title"> {
  title: React.ReactNode;
  /** Dash's mood: "sleep" for nothing yet, "lost" for no match, "alert" for a failure. */
  mood?: Mood;
  /** The way out: usually one button. */
  action?: React.ReactNode;
}

/** What to show when there is nothing to show: why, and what to do next. */
export function EmptyState({
  title,
  mood = "sleep",
  action,
  className,
  children,
  ...props
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        "flex flex-col items-center gap-1 px-6 py-8 text-center text-[13px]",
        className,
      )}
      {...props}
    >
      <Mascot mood={mood} className="mb-3 w-24" />
      <p className="text-sm font-medium">{title}</p>
      {children && <p className="text-muted-foreground max-w-xs text-pretty">{children}</p>}
      {action && <div className="mt-3 flex gap-2">{action}</div>}
    </div>
  );
}
