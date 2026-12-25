"use client";

import * as React from "react";
import { PikaIcon } from "@pikaicons/react";
import { MultipleCrossCancelIcon } from "@pikaicons/core-free";
import { cn } from "@/lib/utils";

const sizes = {
  sm: "max-w-sm",
  md: "max-w-lg",
  lg: "max-w-2xl",
  xl: "max-w-4xl",
  full: "max-w-[calc(100vw-2rem)]",
};

export interface ModalProps extends Omit<
  React.ComponentProps<"dialog">,
  "title" | "open" | "onClose"
> {
  open: boolean;
  onClose: () => void;
  title: React.ReactNode;
  description?: React.ReactNode;
  footer?: React.ReactNode;
  size?: keyof typeof sizes;
  /** Dock to the right edge at full height, for looking into a row without leaving the page. */
  side?: "right";
  /** Turn off closing by clicking outside, for forms that would lose work. */
  closeOnOutsideClick?: boolean;
}

/** A native dialog: focus stays inside, Escape closes it, the page behind is inert. */
export function Modal({
  open,
  onClose,
  title,
  description,
  footer,
  size = "md",
  side,
  closeOnOutsideClick = true,
  className,
  children,
  ...props
}: ModalProps) {
  const ref = React.useRef<HTMLDialogElement>(null);
  const id = React.useId();
  React.useEffect(() => {
    const d = ref.current;
    if (open && !d?.open) d?.showModal();
    if (!open && d?.open) d.close();
  }, [open]);
  return (
    <dialog
      ref={ref}
      aria-labelledby={id}
      onClose={onClose}
      onClick={e => closeOnOutsideClick && e.target === e.currentTarget && onClose()}
      className={cn(
        "bg-card text-foreground m-auto w-[calc(100%-2rem)] rounded-xl opacity-0 shadow-float transition-[opacity,translate,overlay,display] transition-discrete duration-200 backdrop:bg-black/35 backdrop:backdrop-blur-[2px] backdrop:opacity-0 backdrop:transition-opacity open:opacity-100 open:backdrop:opacity-100 motion-reduce:transition-none starting:open:opacity-0 starting:open:backdrop:opacity-0",
        side === "right"
          ? "mr-2 h-[calc(100dvh-1rem)] max-h-none max-w-md translate-x-8 open:translate-x-0 starting:open:translate-x-8"
          : ["translate-y-3 open:translate-y-0 starting:open:translate-y-3", sizes[size]],
        className,
      )}
      {...props}
    >
      <div className="flex h-full flex-col">
        <header className="flex items-start gap-3 border-b py-2.5 pr-2.5 pl-4">
          <div className="min-w-0 flex-1 py-0.5">
            <h2 id={id} className="text-[15px] font-medium">
              {title}
            </h2>
            {description && (
              <p className="text-muted-foreground mt-0.5 text-[13px]">{description}</p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="text-muted-foreground hover:bg-accent hover:text-foreground grid size-7 place-items-center rounded-sm"
          >
            <PikaIcon icon={MultipleCrossCancelIcon} className="size-4" />
          </button>
        </header>
        <div className="min-h-0 flex-1 overflow-auto p-4 text-[13px]">
          {children}
        </div>
        {footer && <footer className="flex justify-end gap-2 border-t p-3">{footer}</footer>}
      </div>
    </dialog>
  );
}
