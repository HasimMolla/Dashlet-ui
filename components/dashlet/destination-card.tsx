/* eslint-disable @next/next/no-img-element -- must work outside Next.js */
import { PikaIcon } from "@pikaicons/react";
import { StarIcon } from "@pikaicons/core-free";
import { cn } from "@/lib/utils";

export interface DestinationCardProps extends React.ComponentProps<"article"> {
  name: string;
  country: string;
  src: string;
  /** What the picture shows. */
  alt?: string;
  /** Out of 5. */
  rating?: number;
  /** Three-letter airport code, printed large on the stub. */
  code?: string;
  /** Small facts on the stub: price, flight time, best month. */
  facts?: { label: string; value: string }[];
}

/** A place as a boarding pass: picture on the pass, facts on the tear-off stub. */
export function DestinationCard({
  name,
  country,
  src,
  alt = "",
  rating,
  code,
  facts,
  className,
  ...props
}: DestinationCardProps) {
  return (
    <article
      className={cn(
        "w-full max-w-72 text-[13px] drop-shadow-[0_2px_6px_rgb(0_0_0/0.14)]",
        className,
      )}
      {...props}
    >
      <div className="bg-card rounded-t-xl p-1.5 pb-0">
        <img
          src={src}
          alt={alt}
          loading="lazy"
          className="aspect-4/3 w-full rounded-lg object-cover"
        />
        <div className="flex items-end justify-between gap-3 px-2 pt-3 pb-2.5">
          <div className="min-w-0">
            <h3 className="truncate text-lg leading-tight font-medium tracking-tight">{name}</h3>
            <p className="text-muted-foreground">{country}</p>
          </div>
          {rating !== undefined && (
            <span
              className="font-figure flex items-center gap-1 text-xs"
              aria-label={`Rated ${rating} out of 5`}
            >
              <PikaIcon icon={StarIcon} className="fill-warn stroke-warn size-3.5" aria-hidden />
              {rating.toFixed(1)}
            </span>
          )}
        </div>
      </div>
      <div className="flex h-3.5" aria-hidden>
        <span className="w-3.5 bg-[radial-gradient(circle_at_0_50%,transparent_6.5px,var(--card)_7px)]" />
        <span className="bg-card flex-1 bg-[repeating-linear-gradient(90deg,var(--input)_0_6px,transparent_6px_12px)] bg-size-[100%_1.5px] bg-center bg-no-repeat" />
        <span className="w-3.5 bg-[radial-gradient(circle_at_100%_50%,transparent_6.5px,var(--card)_7px)]" />
      </div>
      <div className="bg-card flex items-end gap-5 rounded-b-xl px-3.5 pt-1.5 pb-3">
        {code && (
          <span className="font-figure text-2xl leading-none font-bold tracking-wide">{code}</span>
        )}
        <dl className="ml-auto flex gap-5 text-right">
          {facts?.map(f => (
            <div key={f.label}>
              <dt className="text-muted-foreground text-xs">{f.label}</dt>
              <dd className="font-figure text-xs">{f.value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </article>
  );
}
