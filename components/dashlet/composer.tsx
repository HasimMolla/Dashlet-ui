"use client";

import * as React from "react";
import { PikaIcon } from "@pikaicons/react";
import {
  ArrowUpIcon,
  CalendarIcon,
  DatabaseIcon,
  File02Icon,
  MultipleCrossCancelIcon,
  PlusIcon,
} from "@pikaicons/core-free";
import { cn } from "@/lib/utils";
import { Button } from "@/components/dashlet/button";
import { Menu, type MenuProps } from "@/components/dashlet/menu";

export interface ContextItem {
  id: string;
  /** Sets the icon. */
  kind: "table" | "file" | "range";
  label: string;
  /** Quiet text after the label, such as the number of rows. */
  note?: string;
}

export interface ComposerProps extends Omit<React.ComponentProps<"form">, "onSubmit" | "children"> {
  /** Names the field for screen readers. */
  label?: string;
  placeholder?: string;
  /** What the question is about: tables, files and dates, shown as chips. */
  context?: ContextItem[];
  /** Called with the id of a chip that was removed. */
  onRemove?: (id: string) => void;
  /** Entries of the menu that adds context. Leave out to hide the menu. */
  attach?: MenuProps["items"];
  /** A control to choose the model, such as a ModelPicker. */
  model?: React.ReactNode;
  /** Questions to start from, shown above the field while it is empty. */
  suggestions?: string[];
  /** An answer is on its way. Send turns into Stop. */
  busy?: boolean;
  /** Receives the text. The field empties itself. */
  onSend: (text: string) => void;
  onStop?: () => void;
}

const icons = { table: DatabaseIcon, file: File02Icon, range: CalendarIcon };

/** The field where people ask an agent something: it grows with the text and shows what the question is about. */
export function Composer({
  label = "Your question",
  placeholder = "Ask a question",
  context = [],
  onRemove,
  attach,
  model,
  suggestions = [],
  busy = false,
  onSend,
  onStop,
  className,
  ...props
}: ComposerProps) {
  const [text, setText] = React.useState("");
  const field = React.useRef<HTMLTextAreaElement>(null);
  const empty = !text.trim();

  return (
    <form
      className={cn("@container min-w-0 text-[13px]", className)}
      onSubmit={e => {
        e.preventDefault();
        if (empty || busy) return;
        onSend(text.trim());
        setText("");
      }}
      {...props}
    >
      {suggestions.length > 0 && (
        <div
          inert={!empty || busy}
          className={cn(
            "mb-2.5 flex flex-wrap gap-1.5 transition-opacity duration-150",
            (!empty || busy) && "opacity-0",
          )}
        >
          {suggestions.map(s => (
            <Button
              key={s}
              size="sm"
              variant="secondary"
              onClick={() => {
                setText(s);
                field.current?.focus();
              }}
            >
              {s}
            </Button>
          ))}
        </div>
      )}
      <div className="bg-card has-[textarea:focus-visible]:outline-ring shadow-raised rounded-xl p-2 has-[textarea:focus-visible]:outline-2">
        {context.length > 0 && (
          <ul aria-label="Attached" className="flex flex-wrap gap-1.5 pb-1">
            {context.map(c => (
              <li
                key={c.id}
                className="bg-muted flex h-7 min-w-0 items-center gap-1.5 rounded-sm pr-1 pl-2 text-xs"
              >
                <PikaIcon
                  icon={icons[c.kind]}
                  size={14}
                  className="text-muted-foreground shrink-0"
                  aria-hidden
                />
                <span className="truncate font-medium">{c.label}</span>
                {c.note && (
                  <span className="text-muted-foreground font-figure whitespace-nowrap">
                    {c.note}
                  </span>
                )}
                {onRemove && (
                  <button
                    type="button"
                    aria-label={`Remove ${c.label}`}
                    onClick={() => onRemove(c.id)}
                    className="text-muted-foreground hover:bg-foreground/8 hover:text-foreground grid size-5 shrink-0 place-items-center rounded-xs transition-colors"
                  >
                    <PikaIcon icon={MultipleCrossCancelIcon} size={12} aria-hidden />
                  </button>
                )}
              </li>
            ))}
          </ul>
        )}
        <textarea
          ref={field}
          aria-label={label}
          placeholder={placeholder}
          rows={2}
          value={text}
          onChange={e => setText(e.target.value)}
          onKeyDown={e => {
            if (e.key !== "Enter" || e.shiftKey || e.nativeEvent.isComposing) return;
            e.preventDefault();
            e.currentTarget.form?.requestSubmit();
          }}
          className="placeholder:text-muted-foreground block field-sizing-content max-h-52 min-h-14 w-full resize-none bg-transparent px-1.5 py-1.5 text-sm leading-relaxed outline-none"
        />
        <div className="flex items-center gap-1 pt-1">
          {attach && (
            <Menu
              button={<PikaIcon icon={PlusIcon} />}
              aria-label="Add context"
              variant="ghost"
              size="icon-sm"
              items={attach}
            />
          )}
          {model}
          <div className="ml-auto flex items-center gap-2.5">
            <span className="text-muted-foreground text-[11px] @max-md:sr-only">
              {!empty && !busy && "Shift + Enter for a new line"}
            </span>
            {busy ? (
              <Button size="sm" variant="secondary" onClick={onStop}>
                Stop
              </Button>
            ) : (
              <Button size="sm" type="submit" disabled={empty}>
                Send <PikaIcon icon={ArrowUpIcon} aria-hidden />
              </Button>
            )}
          </div>
        </div>
      </div>
    </form>
  );
}
