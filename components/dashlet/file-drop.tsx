"use client";

import * as React from "react";
import { PikaIcon } from "@pikaicons/react";
import { File02Icon, MultipleCrossCancelIcon, UploadUpIcon } from "@pikaicons/core-free";
import { cn } from "@/lib/utils";
import { Button } from "@/components/dashlet/button";
import { Lamp } from "@/components/dashlet/lamp";
import { Progress } from "@/components/dashlet/progress";

export interface DroppedFile {
  id: string;
  name: string;
  /** In bytes. */
  size: number;
  /** From 0 to 1 while it is on its way. Leave it out when the file has arrived. */
  progress?: number;
  /** Why it failed. Adds a button to try again. */
  error?: string;
}

export interface FileDropProps extends Omit<React.ComponentProps<"div">, "children"> {
  /** Shown above the field. */
  label: string;
  /** What is welcome, for example "PDF or CSV, up to 10 MB each". */
  hint?: React.ReactNode;
  /** The list under the field. You keep it, together with the progress of every upload. */
  files: DroppedFile[];
  /** Called with new files that passed `accept` and `maxSize`. Start the upload here. */
  onAdd: (files: File[]) => void;
  onRemove: (id: string) => void;
  onRetry?: (id: string) => void;
  /** Endings and types as in HTML, for example ".pdf,.csv,image/*". */
  accept?: string;
  /** The largest file, in bytes. */
  maxSize?: number;
}

const bytes = (n: number) =>
  n < 1e6 ? `${Math.ceil(n / 1e3)} KB` : `${(n / 1e6).toFixed(1).replace(".0", "")} MB`;

/** The browser checks `accept` in its own window only, so files that are dropped are checked here. */
const fits = (file: File, accept: string) =>
  accept
    .toLowerCase()
    .split(",")
    .map(rule => rule.trim())
    .some(rule =>
      rule.startsWith(".")
        ? file.name.toLowerCase().endsWith(rule)
        : file.type.startsWith(rule.replace("*", "")),
    );

/** A place to drop files or browse for them, with the progress, the error and the size of each. */
export function FileDrop({
  label,
  hint,
  files,
  onAdd,
  onRemove,
  onRetry,
  accept = "",
  maxSize = Infinity,
  className,
  ...props
}: FileDropProps) {
  const id = React.useId();
  const [over, setOver] = React.useState(false);
  const [refused, setRefused] = React.useState("");

  const add = (list: File[]) => {
    const wrong = list.filter(f => !fits(f, accept));
    const large = list.filter(f => !wrong.includes(f) && f.size > maxSize);
    setRefused(
      [
        wrong.length && `${wrong.map(f => f.name).join(", ")}: this type is not accepted.`,
        large.length && `${large.map(f => f.name).join(", ")}: larger than ${bytes(maxSize)}.`,
      ]
        .filter(Boolean)
        .join(" "),
    );
    const good = list.filter(f => !wrong.includes(f) && !large.includes(f));
    if (good.length) onAdd(good);
  };

  return (
    <div className={cn("min-w-0 text-[13px]", className)} {...props}>
      <label htmlFor={id} className="mb-1.5 block font-medium">
        {label}
      </label>
      {/* The input covers the field, so the browser takes care of clicks, keys and drops. */}
      <div
        className={cn(
          "has-focus-visible:outline-ring border-input bg-card hover:bg-muted/60 relative flex flex-col items-center gap-1 rounded-lg border border-dashed px-4 py-6 text-center transition-colors has-focus-visible:outline-2 has-focus-visible:outline-offset-2",
          over && "border-primary bg-soft",
        )}
      >
        <PikaIcon
          icon={UploadUpIcon}
          size={18}
          className={cn("mb-1", over ? "text-primary-text" : "text-muted-foreground")}
          aria-hidden
        />
        <p>
          Drop files here or <span className="text-primary-text font-medium">browse</span>
        </p>
        {hint && (
          <p id={`${id}-hint`} className="text-muted-foreground text-xs">
            {hint}
          </p>
        )}
        <input
          id={id}
          type="file"
          multiple
          accept={accept || undefined}
          aria-describedby={hint ? `${id}-hint` : undefined}
          onDragEnter={() => setOver(true)}
          onDragLeave={() => setOver(false)}
          onDrop={() => setOver(false)}
          onChange={e => {
            add([...(e.target.files ?? [])]);
            // Empty it, so the same file can be chosen again.
            e.target.value = "";
          }}
          className="absolute inset-0 cursor-pointer opacity-0"
        />
      </div>
      <p role="alert" className="text-critical-text text-xs not-empty:mt-1.5">
        {refused}
      </p>
      {files.length > 0 && (
        <ul className="mt-3 grid gap-px">
          {files.map(f => (
            <li
              key={f.id}
              className="flex items-center gap-3 border-b py-2 last:border-0 last:pb-0"
            >
              <span className="bg-muted text-muted-foreground grid size-8 shrink-0 place-items-center rounded-md">
                <PikaIcon icon={File02Icon} size={16} aria-hidden />
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate font-medium">{f.name}</p>
                <div className="text-muted-foreground mt-0.5 flex h-4 items-center gap-2 text-xs">
                  <span className="font-figure shrink-0">{bytes(f.size)}</span>
                  {f.error ? (
                    <Lamp status="critical" className="text-critical-text min-w-0 gap-1 text-xs">
                      <span className="truncate">{f.error}</span>
                    </Lamp>
                  ) : f.progress === undefined ? (
                    <Lamp status="good" className="gap-1 text-xs">
                      Uploaded
                    </Lamp>
                  ) : (
                    <>
                      <Progress
                        aria-label={`Uploading ${f.name}`}
                        value={f.progress}
                        max={1}
                        className="flex-1"
                      />
                      <span className="font-figure w-8 text-right" aria-hidden>
                        {Math.floor(f.progress * 100)}%
                      </span>
                    </>
                  )}
                </div>
              </div>
              <div className="flex shrink-0 items-center gap-1">
                {f.error && onRetry && (
                  <Button variant="secondary" size="sm" onClick={() => onRetry(f.id)}>
                    Try again
                  </Button>
                )}
                <Button
                  variant="ghost"
                  size="icon-sm"
                  className="text-muted-foreground"
                  aria-label={`${f.progress === undefined ? "Remove" : "Cancel"} ${f.name}`}
                  onClick={() => onRemove(f.id)}
                >
                  <PikaIcon icon={MultipleCrossCancelIcon} />
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
