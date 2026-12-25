import { PikaIcon } from "@pikaicons/react";
import { MultipleCrossCancelIcon } from "@pikaicons/core-free";
import { cn } from "@/lib/utils";
import type { Status } from "@/lib/dashlet";
import { Lamp } from "@/components/dashlet/lamp";

const tones: Record<Status, string> = {
  good: "bg-good/8 ring-good/30",
  warn: "bg-warn/12 ring-warn/45",
  critical: "bg-critical/7 ring-critical/30",
  idle: "bg-soft ring-primary/18",
};

export interface AlertProps extends Omit<React.ComponentProps<"div">, "title"> {
  /** "idle" is for plain information. */
  status?: Status;
  title: React.ReactNode;
  /** Buttons or links at the end. */
  action?: React.ReactNode;
  /** Adds a close button. */
  onClose?: () => void;
}

/** Something the reader should know, with what to do about it. */
export function Alert({
  status = "idle",
  title,
  action,
  onClose,
  className,
  children,
  ...props
}: AlertProps) {
  return (
    <div
      role={status === "critical" ? "alert" : "status"}
      className={cn(
        "flex items-start gap-2.5 rounded-lg pr-2.5 pl-3.5 text-[13px] ring-1 ring-inset",
        tones[status],
        className,
      )}
      {...props}
    >
      <Lamp status={status} className="py-3" />
      <div className="min-w-0 flex-1 py-2.5">
        <p className="font-medium">{title}</p>
        {children && <div className="text-muted-foreground mt-0.5">{children}</div>}
      </div>
      {action && <div className="flex shrink-0 items-center gap-1.5 self-center">{action}</div>}
      {onClose && (
        <button
          type="button"
          onClick={onClose}
          aria-label="Dismiss"
          className="text-muted-foreground hover:bg-muted hover:text-foreground my-2 grid size-7 shrink-0 place-items-center rounded-sm"
        >
          <PikaIcon icon={MultipleCrossCancelIcon} className="size-4" />
        </button>
      )}
    </div>
  );
}
