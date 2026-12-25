"use client";

import * as React from "react";
import { PikaIcon } from "@pikaicons/react";
import { CopyCopiedIcon, CopyIcon, EyeOffIcon, EyeOnIcon, PlusIcon } from "@pikaicons/core-free";
import { Badge } from "@/components/dashlet/badge";
import { Button, type ButtonProps } from "@/components/dashlet/button";
import { Checkbox } from "@/components/dashlet/checkbox";
import { Input } from "@/components/dashlet/input";
import { Panel, type PanelProps } from "@/components/dashlet/panel";

export interface ApiKey {
  id: string;
  name: string;
  /** The readable start, such as "hf_live_". */
  start: string;
  /** The last four characters. */
  end: string;
  /** The whole key, for keys that may be shown again. Leave it out for a key that is shown once. */
  value?: string;
  /** What it may do. */
  scopes: string[];
  created: string;
  /** Last use, as text: "2 min ago", "Never used". */
  used: string;
}

export interface KeyListProps extends Omit<PanelProps, "title" | "children" | "action"> {
  label?: string;
  keys: ApiKey[];
  /** Everything a new key can be allowed to do. */
  scopes: string[];
  /** Makes the key and gives back its value. The list shows it once and then forgets it. */
  onCreate: (name: string, scopes: string[]) => string | Promise<string>;
  onRevoke: (id: string) => void;
}

function CopyKey({ value, children, ...props }: { value: string } & ButtonProps) {
  const [done, setDone] = React.useState(false);
  return (
    <Button
      onClick={async () => {
        await navigator.clipboard.writeText(value);
        setDone(true);
        setTimeout(() => setDone(false), 1600);
      }}
      {...props}
    >
      <PikaIcon icon={done ? CopyCopiedIcon : CopyIcon} />
      {children && (done ? "Copied" : children)}
      <span role="status" className="sr-only">
        {done && "Copied"}
      </span>
    </Button>
  );
}

function Row({ item, onRevoke }: { item: ApiKey; onRevoke: () => void }) {
  const [open, setOpen] = React.useState(false);
  const [asking, setAsking] = React.useState(false);
  return (
    <li className="border-b px-4 py-3.5 last:border-0">
      <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5">
        <h4 className="font-medium">{item.name}</h4>
        <ul className="flex flex-wrap gap-1">
          {item.scopes.map(s => (
            <li key={s}>
              <Badge>{s}</Badge>
            </li>
          ))}
        </ul>
      </div>
      <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1.5">
        <span className="flex min-w-0 items-center gap-0.5">
          <code className="mr-1.5 min-w-0 truncate font-mono text-xs">
            {open ? item.value : `${item.start}••••••••••••${item.end}`}
          </code>
          {item.value && (
            <>
              <Button
                size="icon-sm"
                variant="ghost"
                aria-pressed={open}
                aria-label={`Show ${item.name}`}
                onClick={() => setOpen(!open)}
                className="text-muted-foreground"
              >
                <PikaIcon icon={open ? EyeOffIcon : EyeOnIcon} />
              </Button>
              <CopyKey
                value={item.value}
                size="icon-sm"
                variant="ghost"
                aria-label={`Copy ${item.name}`}
                className="text-muted-foreground"
              />
            </>
          )}
        </span>
        <span className="text-muted-foreground text-xs @lg:ml-auto">
          Created {item.created}, {item.used}
        </span>
        <Button
          size="sm"
          variant="ghost"
          disabled={asking}
          aria-label={`Revoke ${item.name}`}
          onClick={() => setAsking(true)}
          className="text-critical-text -mr-1.5 @max-lg:ml-auto"
        >
          Revoke
        </Button>
      </div>
      {asking && (
        <div
          role="group"
          aria-label={`Revoke ${item.name}`}
          onKeyDown={e => e.key === "Escape" && setAsking(false)}
          className="bg-tray mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-2 rounded-md py-1.5 pr-1.5 pl-3"
        >
          <p className="min-w-0 flex-1 basis-52 py-1 text-pretty">
            Whatever uses this key stops working at once.
          </p>
          <div className="ml-auto flex gap-1.5">
            <Button autoFocus size="sm" variant="ghost" onClick={() => setAsking(false)}>
              Keep it
            </Button>
            <Button size="sm" variant="danger" onClick={onRevoke}>
              Revoke key
            </Button>
          </div>
        </div>
      )}
    </li>
  );
}

/** Keys for an API: what each one may do and when it was last used. A new key is shown once. */
export function KeyList({
  label = "API keys",
  keys,
  scopes,
  onCreate,
  onRevoke,
  ...props
}: KeyListProps) {
  const [step, setStep] = React.useState<"list" | "form" | "busy">("list");
  const [fresh, setFresh] = React.useState("");
  const create = async (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    setStep("busy");
    setFresh(await onCreate(String(form.get("name")), form.getAll("scope").map(String)));
    setStep("list");
  };
  return (
    <Panel
      flush
      title={label}
      action={
        <Button
          size="sm"
          variant="secondary"
          disabled={step !== "list" || !!fresh}
          onClick={() => setStep("form")}
        >
          <PikaIcon icon={PlusIcon} /> New key
        </Button>
      }
      {...props}
    >
      <div className="@container mt-2 border-t text-[13px]">
        {step !== "list" && (
          <form onSubmit={create} className="bg-tray space-y-3.5 border-b p-4">
            <Input
              autoFocus
              required
              pattern=".*\S.*"
              name="name"
              label="Name"
              placeholder="Label printer"
              hint="Say where the key will be used."
            />
            <fieldset>
              <legend className="mb-2 font-medium">What it may do</legend>
              <div className="flex flex-wrap gap-x-5 gap-y-2">
                {scopes.map((s, i) => (
                  <Checkbox key={s} name="scope" value={s} label={s} defaultChecked={!i} />
                ))}
              </div>
            </fieldset>
            <div className="flex gap-1.5">
              <Button type="submit" size="sm" loading={step === "busy"}>
                Create key
              </Button>
              <Button size="sm" variant="ghost" onClick={() => setStep("list")}>
                Cancel
              </Button>
            </div>
          </form>
        )}
        {fresh && (
          <div className="bg-soft border-b p-4">
            <p className="font-medium">Copy your new key now</p>
            <p className="text-muted-foreground mt-0.5 text-xs">
              This is the only time it is shown. If you lose it, make another one.
            </p>
            <div className="mt-3 flex flex-wrap gap-1.5">
              <code className="bg-card shadow-raised flex min-h-9 min-w-0 flex-1 basis-60 items-center rounded-md px-3 py-1.5 font-mono text-xs break-all">
                {fresh}
              </code>
              <CopyKey value={fresh} autoFocus>
                Copy key
              </CopyKey>
              <Button variant="ghost" onClick={() => setFresh("")}>
                Done
              </Button>
            </div>
          </div>
        )}
        {keys.length ? (
          <ul>
            {keys.map(k => (
              <Row key={k.id} item={k} onRevoke={() => onRevoke(k.id)} />
            ))}
          </ul>
        ) : (
          <p className="text-muted-foreground px-4 py-10 text-center">There are no keys yet.</p>
        )}
      </div>
    </Panel>
  );
}
