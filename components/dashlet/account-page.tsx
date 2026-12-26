"use client";

import * as React from "react";
import { PikaIcon } from "@pikaicons/react";
import {
  KeyLeftIcon,
  LaptopIcon,
  LockCloseIcon,
  PhoneIcon,
  ShieldCheckIcon,
} from "@pikaicons/core-free";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/dashlet/badge";
import { Button } from "@/components/dashlet/button";
import { Input } from "@/components/dashlet/input";
import { Modal } from "@/components/dashlet/modal";
import { PasswordInput } from "@/components/dashlet/password-input";
import { Select } from "@/components/dashlet/select";
import {
  PictureField,
  SaveBar,
  SettingsRow,
  SettingsSection,
} from "@/components/dashlet/settings-list";

export interface Person {
  name: string;
  email: string;
  /** Address of the photo. */
  src?: string;
  language?: string;
  timeZone?: string;
}

export interface Device {
  id: string;
  name: string;
  kind: "computer" | "phone";
  /** Where it signed in from. */
  place: string;
  /** When it was last used, as text: "Yesterday". */
  seen: string;
  /** The one in use right now. It cannot be signed out from here. */
  current?: boolean;
}

export interface AccountPageProps extends Omit<React.ComponentProps<"div">, "children"> {
  person?: Person;
  languages?: string[];
  timeZones?: string[];
  /** When the password was last changed, as text. */
  passwordChanged?: string;
  /** Two-step sign-in is on. */
  twoStep?: boolean;
  /** The key people type into their authenticator app. */
  setupKey?: string;
  devices?: Device[];
  onSave?: (person: Person) => void;
  onPassword?: (current: string, next: string) => void;
  /** Called with the six digits when it is turned on, and with nothing when it is turned off. */
  onTwoStep?: (code?: string) => void;
  /** Called with the ids of the devices to sign out. */
  onSignOut?: (ids: string[]) => void;
  /** Called with true once the email was typed to confirm, and with false to keep the account. */
  onDelete?: (planned: boolean) => void;
}

const languageNames = ["English (UK)", "English (US)", "Deutsch", "Español", "Français", "हिन्दी"];
const zones = [
  "London (UTC+0)",
  "Paris (UTC+1)",
  "Johannesburg (UTC+2)",
  "Mumbai (UTC+5:30)",
  "Tokyo (UTC+9)",
  "New York (UTC-5)",
];
const signedIn: Device[] = [
  {
    id: "d1",
    name: "Work laptop",
    kind: "computer",
    place: "Leeds",
    seen: "In use now",
    current: true,
  },
  { id: "d2", name: "Phone app", kind: "phone", place: "Leeds", seen: "Today, 07:52" },
  {
    id: "d3",
    name: "Meeting room screen",
    kind: "computer",
    place: "Manchester",
    seen: "11 December",
  },
];

const list = "bg-card shadow-raised divide-y rounded-lg";

/** Everything about one person: profile, password, two-step sign-in, signed-in devices and closing the account. */
export function AccountPage({
  person = { name: "Maya Osei", email: "maya@linden.example" },
  languages = languageNames,
  timeZones = zones,
  passwordChanged = "14 August",
  twoStep = false,
  setupKey = "KZ4M 9QTX 2HWD 7RLB",
  devices = signedIn,
  onSave,
  onPassword,
  onTwoStep,
  onSignOut,
  onDelete,
  className,
  ...props
}: AccountPageProps) {
  const [saved, setSaved] = React.useState({
    language: languages[0],
    timeZone: timeZones[0],
    ...person,
  });
  const [edits, setEdits] = React.useState<Partial<Person>>({});
  const [changed, setChanged] = React.useState(passwordChanged);
  const [second, setSecond] = React.useState(twoStep);
  const [form, setForm] = React.useState<"password" | "second">();
  const [error, setError] = React.useState("");
  const [here, setHere] = React.useState(devices);
  const [asking, setAsking] = React.useState(false);
  const [typed, setTyped] = React.useState("");
  const [leaving, setLeaving] = React.useState(false);

  const now = { ...saved, ...edits };
  const count = (Object.keys(edits) as (keyof Person)[]).filter(k => edits[k] !== saved[k]).length;
  const set = (part: Partial<Person>) => setEdits({ ...edits, ...part });
  const toggle = (which: typeof form) => {
    setError("");
    setForm(form === which ? undefined : which);
  };
  const others = here.filter(d => !d.current).map(d => d.id);
  const signOut = (ids: string[]) => {
    setHere(here.filter(d => !ids.includes(d.id)));
    onSignOut?.(ids);
  };
  const remove = (planned: boolean) => {
    setLeaving(planned);
    setAsking(false);
    onDelete?.(planned);
  };

  return (
    <div className={cn("min-w-0 text-[13px]", className)} {...props}>
      <SettingsSection title="Profile" help="How the people you work with see you.">
        <form
          onSubmit={e => {
            e.preventDefault();
            setSaved(now);
            setEdits({});
            onSave?.(now);
          }}
        >
          <PictureField
            label="Photo"
            shape="circle"
            name={now.name}
            src={now.src}
            onChange={src => set({ src })}
          />
          <div className="@container mt-5">
            <div className="grid gap-4 @md:grid-cols-2">
              <Input
                label="Name"
                autoComplete="name"
                required
                pattern=".*\S.*"
                value={now.name}
                onChange={e => set({ name: e.target.value })}
              />
              <Input
                label="Email"
                type="email"
                autoComplete="email"
                required
                value={now.email}
                onChange={e => set({ email: e.target.value })}
              />
              <Select
                label="Language"
                options={languages}
                value={now.language}
                onChange={e => set({ language: e.target.value })}
              />
              <Select
                label="Time zone"
                options={timeZones}
                value={now.timeZone}
                onChange={e => set({ timeZone: e.target.value })}
              />
            </div>
          </div>
          <SaveBar
            count={count}
            onDiscard={() => setEdits({})}
            className="bg-card mt-4 rounded-lg border"
          />
        </form>
      </SettingsSection>

      <SettingsSection title="Sign-in" help="What it takes to get into your account.">
        <ul className={list}>
          <SettingsRow
            icon={<PikaIcon icon={KeyLeftIcon} />}
            label="Password"
            note={<span role="status">Last changed {changed}</span>}
            action={
              <Button
                size="sm"
                variant="secondary"
                aria-expanded={form === "password"}
                onClick={() => toggle("password")}
              >
                {form === "password" ? "Close" : "Change"}
              </Button>
            }
          >
            {form === "password" && (
              <form
                className="max-w-sm space-y-3 pt-3 pb-1"
                onSubmit={e => {
                  e.preventDefault();
                  const data = new FormData(e.currentTarget);
                  const [old, next] = [String(data.get("old")), String(data.get("next"))];
                  if (old === next) return setError("Choose one that differs from the old one.");
                  onPassword?.(old, next);
                  setChanged("just now");
                  toggle("password");
                }}
              >
                <PasswordInput
                  name="old"
                  label="Password you use now"
                  autoComplete="current-password"
                  autoFocus
                  required
                />
                <PasswordInput
                  name="next"
                  label="New password"
                  hint="At least 12 characters."
                  error={error || undefined}
                  autoComplete="new-password"
                  minLength={12}
                  required
                  meter
                />
                <Button type="submit">Change password</Button>
              </form>
            )}
          </SettingsRow>
          <SettingsRow
            icon={<PikaIcon icon={ShieldCheckIcon} />}
            label={
              <>
                Two-step sign-in
                <Badge tone={second ? "good" : "warn"}>{second ? "On" : "Off"}</Badge>
              </>
            }
            note={
              second
                ? "A new device needs a code from your authenticator app."
                : "Ask for a code from your phone on every new device."
            }
            action={
              <Button
                size="sm"
                variant="secondary"
                aria-expanded={second ? undefined : form === "second"}
                onClick={() => {
                  if (!second) return toggle("second");
                  setSecond(false);
                  onTwoStep?.();
                }}
              >
                {second ? "Turn off" : form === "second" ? "Close" : "Set up"}
              </Button>
            }
          >
            {form === "second" && (
              <form
                className="max-w-sm space-y-3 pt-3 pb-1"
                onSubmit={e => {
                  e.preventDefault();
                  onTwoStep?.(String(new FormData(e.currentTarget).get("code")));
                  setSecond(true);
                  toggle("second");
                }}
              >
                <div>
                  <p>1. Add this key to your authenticator app.</p>
                  <code className="bg-muted mt-1.5 inline-block rounded-md px-3 py-2 font-mono text-xs">
                    {setupKey}
                  </code>
                </div>
                <Input
                  name="code"
                  label="2. Type the six digits it shows"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  pattern="\d{6}"
                  maxLength={6}
                  title="Six digits"
                  autoFocus
                  required
                  className="[&_input]:font-figure [&_input]:tracking-widest"
                />
                <Button type="submit">Turn on</Button>
              </form>
            )}
          </SettingsRow>
        </ul>
      </SettingsSection>

      <SettingsSection
        title="Devices"
        help="Signed in to your account now. Sign out any you do not know."
      >
        <ul className={list}>
          {here.map(d => (
            <SettingsRow
              key={d.id}
              icon={<PikaIcon icon={d.kind === "phone" ? PhoneIcon : LaptopIcon} />}
              label={
                <>
                  {d.name}
                  {d.current && <Badge tone="accent">This device</Badge>}
                </>
              }
              note={`${d.place}. ${d.seen}`}
              action={
                !d.current && (
                  <Button
                    size="sm"
                    variant="secondary"
                    aria-label={`Sign out ${d.name}`}
                    onClick={() => signOut([d.id])}
                  >
                    Sign out
                  </Button>
                )
              }
            />
          ))}
        </ul>
        <p role="status" className="sr-only">
          {here.length} devices signed in
        </p>
        {others.length > 1 && (
          <Button size="sm" variant="ghost" className="mt-2" onClick={() => signOut(others)}>
            <PikaIcon icon={LockCloseIcon} /> Sign out all other devices
          </Button>
        )}
      </SettingsSection>

      <SettingsSection title="Danger zone" help="Your work stays with the company.">
        <ul className={list}>
          <SettingsRow
            label="Delete account"
            note={
              <span role="status">
                {leaving
                  ? "Your account will be deleted in 14 days. Until then you can change your mind."
                  : "Removes your profile, your settings and your access."}
              </span>
            }
            action={
              leaving ? (
                <Button size="sm" variant="secondary" onClick={() => remove(false)}>
                  Keep my account
                </Button>
              ) : (
                <Button
                  size="sm"
                  variant="secondary"
                  className="text-critical-text"
                  onClick={() => {
                    setTyped("");
                    setAsking(true);
                  }}
                >
                  Delete account
                </Button>
              )
            }
          />
        </ul>
        <Modal
          size="sm"
          open={asking}
          onClose={() => setAsking(false)}
          title="Delete your account?"
          footer={
            <>
              <Button variant="ghost" onClick={() => setAsking(false)}>
                Keep it
              </Button>
              <Button
                variant="danger"
                disabled={typed.trim() !== saved.email}
                onClick={() => remove(true)}
              >
                Delete account
              </Button>
            </>
          }
        >
          <p className="mb-4 text-pretty">
            It is closed for 14 days and then gone for good. Files and records you made stay with
            the company.
          </p>
          <Input
            label={`Type ${saved.email} to confirm`}
            autoComplete="off"
            value={typed}
            onChange={e => setTyped(e.target.value)}
          />
        </Modal>
      </SettingsSection>
    </div>
  );
}
