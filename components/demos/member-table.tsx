"use client";

import * as React from "react";
import { MemberTable, type Member } from "@/components/dashlet/member-table";

const people: Member[] = [
  {
    id: "1",
    name: "Asha Rao",
    email: "asha@harbor.example",
    role: "Owner",
    status: "active",
    seen: "Now",
  },
  {
    id: "2",
    name: "Theo Lind",
    email: "theo@harbor.example",
    role: "Admin",
    status: "active",
    seen: "12 min ago",
  },
  {
    id: "3",
    name: "Lucia Vega",
    email: "lucia@harbor.example",
    role: "Buyer",
    status: "active",
    seen: "1 h ago",
  },
  {
    id: "4",
    name: "Ken Ito",
    email: "ken@harbor.example",
    role: "Warehouse",
    status: "active",
    seen: "Yesterday",
  },
  {
    id: "5",
    email: "hana.sato@harbor.example",
    role: "Buyer",
    status: "invited",
    seen: "Sent 22 Dec",
  },
  {
    id: "6",
    name: "Omar Haddad",
    email: "omar@harbor.example",
    role: "Viewer",
    status: "suspended",
    seen: "3 Nov",
  },
  {
    id: "7",
    name: "Ines Duarte",
    email: "ines@harbor.example",
    role: "Warehouse",
    status: "active",
    seen: "23 Dec",
  },
];

export default function Demo() {
  const [members, setMembers] = React.useState(people);
  const [before, setBefore] = React.useState<Member[]>();
  const change = (ids: string[], part: Partial<Member>) =>
    setMembers(members.map(m => (ids.includes(m.id) ? { ...m, ...part } : m)));
  return (
    <MemberTable
      className="w-full max-w-3xl"
      members={members}
      roles={["Admin", "Buyer", "Warehouse", "Viewer"]}
      onRole={(ids, role) => change(ids, { role })}
      onStatus={(ids, status) => change(ids, { status })}
      onRemove={ids => {
        setBefore(members);
        setMembers(members.filter(m => !ids.includes(m.id)));
      }}
      onInvite={(emails, role) =>
        setMembers([
          ...members.map(m => (emails.includes(m.email) ? { ...m, seen: "Sent just now" } : m)),
          ...emails
            .filter(email => !members.some(m => m.email === email))
            .map(email => ({
              id: email,
              email,
              role,
              status: "invited" as const,
              seen: "Sent just now",
            })),
        ])
      }
      footer={
        <>
          {members.length} of 15 seats used
          {before && (
            <button
              type="button"
              className="text-primary-text ml-auto font-medium hover:underline"
              onClick={() => {
                setMembers(before);
                setBefore(undefined);
              }}
            >
              Undo the removal
            </button>
          )}
        </>
      }
    />
  );
}
