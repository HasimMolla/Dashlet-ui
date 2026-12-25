import { PasswordInput } from "@/components/dashlet/password-input";

export default function Demo() {
  return (
    <div className="w-full max-w-sm space-y-5">
      <PasswordInput label="Password" autoComplete="current-password" />
      <PasswordInput
        label="New password"
        meter
        hint="Four random words work well"
        autoComplete="new-password"
      />
    </div>
  );
}
