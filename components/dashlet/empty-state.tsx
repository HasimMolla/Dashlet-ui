import { PikaIcon } from "@pikaicons/react";
import { AlertTriangleIcon, FolderIcon, SearchBigIcon } from "@pikaicons/core-free";
import { cn } from "@/lib/utils";

const icons = { sleep: FolderIcon, lost: SearchBigIcon, alert: AlertTriangleIcon };

export interface EmptyStateProps extends Omit<React.ComponentProps<"div">, "title"> {
  title: React.ReactNode;
  /** Why it is empty: "sleep" for nothing yet, "lost" for no match, "alert" for a failure. */
  mood?: keyof typeof icons;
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
      <span className="bg-card text-muted-foreground shadow-raised mb-3 grid size-10 place-items-center rounded-lg">
        <PikaIcon icon={icons[mood]} size={18} aria-hidden />
      </span>
      <p className="text-sm font-medium">{title}</p>
      {children && <p className="text-muted-foreground max-w-xs text-pretty">{children}</p>}
      {action && <div className="mt-3 flex gap-2">{action}</div>}
    </div>
  );
}
