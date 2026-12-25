import { PikaIcon } from "@pikaicons/react";
import {
  AlertTriangleIcon,
  BulbOnIcon,
  ClockIcon,
  GraphTrendLineUpwardIcon,
  MoonIcon,
  QuestionMarkCircleIcon,
} from "@pikaicons/core-free";
import { cn } from "@/lib/utils";

const icons = {
  idle: BulbOnIcon,
  happy: GraphTrendLineUpwardIcon,
  alert: AlertTriangleIcon,
  busy: ClockIcon,
  sleep: MoonIcon,
  lost: QuestionMarkCircleIcon,
};

export interface InsightCardProps extends Omit<React.ComponentProps<"div">, "title"> {
  /** The finding, in one plain sentence. */
  title: React.ReactNode;
  /** Picks the icon: "happy" for good news, "alert" for a warning, "idle" for a remark. */
  mood?: keyof typeof icons;
  /** What to do about it. */
  action?: React.ReactNode;
}

/** One finding in a sentence, with what to do about it. Use it once on a page. */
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
        "bg-soft ring-primary/12 flex min-w-0 gap-3 rounded-xl p-4 text-[13px] ring-1 ring-inset",
        className,
      )}
      {...props}
    >
      <span className="bg-card shadow-raised text-primary-text grid size-8 shrink-0 place-items-center rounded-md">
        <PikaIcon icon={icons[mood]} size={16} aria-hidden />
      </span>
      <div className="min-w-0 flex-1 pt-1.5">
        <p className="text-[15px] leading-5 font-medium text-pretty">{title}</p>
        {children && <div className="text-muted-foreground mt-1 text-pretty">{children}</div>}
        {action && <div className="mt-3 flex flex-wrap gap-2">{action}</div>}
      </div>
    </div>
  );
}
