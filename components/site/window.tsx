"use client";

import { PikaIcon } from "@pikaicons/react";
import { LaptopIcon, LockCloseIcon, PhoneIcon, TvIcon } from "@pikaicons/core-free";
import { useWidth } from "@/components/dashlet/chart";
import { Segmented } from "@/components/dashlet/segmented";
import { cn } from "@/lib/utils";

/** The frame around a running screen: the three tiles of the logo, an address and controls. */
export function Window({
  address,
  tools,
  className,
  children,
}: {
  address: string;
  tools?: React.ReactNode;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={cn("bg-tray ring-foreground/8 shadow-raised rounded-2xl p-1.5", className)}>
      <div className="flex h-11 items-center gap-3 pr-1 pb-1.5 pl-3">
        <span className="flex gap-1" aria-hidden>
          <span className="bg-foreground/22 h-3 w-1.25 rounded-[2px]" />
          <span className="grid gap-0.5">
            <span className="bg-foreground/22 h-1.25 w-3 rounded-[2px] rounded-tr-[5px]" />
            <span className="bg-foreground/12 h-1.25 w-3 rounded-[2px] rounded-br-[5px]" />
          </span>
        </span>
        <span className="bg-foreground/5 text-muted-foreground flex h-7 min-w-0 items-center gap-1.5 rounded-sm px-2.5 text-xs">
          <PikaIcon icon={LockCloseIcon} size={12} className="shrink-0" aria-hidden />
          <span className="truncate">{address}</span>
        </span>
        <div className="ml-auto flex items-center gap-1.5">{tools}</div>
      </div>
      <div className="bg-background shadow-raised overflow-hidden rounded-xl">{children}</div>
    </div>
  );
}

export const devices = [
  { value: "1360", label: "Desktop", icon: TvIcon },
  { value: "820", label: "Tablet", icon: LaptopIcon },
  { value: "390", label: "Phone", icon: PhoneIcon },
] as const;
export type Device = (typeof devices)[number]["value"];

export const DevicePicker = ({
  value,
  onChange,
  className,
}: {
  value: Device;
  onChange: (d: Device) => void;
  className?: string;
}) => (
  <Segmented
    label="Screen size"
    value={value}
    onChange={onChange}
    className={className}
    options={devices.map(d => ({
      value: d.value,
      label: (
        <>
          <PikaIcon icon={d.icon} size={15} aria-hidden />
          <span className="sr-only">{d.label}</span>
        </>
      ),
    }))}
  />
);

/** A working page at a fixed width, made smaller when there is less room. */
export function Scaled({
  width,
  className,
  children,
}: {
  width: number;
  /** Needs a height. */
  className?: string;
  children: React.ReactNode;
}) {
  const [ref, room] = useWidth(1200);
  const scale = Math.min(1, room / width);
  return (
    <div ref={ref} className={cn("relative overflow-hidden", className)}>
      <div
        className="absolute top-0 left-1/2 origin-top -translate-x-1/2 [scrollbar-width:none] overflow-auto"
        style={{ width, height: `${100 / scale}%`, scale: String(scale) }}
      >
        {children}
      </div>
    </div>
  );
}
