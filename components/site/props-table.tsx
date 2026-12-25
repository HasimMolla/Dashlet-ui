import type { Part } from "@/lib/registry";
import { cn } from "@/lib/utils";

/** A sentence from a comment in the code, where names stand between backticks. */
export const Words = ({ children }: { children: string }) =>
  children.split("`").map((text, i) =>
    i % 2 ? (
      <code key={i} className="text-foreground font-mono text-[0.88em]">
        {text}
      </code>
    ) : (
      text
    ),
  );

/** What one component takes: the name, what it is for, and the type. */
export function PropsTable({ part, className }: { part: Part; className?: string }) {
  return (
    <div className={cn("bg-tray ring-foreground/6 rounded-xl p-1.5 ring-1 ring-inset", className)}>
      {part.props.length > 0 && (
        <div className="bg-card shadow-raised @container overflow-hidden rounded-lg">
          <dl>
            {part.props.map(p => (
              <div
                key={p.name}
                className="grid gap-x-6 gap-y-1 border-b px-4 py-3 last:border-b-0 @xl:grid-cols-[9.5rem_minmax(0,1fr)] @4xl:grid-cols-[10rem_minmax(0,1fr)_16rem]"
              >
                <dt className="flex items-baseline gap-2 @xl:block">
                  <code className="font-mono text-[12.5px] font-medium break-words">{p.name}</code>
                  {p.required && (
                    <span className="text-primary-text block text-xs @xl:mt-0.5">required</span>
                  )}
                </dt>
                <dd className="min-w-0 @4xl:contents">
                  <div>
                    {p.about && (
                      <p className="max-w-[60ch] text-[13.5px] leading-relaxed text-pretty">
                        <Words>{p.about}</Words>
                      </p>
                    )}
                    {p.initial && (
                      <p className="text-muted-foreground mt-0.5 text-xs">
                        Starts as{" "}
                        <code className="text-foreground font-mono text-xs">{p.initial}</code>
                      </p>
                    )}
                  </div>
                  <code className="text-muted-foreground mt-1 block font-mono text-xs leading-relaxed break-words @4xl:mt-0">
                    {p.type}
                  </code>
                </dd>
              </div>
            ))}
          </dl>
        </div>
      )}
      {part.also && (
        <p className="text-muted-foreground px-2.5 py-2 text-[13px]">
          {part.props.length ? "Also takes" : "Takes"} {part.also}.
        </p>
      )}
    </div>
  );
}
