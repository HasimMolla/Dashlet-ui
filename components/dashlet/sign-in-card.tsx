"use client";

import * as React from "react";
import { PikaIcon } from "@pikaicons/react";
import { ArrowLeftIcon } from "@pikaicons/core-free";
import { cn } from "@/lib/utils";
import { Button } from "@/components/dashlet/button";
import { Input } from "@/components/dashlet/input";
import { Panel, type PanelProps } from "@/components/dashlet/panel";
import { PasswordInput } from "@/components/dashlet/password-input";

export interface SignInCardProps extends Omit<PanelProps, "title" | "children"> {
  title: string;
  /** A line under the title. */
  about?: string;
  /** Other ways in, such as a passkey or single sign-on. */
  providers?: { label: string; icon: React.ReactNode; onClick: () => void }[];
  /** Checks the email and password. Give back what is wrong, by field, or nothing to ask for the code. */
  onSignIn: (
    email: string,
    password: string,
  ) => Promise<{ email?: string; password?: string } | void>;
  /** Checks the six digits. Give back what is wrong, or nothing when the reader is in. */
  onCode: (code: string) => Promise<string | void>;
  /** Sends another code. */
  onResend: () => void;
  /** Sends a link to set a new password. */
  onForgot: (email: string) => void;
}

const LENGTH = 6;
const digits = (text: string) => text.replace(/\D/g, "").slice(0, LENGTH);

/** Six boxes drawn over one real field, so pasting, codes from a message and screen readers all work. */
function CodeInput({
  value,
  onChange,
  ...props
}: Omit<React.ComponentProps<"input">, "value" | "onChange"> & {
  value: string;
  onChange: (value: string) => void;
}) {
  const end = (e: React.SyntheticEvent<HTMLInputElement>) =>
    e.currentTarget.setSelectionRange(LENGTH, LENGTH);
  return (
    <div className="relative">
      <input
        inputMode="numeric"
        autoComplete="one-time-code"
        value={value}
        onChange={e => onChange(digits(e.target.value))}
        onPaste={e => {
          e.preventDefault();
          onChange(digits(e.clipboardData.getData("text")));
        }}
        onSelect={end}
        className="peer absolute inset-0 z-10 size-full cursor-text opacity-0"
        {...props}
      />
      <div
        aria-hidden
        className="peer-aria-invalid:*:border-critical *:data-next:outline-ring grid grid-cols-6 gap-2 *:data-next:outline-offset-[-1px] peer-focus:*:data-next:outline-2"
      >
        {Array.from({ length: LENGTH }, (_, i) => (
          <span
            key={i}
            data-next={i === Math.min(value.length, LENGTH - 1) || undefined}
            className="border-input bg-card font-display grid h-12 place-items-center rounded-md border text-xl font-medium tabular-nums"
          >
            {value[i]}
          </span>
        ))}
      </div>
    </div>
  );
}

/** The way into an app: another service, or email and password followed by a one-time code. */
export function SignInCard({
  title,
  about,
  providers = [],
  onSignIn,
  onCode,
  onResend,
  onForgot,
  bodyClassName,
  ...props
}: SignInCardProps) {
  const id = React.useId();
  const [step, setStep] = React.useState<"password" | "code">("password");
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [code, setCode] = React.useState("");
  const [wrong, setWrong] = React.useState<{ email?: string; password?: string; code?: string }>(
    {},
  );
  const [note, setNote] = React.useState("");
  const [busy, setBusy] = React.useState(false);

  const signIn = async (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const field = (name: string) => form.elements.namedItem(name) as HTMLInputElement;
    const fail = (bad: { email?: string; password?: string }) => {
      setWrong(bad);
      field(bad.email ? "email" : "password").focus();
    };
    setNote("");
    // The browser knows what an email address looks like.
    if (!field("email").validity.valid) return fail({ email: "Enter your full email address." });
    if (!password) return fail({ password: "Enter your password." });
    setBusy(true);
    const bad = await onSignIn(email, password);
    setBusy(false);
    if (bad?.email || bad?.password) return fail(bad);
    setWrong({});
    setStep("code");
  };

  const check = async (next: string) => {
    setCode(next);
    setWrong({});
    if (next.length < LENGTH) return;
    setBusy(true);
    const bad = await onCode(next);
    setBusy(false);
    if (!bad) return;
    setWrong({ code: bad });
    setCode("");
  };

  const link = "text-primary-text rounded-xs text-xs font-medium hover:underline";
  return (
    <Panel bodyClassName={cn("p-6 text-[13px]", bodyClassName)} {...props}>
      {step === "password" ? (
        <>
          <h3 className="font-display text-[22px] leading-tight font-medium tracking-tight">
            {title}
          </h3>
          {about && <p className="text-muted-foreground mt-1">{about}</p>}
          {providers.length > 0 && (
            <>
              <div className="mt-5 space-y-2">
                {providers.map(p => (
                  <Button key={p.label} variant="secondary" onClick={p.onClick} className="w-full">
                    {p.icon} {p.label}
                  </Button>
                ))}
              </div>
              <div className="text-muted-foreground before:bg-border after:bg-border my-4 flex items-center gap-3 text-xs before:h-px before:flex-1 after:h-px after:flex-1">
                or
              </div>
            </>
          )}
          <form noValidate onSubmit={signIn} className="space-y-4">
            <Input
              required
              name="email"
              type="email"
              label="Email"
              autoComplete="username"
              placeholder="name@company.example"
              value={email}
              error={wrong.email}
              onChange={e => {
                setEmail(e.target.value);
                setWrong({ ...wrong, email: undefined });
              }}
            />
            <PasswordInput
              name="password"
              label="Password"
              autoComplete="current-password"
              value={password}
              error={wrong.password}
              onChange={e => {
                setPassword(e.target.value);
                setWrong({ ...wrong, password: undefined });
              }}
            />
            <Button type="submit" loading={busy} className="w-full">
              Sign in
            </Button>
          </form>
          <button
            type="button"
            className={cn(link, "mt-4 block")}
            onClick={() => {
              if (!email)
                return setWrong({ email: "Enter your email, then ask for a new password." });
              setWrong({});
              setNote(`If ${email} has an account, a link is on its way.`);
              onForgot(email);
            }}
          >
            Forgot your password?
          </button>
        </>
      ) : (
        <>
          <button
            type="button"
            onClick={() => {
              setStep("password");
              setWrong({});
              setNote("");
              setCode("");
            }}
            className="text-muted-foreground hover:text-foreground mb-4 flex items-center gap-1.5 text-xs"
          >
            <PikaIcon icon={ArrowLeftIcon} size={14} /> Use another account
          </button>
          <h3 className="font-display text-[22px] leading-tight font-medium tracking-tight">
            Enter the code
          </h3>
          <p className="text-muted-foreground mt-1 mb-5 text-pretty">
            We sent six digits to <span className="text-foreground font-medium">{email}</span>.
          </p>
          <CodeInput
            autoFocus
            value={code}
            onChange={check}
            readOnly={busy}
            aria-label="Six-digit code"
            aria-invalid={wrong.code ? true : undefined}
            aria-describedby={`${id}code`}
          />
          <p id={`${id}code`} role="alert" className="text-critical-text mt-1.5 text-xs">
            {wrong.code}
          </p>
          <Button
            loading={busy}
            disabled={code.length < LENGTH}
            onClick={() => check(code)}
            className="mt-4 w-full"
          >
            Check the code
          </Button>
          <button
            type="button"
            className={cn(link, "mt-4 block")}
            onClick={() => {
              setNote("A new code is on its way. It can take a minute.");
              onResend();
            }}
          >
            Send a new code
          </button>
        </>
      )}
      <p role="status" className="text-muted-foreground text-xs text-pretty not-empty:mt-2">
        {note}
      </p>
    </Panel>
  );
}
