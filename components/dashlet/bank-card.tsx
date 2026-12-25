import { PikaIcon } from "@pikaicons/react";
import { SnowflakeIcon } from "@pikaicons/core-free";
import { cn } from "@/lib/utils";

const looks = {
  teal: "from-[oklch(0.5_0.09_186)] to-[oklch(0.33_0.06_190)]",
  copper: "from-[oklch(0.62_0.14_48)] to-[oklch(0.42_0.11_40)]",
  graphite: "from-[oklch(0.36_0.01_220)] to-[oklch(0.2_0.01_220)]",
  indigo: "from-[oklch(0.48_0.17_280)] to-[oklch(0.32_0.12_275)]",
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
  frozen?: boolean;
}

/** A payment card you can almost pick up. */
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
        "relative isolate flex aspect-[1.586] w-full max-w-80 flex-col justify-between overflow-hidden rounded-xl bg-linear-150 p-4 text-white shadow-[inset_0_1px_0_rgb(255_255_255/0.35),inset_0_-1px_0_rgb(0_0_0/0.4),0_8px_20px_-8px_rgb(0_0_0/0.5)]",
        looks[look],
        className,
      )}
      {...props}
    >
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(circle,#fff_1px,transparent_1.3px)] [mask-image:linear-gradient(240deg,#000,transparent_60%)] bg-size-[7px_7px] opacity-30" />
      <div className="flex items-start justify-between text-sm font-medium">
        {label}
        <svg viewBox="0 0 34 26" className="w-9" aria-hidden>
          <rect width={34} height={26} rx={5} fill="oklch(0.84 0.09 85)" />
          <path
            d="M0 9h11v8H0M34 9H23v8h11M11 0v26M23 0v26"
            fill="none"
            stroke="oklch(0.55 0.08 80)"
            strokeWidth={1.2}
          />
        </svg>
      </div>
      {balance && (
        <div className="text-[26px] leading-none font-medium tracking-tight">{balance}</div>
      )}
      <div className="flex items-end justify-between gap-3 text-xs">
        <div className="min-w-0">
          <div className="font-figure text-sm tracking-wider">
            <span className="sr-only">Card ending in </span>
            <span aria-hidden>•••• </span>
            {last4}
          </div>
          <div className="mt-1 truncate opacity-80">{holder}</div>
        </div>
        <div className="font-figure opacity-80">{expires}</div>
      </div>
      {frozen && (
        <div className="absolute inset-0 grid place-items-center bg-white/25 backdrop-blur-[3px]">
          <span className="flex items-center gap-1.5 rounded-md bg-black/60 px-2.5 py-1.5 text-xs font-medium">
            <PikaIcon icon={SnowflakeIcon} className="size-3.5" /> Frozen
          </span>
        </div>
      )}
    </div>
  );
}
