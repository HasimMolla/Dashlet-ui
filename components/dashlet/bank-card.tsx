import { PikaIcon } from "@pikaicons/react";
import { SnowflakeIcon } from "@pikaicons/core-free";
import { cn } from "@/lib/utils";

const looks = {
  teal: "[--face:var(--teal)]",
  copper: "[--face:var(--orange)]",
  graphite: "[--face:var(--muted-foreground)] dark:[--face:var(--input)]",
  indigo: "[--face:var(--violet)]",
};

export interface BankCardProps extends React.ComponentProps<"div"> {
  /** Card name or issuing bank. */
  label: string;
  holder: string;
  /** Only the last four digits. Never pass a full card number to the browser. */
  last4: string;
  expires: string;
  /** Balance or limit, already formatted. */
  balance?: string;
  look?: keyof typeof looks;
  /** Greys the card out and says so. */
  frozen?: boolean;
}

/** A payment card with its balance, last four digits and expiry. */
export function BankCard({
  label,
  holder,
  last4,
  expires,
  balance,
  look = "teal",
  frozen,
  className,
  ...props
}: BankCardProps) {
  return (
    <div
      className={cn(
        "flex aspect-[1.586] w-full max-w-80 flex-col justify-between rounded-xl p-4 ring-1 transition-colors duration-200 ring-inset motion-reduce:transition-none",
        frozen
          ? "bg-tray text-muted-foreground ring-foreground/10"
          : "bg-[color-mix(in_oklab,var(--face),black_42%)] bg-[linear-gradient(150deg,rgb(255_255_255/0.14),transparent_60%)] text-white ring-white/12",
        looks[look],
        className,
      )}
      {...props}
    >
      <div className="flex h-6 items-center justify-between gap-3 text-[13px] font-medium">
        <span className="truncate">{label}</span>
        {frozen ? (
          <span className="bg-card text-foreground shadow-raised flex h-6 items-center gap-1 rounded-sm px-2 text-xs">
            <PikaIcon icon={SnowflakeIcon} size={12} aria-hidden /> Frozen
          </span>
        ) : (
          <svg viewBox="0 0 28 20" className="h-5 fill-none stroke-current opacity-70" aria-hidden>
            <rect x={0.75} y={0.75} width={26.5} height={18.5} rx={4} strokeWidth={1.5} />
            <path d="M1 7h8v6H1M27 7h-8v6h8M9 1v18M19 1v18" strokeWidth={1.25} />
          </svg>
        )}
      </div>
      {balance && (
        <div className="font-display text-2xl leading-none font-medium tracking-tight tabular-nums">
          {balance}
        </div>
      )}
      <div className="flex items-end justify-between gap-3 text-xs">
        <div className="min-w-0">
          <div className="font-figure text-[13px] tracking-wider">
            <span className="sr-only">Card ending in </span>
            <span aria-hidden>•••• </span>
            {last4}
          </div>
          <div className="mt-1 truncate opacity-80">{holder}</div>
        </div>
        <div className="font-figure opacity-80">
          <span className="sr-only">Expires </span>
          {expires}
        </div>
      </div>
    </div>
  );
}
