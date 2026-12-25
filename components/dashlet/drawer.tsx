"use client";

import * as React from "react";
import { PikaIcon } from "@pikaicons/react";
import { MultipleCrossCancelIcon } from "@pikaicons/core-free";
import { cn } from "@/lib/utils";
import { Button } from "@/components/dashlet/button";

const sizes = { sm: "@xl:max-w-sm", md: "@xl:max-w-md", lg: "@xl:max-w-2xl" };

export interface DrawerProps extends Omit<
  React.ComponentProps<"dialog">,
  "title" | "open" | "onClose"
> {
  open: boolean;
  onClose: () => void;
  title: React.ReactNode;
  description?: React.ReactNode;
  /** Stays in view under the scrolling content. The place for the actions. */
  footer?: React.ReactNode;
  /** How wide it is on a large screen. */
  size?: keyof typeof sizes;
  /** Turn off closing by clicking outside, for forms that would lose work. */
  closeOnOutsideClick?: boolean;
}

/**
 * A sheet from the right for the details of a row, so the list stays in place behind it.
 * On a narrow screen it comes from the bottom.
 */
export function Drawer({
  open,
  onClose,
  title,
  description,
  footer,
  size = "md",
  closeOnOutsideClick = true,
  className,
  children,
  ...props
}: DrawerProps) {
  const ref = React.useRef<HTMLDialogElement>(null);
  const id = React.useId();
  React.useEffect(() => {
    const d = ref.current;
    if (open && !d?.open) d?.showModal();
    if (!open && d?.open) d.close();
  }, [open]);
  return (
    // The dialog covers the window and is transparent. The sheet inside it is what people see.
    <dialog
      ref={ref}
      aria-labelledby={id}
      onClose={onClose}
      onClick={e => closeOnOutsideClick && e.target === e.currentTarget && onClose()}
      className="group/drawer @container fixed inset-0 m-0 h-dvh max-h-none w-full max-w-none overflow-hidden bg-transparent transition-[overlay,display] transition-discrete duration-250 backdrop:bg-black/35 backdrop:opacity-0 backdrop:transition-opacity backdrop:duration-250 open:backdrop:opacity-100 motion-reduce:transition-none starting:open:backdrop:opacity-0"
      {...props}
    >
      <div
        className={cn(
          "bg-card text-foreground shadow-float absolute inset-x-0 bottom-0 flex max-h-[88dvh] translate-y-full flex-col rounded-t-xl transition-[translate] duration-250 ease-out group-open/drawer:translate-y-0 motion-reduce:transition-none starting:group-open/drawer:translate-y-full",
          "@xl:inset-y-0 @xl:left-auto @xl:max-h-none @xl:w-full @xl:translate-x-full @xl:translate-y-0 @xl:rounded-none @xl:group-open/drawer:translate-x-0 starting:@xl:group-open/drawer:translate-x-full starting:@xl:group-open/drawer:translate-y-0",
          sizes[size],
          className,
        )}
      >
        <header className="flex items-start gap-3 border-b py-3 pr-3 pl-5">
          <div className="min-w-0 flex-1 py-0.5">
            <h2 id={id} className="text-[15px] leading-6 font-medium">
              {title}
            </h2>
            {description && <p className="text-muted-foreground text-[13px]">{description}</p>}
          </div>
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label="Close"
            className="text-muted-foreground"
            onClick={onClose}
          >
            <PikaIcon icon={MultipleCrossCancelIcon} />
          </Button>
        </header>
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-5 text-[13px]">
          {children}
        </div>
        {footer && (
          <footer className="flex flex-wrap items-center justify-end gap-2 border-t px-5 py-3">
            {footer}
          </footer>
        )}
      </div>
    </dialog>
  );
}
