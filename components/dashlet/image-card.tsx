/* eslint-disable @next/next/no-img-element -- must work outside Next.js */
import { cn } from "@/lib/utils";

export interface ImageCardProps extends Omit<React.ComponentProps<"figure">, "title"> {
  src: string;
  /** What the picture shows. Leave it empty only if the title already says it. */
  alt: string;
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  /** A button or link at the end of the caption. */
  action?: React.ReactNode;
}

/** A picture with its caption below, so nothing covers the photo. */
export function ImageCard({
  src,
  alt,
  title,
  subtitle,
  action,
  className,
  ...props
}: ImageCardProps) {
  return (
    <figure
      className={cn("group bg-card shadow-raised min-w-0 overflow-hidden rounded-xl", className)}
      {...props}
    >
      <div className="aspect-4/3 overflow-hidden">
        <img
          src={src}
          alt={alt}
          loading="lazy"
          className="size-full object-cover transition-[scale] duration-500 group-hover:scale-[1.03] motion-reduce:transition-none"
        />
      </div>
      <figcaption className="flex items-center gap-3 py-3 pr-2.5 pl-3.5 text-[13px]">
        <div className="min-w-0 flex-1">
          <div className="truncate font-medium">{title}</div>
          {subtitle && <div className="text-muted-foreground truncate text-xs">{subtitle}</div>}
        </div>
        {action}
      </figcaption>
    </figure>
  );
}
