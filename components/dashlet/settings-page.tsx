"use client";

import * as React from "react";
import { PikaIcon } from "@pikaicons/react";
import { LaptopIcon, MoonIcon, SunIcon } from "@pikaicons/core-free";
import { cn } from "@/lib/utils";
import { Input } from "@/components/dashlet/input";
import { RadioCards } from "@/components/dashlet/radio-cards";
import { Select } from "@/components/dashlet/select";
import { PictureField, SaveBar, SettingsSection } from "@/components/dashlet/settings-list";

export interface CompanySettings {
  name: string;
  website: string;
  /** Address of the logo. */
  logo?: string;
  street: string;
  city: string;
  postcode: string;
  country: string;
  appearance: "device" | "light" | "dark";
  language: string;
  timeZone: string;
  currency: string;
  weekStart: string;
}

export interface SettingsPageProps extends Omit<React.ComponentProps<"form">, "onSubmit"> {
  /** What is saved now. Anything you leave out is filled with sample values. */
  company?: Partial<CompanySettings>;
  /** What the lists offer. A saved value that is not in its list is added to it. */
  options?: Partial<
    Record<"country" | "language" | "timeZone" | "currency" | "weekStart", string[]>
  >;
  /** Called with every value, changed or not. */
  onSave?: (company: CompanySettings) => void;
}

const sample: CompanySettings = {
  name: "Linden Works",
  website: "https://linden.example",
  street: "18 Canal Wharf",
  city: "Leeds",
  postcode: "LS11 5PS",
  country: "United Kingdom",
  appearance: "device",
  language: "English (UK)",
  timeZone: "London (UTC+0)",
  currency: "US dollar ($)",
  weekStart: "Monday",
};
const choices = {
  country: ["France", "Germany", "India", "Japan", "South Africa", "Spain", "United Kingdom"],
  language: ["English (UK)", "English (US)", "Deutsch", "Español", "Français", "हिन्दी"],
  timeZone: ["London (UTC+0)", "Paris (UTC+1)", "Johannesburg (UTC+2)", "Mumbai (UTC+5:30)"],
  currency: ["US dollar ($)", "Euro (€)", "Pound (£)", "Rupee (₹)"],
  weekStart: ["Monday", "Saturday", "Sunday"],
};

/** The settings of a company: name, logo, address, appearance and what new people start with. Nothing changes until it is saved. */
export function SettingsPage({ company, options, onSave, className, ...props }: SettingsPageProps) {
  const [saved, setSaved] = React.useState({ ...sample, ...company });
  const [edits, setEdits] = React.useState<Partial<CompanySettings>>({});
  const now = { ...saved, ...edits };
  const count = (Object.keys(edits) as (keyof CompanySettings)[]).filter(
    k => edits[k] !== saved[k],
  ).length;
  const set = (part: Partial<CompanySettings>) => setEdits({ ...edits, ...part });

  const field = (key: "name" | "website" | "street" | "city" | "postcode", label: string) => ({
    label,
    required: true,
    value: now[key],
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => set({ [key]: e.target.value }),
  });
  const pick = (key: keyof typeof choices, label: string) => ({
    label,
    options: [...new Set([...(options?.[key] ?? choices[key]), saved[key]])],
    value: now[key],
    onChange: (e: React.ChangeEvent<HTMLSelectElement>) => set({ [key]: e.target.value }),
  });

  return (
    <form
      className={cn("min-w-0 text-[13px]", className)}
      onSubmit={e => {
        e.preventDefault();
        setSaved(now);
        setEdits({});
        onSave?.(now);
      }}
      {...props}
    >
      <SettingsSection title="Company" help="Shown to your team and to your customers.">
        <PictureField
          label="Logo"
          name={now.name || "?"}
          src={now.logo}
          onChange={logo => set({ logo })}
        />
        <div className="@container mt-5">
          <div className="grid gap-4 @md:grid-cols-2">
            <Input
              {...field("name", "Company name")}
              pattern=".*\S.*"
              autoComplete="organization"
            />
            <Input {...field("website", "Website")} type="url" autoComplete="url" />
          </div>
        </div>
      </SettingsSection>

      <SettingsSection title="Address" help="Printed on invoices and delivery notes.">
        <div className="@container">
          <div className="grid gap-4 @md:grid-cols-2">
            <Input
              {...field("street", "Street and number")}
              autoComplete="street-address"
              className="@md:col-span-2"
            />
            <Input {...field("city", "Town or city")} autoComplete="address-level2" />
            <Input {...field("postcode", "Postcode")} autoComplete="postal-code" />
            <Select {...pick("country", "Country")} />
          </div>
        </div>
      </SettingsSection>

      <SettingsSection
        title="Appearance"
        help="What people see until they choose for themselves in their own account."
      >
        <RadioCards
          label="Theme"
          columns={3}
          value={now.appearance}
          onChange={appearance => set({ appearance })}
          options={[
            {
              value: "device",
              label: "Same as device",
              icon: <PikaIcon icon={LaptopIcon} />,
            },
            { value: "light", label: "Light", icon: <PikaIcon icon={SunIcon} /> },
            { value: "dark", label: "Dark", icon: <PikaIcon icon={MoonIcon} /> },
          ]}
        />
      </SettingsSection>

      <SettingsSection title="Defaults" help="Where every new person and every new report starts.">
        <div className="@container">
          <div className="grid gap-4 @md:grid-cols-2">
            <Select {...pick("language", "Language")} />
            <Select {...pick("timeZone", "Time zone")} />
            <Select {...pick("currency", "Currency")} />
            <Select {...pick("weekStart", "Week starts on")} />
          </div>
        </div>
      </SettingsSection>

      <SaveBar count={count} onDiscard={() => setEdits({})} className="bg-card rounded-lg border" />
    </form>
  );
}
