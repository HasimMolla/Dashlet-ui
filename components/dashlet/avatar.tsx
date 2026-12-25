/* eslint-disable @next/next/no-img-element -- must work outside Next.js */
import { cn } from "@/lib/utils";
import type { Status } from "@/lib/dashlet";
import { Lamp } from "@/components/dashlet/lamp";

const sizes = {
  sm: "size-6 text-[10px]",
  md: "size-8 text-xs",
  lg: "size-10 text-sm",
  xl: "size-14 text-lg",
};

export interface AvatarProps extends React.ComponentProps<"span"> {
  /** Used for the initials, the background colour and the alt text. */
  name: string;
  src?: string;
  size?: keyof typeof sizes;
  shape?: "square" | "circle";
  /** Adds a status lamp at the corner. */
  status?: Status;
}

/** A photo, or initials on a colour that stays the same for the same name. */
export function Avatar({
  name,
  src,
  size = "md",
  shape = "square",
  status,
  className,
  ...props
}: AvatarProps) {
  const hue = [...name].reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 360, 7);
  const initials = name
    .split(/\s+/)
    .map(w => w[0])
    .filter((_, i, all) => i === 0 || i === all.length - 1)
    .join("");
  return (
    <span
      className={cn("relative inline-flex shrink-0 font-medium", sizes[size], className)}
      {...props}
    >
      <span
        role="img"
        aria-label={name}
        className={cn(
          "grid size-full place-items-center overflow-hidden",
          shape === "circle" ? "rounded-full" : "rounded-[28%]",
        )}
        style={{ background: `oklch(0.87 0.065 ${hue})`, color: `oklch(0.33 0.075 ${hue})` }}
      >
        {src ? <img src={src} alt="" className="size-full object-cover" /> : initials.toUpperCase()}
      </span>
      {status && (
        <span className="bg-card absolute -right-1 -bottom-1 grid place-items-center rounded-full p-px">
          <Lamp status={status} className="[&_svg]:size-2.5" />
        </span>
      )}
    </span>
  );
}

export interface AvatarGroupProps extends React.ComponentProps<"span"> {
  names: string[];
  /** Show this many, then a count. */
  limit?: number;
  size?: keyof typeof sizes;
}

/** Avatars side by side, with a count for the rest. No overlap, so every name stays readable. */
export function AvatarGroup({
  names,
  limit = 4,
  size = "sm",
  className,
  ...props
}: AvatarGroupProps) {
  const rest = names.length - limit;
  return (
    <span className={cn("inline-flex gap-0.5", className)} {...props}>
      {names.slice(0, limit).map(n => (
        <Avatar key={n} name={n} size={size} />
      ))}
      {rest > 0 && (
        <span
          className={cn(
            "bg-muted grid place-items-center rounded-[28%] font-medium",
            sizes[size],
          )}
        >
          <span className="sr-only">and </span>+{rest}
        </span>
      )}
    </span>
  );
}
