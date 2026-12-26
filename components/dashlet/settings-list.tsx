"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { Avatar } from "@/components/dashlet/avatar";
import { Button, buttonStyles } from "@/components/dashlet/button";
import { Input } from "@/components/dashlet/input";
import { Select } from "@/components/dashlet/select";
import { Switch } from "@/components/dashlet/switch";

export interface Setting {
  id: string;
  label: string;
  /** One line on what it changes. */
  help?: string;
  /** Choices, for a select. Without them a true or false value is a switch and text is a field. */
  options?: string[];
  /** What a field accepts. The browser checks it before saving. */
  type?: "text" | "number" | "email";
  /** A unit inside the field, such as "%". */
  unit?: string;
}

export interface SettingsListProps extends Omit<React.ComponentProps<"form">, "onSubmit"> {
  groups: { label: string; items: Setting[] }[];
  /** What is saved now, by setting id. */
  value: Record<string, string | boolean>;
  /** Called with every value, changed or not. */
  onSave: (value: Record<string, string | boolean>) => void;
}

export interface SaveBarProps extends React.ComponentProps<"div"> {
  /** How many things differ from what is saved. At zero the bar folds away. */
  count: number;
  onDiscard: () => void;
  /** Leave it out inside a form, where the button submits. */
  onSave?: () => void;
}

/** A bar at the lower edge that appears as soon as something has changed. */
export function SaveBar({ count, onDiscard, onSave, className, ...props }: SaveBarProps) {
  return (
    <div
      inert={!count}
      className={cn(
        "sticky bottom-0 z-20 grid transition-[grid-template-rows,opacity] duration-200 motion-reduce:transition-none",
        count ? "grid-rows-[1fr]" : "grid-rows-[0fr] opacity-0",
      )}
      {...props}
    >
      <div className="min-h-0 overflow-hidden">
        <div
          className={cn(
            "flex min-h-12 items-center gap-1.5 border-t py-2 pr-2.5 pl-4 text-[13px]",
            className,
          )}
        >
          <span role="status" className="mr-auto truncate">
            {count > 0 && `${count} unsaved ${count === 1 ? "change" : "changes"}`}
          </span>
          <Button size="sm" variant="ghost" onClick={onDiscard}>
            Discard
          </Button>
          <Button size="sm" type={onSave ? "button" : "submit"} onClick={onSave}>
            Save
          </Button>
        </div>
      </div>
    </div>
  );
}

/** Settings in groups, one line each, with the control at the right. Nothing changes until it is saved. */
export function SettingsList({ groups, value, onSave, className, ...props }: SettingsListProps) {
  const id = React.useId();
  const [edits, setEdits] = React.useState<SettingsListProps["value"]>({});
  const now = { ...value, ...edits };
  const changed = Object.keys(edits).filter(k => edits[k] !== value[k]);
  const set = (key: string, v: string | boolean) => setEdits({ ...edits, [key]: v });
  return (
    <form
      onSubmit={e => {
        e.preventDefault();
        onSave(now);
      }}
      className={cn(
        "bg-tray ring-foreground/6 @container rounded-xl p-1.5 text-[13px] ring-1 ring-inset",
        className,
      )}
      {...props}
    >
      {groups.map((g, i) => (
        <fieldset key={g.label} className={cn("min-w-0", i > 0 && "mt-2.5")}>
          <legend className="px-3.5 pt-1.5 pb-2 font-medium">{g.label}</legend>
          <div className="bg-card shadow-raised divide-y rounded-lg px-3.5">
            {g.items.map(s => {
              const v = now[s.id];
              const field = {
                id: `${id}${s.id}`,
                "aria-describedby": s.help && `${id}${s.id}-help`,
              };
              return (
                <div
                  key={s.id}
                  className="flex min-h-15 flex-wrap items-center gap-x-6 gap-y-2.5 py-3"
                >
                  <div className={cn("min-w-0 flex-1", typeof v !== "boolean" && "basis-52")}>
                    <label htmlFor={field.id} className="font-medium">
                      {s.label}
                    </label>
                    {s.help && (
                      <p
                        id={`${field.id}-help`}
                        className="text-muted-foreground mt-0.5 text-xs text-pretty"
                      >
                        {s.help}
                      </p>
                    )}
                  </div>
                  {typeof v === "boolean" ? (
                    <Switch {...field} checked={v} onChange={e => set(s.id, e.target.checked)} />
                  ) : s.options ? (
                    <Select
                      {...field}
                      inline
                      label=""
                      options={s.options}
                      value={v}
                      onChange={e => set(s.id, e.target.value)}
                      className="w-full *:last:w-full @md:w-48"
                    />
                  ) : (
                    <Input
                      {...field}
                      required
                      type={s.type}
                      value={v}
                      after={s.unit}
                      onChange={e => set(s.id, e.target.value)}
                      className="w-full @md:w-48"
                    />
                  )}
                </div>
              );
            })}
          </div>
        </fieldset>
      ))}
      <SaveBar
        count={changed.length}
        onDiscard={() => setEdits({})}
        className="border-0 pr-1 pb-0.5 pl-3.5"
      />
    </form>
  );
}

export interface SettingsSectionProps extends Omit<React.ComponentProps<"section">, "title"> {
  title: string;
  /** One line on what the settings are for. */
  help?: React.ReactNode;
}

/** One part of a long settings page: its name and purpose at the left, the fields at the right. */
export function SettingsSection({
  title,
  help,
  className,
  children,
  ...props
}: SettingsSectionProps) {
  const id = React.useId();
  return (
    <section
      aria-labelledby={id}
      className={cn("@container border-t py-7 first:border-0 first:pt-0", className)}
      {...props}
    >
      <div className="grid gap-x-12 gap-y-4 @2xl:grid-cols-[13rem_minmax(0,1fr)]">
        <div>
          <h3 id={id} className="text-[13px] font-medium">
            {title}
          </h3>
          {help && <p className="text-muted-foreground mt-1 text-xs text-pretty">{help}</p>}
        </div>
        <div className="max-w-2xl min-w-0 text-[13px]">{children}</div>
      </div>
    </section>
  );
}

export interface SettingsRowProps extends Omit<React.ComponentProps<"li">, "children"> {
  icon?: React.ReactNode;
  label: React.ReactNode;
  /** The state right now, or what it does. */
  note?: React.ReactNode;
  /** Buttons or a switch at the right. */
  action?: React.ReactNode;
  /** What opens below the line, such as a form. */
  children?: React.ReactNode;
}

/** A line in a list of things to manage: a device, a card, a way to sign in. Put it in a `<ul>`. */
export function SettingsRow({
  icon,
  label,
  note,
  action,
  className,
  children,
  ...props
}: SettingsRowProps) {
  return (
    <li className={cn("px-4 py-3 text-[13px]", className)} {...props}>
      <div className="flex min-h-9 flex-wrap items-center gap-x-3 gap-y-2">
        {icon && (
          <span className="text-muted-foreground shrink-0 [&_svg]:size-4.5" aria-hidden>
            {icon}
          </span>
        )}
        <div className="min-w-0 flex-1 basis-40">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 font-medium">{label}</div>
          {note && <div className="text-muted-foreground mt-0.5 text-xs text-pretty">{note}</div>}
        </div>
        {action && <div className="flex shrink-0 items-center gap-1.5">{action}</div>}
      </div>
      {children}
    </li>
  );
}

export interface PictureFieldProps extends Omit<React.ComponentProps<"div">, "onChange"> {
  /** What the picture is: "Photo", "Logo". */
  label: string;
  /** Gives the initials that stand in while there is no picture. */
  name: string;
  src?: string;
  shape?: "square" | "circle";
  /** Largest file, in megabytes. */
  limit?: number;
  /** Called with the address and the file, or with nothing when the picture is removed. */
  onChange: (src?: string, file?: File) => void;
}

/** A photo or a logo with the ways to replace it and to take it away. */
export function PictureField({
  label,
  name,
  src,
  shape,
  limit = 2,
  onChange,
  className,
  ...props
}: PictureFieldProps) {
  const [error, setError] = React.useState("");
  return (
    <div className={cn("flex items-center gap-4", className)} {...props}>
      <Avatar name={name} src={src} shape={shape} size="xl" />
      <div>
        <div className="flex gap-1.5">
          <label
            className={buttonStyles({
              variant: "secondary",
              size: "sm",
              className:
                "has-focus-visible:outline-ring relative cursor-pointer has-focus-visible:outline-2 has-focus-visible:outline-offset-2",
            })}
          >
            {src ? "Replace" : "Upload"} {label.toLowerCase()}
            <input
              type="file"
              accept="image/png,image/jpeg,image/webp"
              className="sr-only"
              onChange={e => {
                const file = e.target.files?.[0];
                e.target.value = "";
                if (!file) return;
                const fits = file.type.startsWith("image/") && file.size <= limit * 1e6;
                setError(fits ? "" : `Choose a picture of up to ${limit} MB.`);
                if (fits) onChange(URL.createObjectURL(file), file);
              }}
            />
          </label>
          {src && (
            <Button size="sm" variant="ghost" onClick={() => onChange()}>
              Remove
            </Button>
          )}
        </div>
        <p
          role="status"
          className={cn("mt-1.5 text-xs", error ? "text-critical-text" : "text-muted-foreground")}
        >
          {error || `PNG, JPEG or WebP, up to ${limit} MB.`}
        </p>
      </div>
    </div>
  );
}
