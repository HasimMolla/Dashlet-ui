import { Avatar, AvatarGroup } from "@/components/dashlet/avatar";

export default function Demo() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-8">
      <div className="flex items-end gap-3">
        <Avatar name="Asha Rao" size="sm" />
        <Avatar name="Omar Haddad" status="good" />
        <Avatar name="Lucia Vega" size="lg" shape="circle" status="warn" />
        <Avatar name="Bo Chen" size="xl" />
      </div>
      <AvatarGroup
        names={["Ken Ito", "Maya Osei", "Theo Lind", "Nora Quinn", "Eli Stone", "Raj Patel"]}
        limit={4}
        size="md"
      />
    </div>
  );
}
