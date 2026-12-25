"use client";

import * as React from "react";
import { KeyList, type ApiKey } from "@/components/dashlet/key-list";

const first: ApiKey[] = [
  {
    id: "1",
    name: "Shop website",
    start: "hf_public_",
    end: "9c4e",
    value: "hf_public_7tq2mvx08rke9c4e",
    scopes: ["Read prices"],
    created: "3 March",
    used: "used 2 min ago",
  },
  {
    id: "2",
    name: "Label printer",
    start: "hf_public_",
    end: "k21w",
    value: "hf_public_w5n8yb3hd6zak21w",
    scopes: ["Read prices", "Read orders"],
    created: "19 June",
    used: "used yesterday",
  },
  {
    id: "3",
    name: "Warehouse scanners",
    start: "hf_secret_",
    end: "4f2a",
    scopes: ["Read orders", "Change stock"],
    created: "8 October",
    used: "used 6 min ago",
  },
];

export default function Demo() {
  const [keys, setKeys] = React.useState(first);
  const [made, setMade] = React.useState(0);
  return (
    <KeyList
      className="w-full max-w-2xl"
      keys={keys}
      scopes={["Read prices", "Read orders", "Create orders", "Change stock"]}
      onCreate={async (name, scopes) => {
        await new Promise(done => setTimeout(done, 500));
        const end = `m7x${made}`;
        setMade(made + 1);
        setKeys([
          {
            id: `new${made}`,
            name,
            start: "hf_secret_",
            end,
            scopes,
            created: "today",
            used: "never used",
          },
          ...keys,
        ]);
        return `hf_secret_p3vq6e0nxt81rb5j${end}`;
      }}
      onRevoke={id => setKeys(keys.filter(k => k.id !== id))}
    />
  );
}
