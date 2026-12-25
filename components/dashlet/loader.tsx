import { cn } from "@/lib/utils";

export interface LoaderProps extends React.ComponentProps<"span"> {
  /** Read aloud while loading. */
  label?: string;
}

/** Twelve ticks that light up in turn. Takes its size and colour from the text. */
export function Loader({ label = "Loading", className, ...props }: LoaderProps) {
  return (
    <span role="status" className={cn("inline-flex size-4", className)} {...props}>
      <svg
        viewBox="0 0 24 24"
        className="size-full animate-[spin_1s_steps(12)_infinite] motion-reduce:animate-none"
        stroke="currentColor"
        strokeWidth={2.4}
        strokeLinecap="round"
        aria-hidden
      >
        {Array.from({ length: 12 }, (_, i) => (
          <line
            key={i}
            x1={12}
            y1={2.5}
            x2={12}
            y2={6.5}
            opacity={0.12 + (i / 11) * 0.88}
            transform={`rotate(${i * 30} 12 12)`}
          />
        ))}
      </svg>
      <span className="sr-only">{label}</span>
    </span>
  );
}
