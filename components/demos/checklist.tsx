import { Checklist } from "@/components/dashlet/checklist";

export default function Demo() {
  return (
    <Checklist
      className="w-full max-w-sm"
      label="Before the month closes"
      tasks={[
        { id: "bank", label: "Match the bank payments", hint: "Maya Osei", done: true },
        { id: "payroll", label: "Book the payroll", hint: "Maya Osei", done: true },
        { id: "bills", label: "Approve 6 open bills", hint: "Omar Haddad" },
        { id: "lock", label: "Lock December", hint: "31 Dec" },
      ]}
    />
  );
}
