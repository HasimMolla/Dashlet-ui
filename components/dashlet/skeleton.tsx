import { cn } from "@/lib/utils";

/** A field of unlit dots with light passing over it, in place of a grey block. */
export function Skeleton({ className, ...props }: React.ComponentProps<"div">) {
  const dots = "radial-gradient(circle, currentColor 1px, transparent 1.4px) 0 0 / 6px 6px";
  return (
    <div
      aria-hidden
      className={cn("text-input relative h-4 overflow-hidden rounded-sm", className)}
      {...props}
    >
      <div className="absolute inset-0" style={{ background: dots }} />
      <div
        className="animate-sweep text-muted-foreground absolute inset-0 [mask-image:linear-gradient(100deg,transparent_35%,#000_50%,transparent_65%)] [mask-size:200%_100%] motion-reduce:hidden"
        style={{ background: dots }}
      />
    </div>
  );
}
