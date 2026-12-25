import { cn } from "@/lib/utils";
import { Avatar } from "@/components/dashlet/avatar";

export interface Message {
  from: string;
  /** Already formatted, such as "09:42". */
  time?: string;
  text: React.ReactNode;
  /** Written by your side. It moves to the right and takes the main colour. */
  mine?: boolean;
  /** Only your team can see it. */
  internal?: boolean;
}

export interface ThreadProps extends React.ComponentProps<"ol"> {
  /** Names the conversation for screen readers. */
  label: string;
  messages: Message[];
}

/** A conversation, oldest first. Notes for the team look different from what the customer sees. */
export function Thread({ label, messages, className, ...props }: ThreadProps) {
  return (
    <ol aria-label={label} className={cn("flex flex-col gap-4 text-[13px]", className)} {...props}>
      {messages.map((m, i) => (
        <li key={i} className={cn("flex items-end gap-2.5", m.mine && "flex-row-reverse")}>
          <Avatar name={m.from} shape="circle" size="sm" />
          <div className={cn("flex max-w-[82%] flex-col gap-1", m.mine && "items-end")}>
            <div
              className={cn(
                "rounded-xl px-3.5 py-2.5 leading-relaxed text-pretty",
                m.internal
                  ? "border-warn bg-warn/10 border border-dashed"
                  : m.mine
                    ? "bg-primary text-primary-foreground rounded-br-xs"
                    : "bg-muted rounded-bl-xs",
              )}
            >
              {m.text}
            </div>
            <div className="text-muted-foreground px-1 text-xs">
              {m.internal ? `${m.from}, note for the team` : m.from}
              {m.time && ` · ${m.time}`}
            </div>
          </div>
        </li>
      ))}
    </ol>
  );
}
