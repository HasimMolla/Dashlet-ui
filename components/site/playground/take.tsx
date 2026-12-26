"use client";

import * as React from "react";
import Link from "next/link";
import { PikaIcon } from "@pikaicons/react";
import { CopyIcon, DownloadBarDownIcon } from "@pikaicons/core-free";
import { titleOf } from "@/config/catalog";
import { site } from "@/config/site";
import { fileName, partsNeeded, toCode, toLink, type Doc } from "@/lib/playground";
import { Button } from "@/components/dashlet/button";
import { Modal } from "@/components/dashlet/modal";
import { CopyButton } from "@/components/site/copy-button";
import { Source } from "@/components/site/playground/source";

const Title = ({ children }: { children: React.ReactNode }) => (
  <h3 className="mb-2 text-[13px] font-medium">{children}</h3>
);

/** Everything needed to take the dashboard home: the command, the file and the parts it uses. */
export function Take({
  open,
  doc,
  picked,
  note,
  onClose,
  onPick,
  onCopy,
}: {
  open: boolean;
  doc: Doc;
  picked: string | null;
  /** What just happened. The message of the page lies behind this panel. */
  note: string;
  onClose: () => void;
  onPick: (id: string) => void;
  /** Copies a text and says what was copied. */
  onCopy: (text: string, done: string) => void;
}) {
  const [link, setLink] = React.useState("");
  React.useEffect(() => {
    if (!open) return;
    let here = true;
    toLink(doc).then(l => here && setLink(l));
    return () => {
      here = false;
    };
  }, [open, doc]);
  const lines = React.useMemo(() => (open ? toCode(doc) : []), [open, doc]);
  const text = lines.map(l => l.text).join("\n") + "\n";
  const file = `${fileName(doc)}.tsx`;
  const parts = partsNeeded(doc);
  // The address behind the command takes up to 20,000 characters.
  const short = link.length < 19_900;
  const command = `npx shadcn@latest add "${site.url}/r/play/${link}.json"`;
  const prompt = `Add this dashboard to my project.

1. ${
    short
      ? `Run: ${command}\n   It adds components/${file} and the ${parts.length} parts it needs (React, Tailwind CSS 4).`
      : `Save the file below as components/${file} and add these parts from ${site.url}/r/<name>.json: ${parts.join(", ")}.`
  }
2. Show <${text.match(/function (\w+)/)?.[1]} /> on a page of its own.
3. The numbers at the top of the file are samples. Ask me where ours come from, then load them there and keep the shape of the data.
4. Look at the page at 390 and 1440 pixels wide, in light and dark.

The file:

\`\`\`tsx
${text}\`\`\`
`;
  const download = () => {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([text], { type: "text/plain" }));
    a.download = file;
    a.click();
    URL.revokeObjectURL(a.href);
  };
  return (
    <Modal
      open={open}
      onClose={onClose}
      side="right"
      title="Get the code"
      description={`${file}, ${lines.length} lines, ${parts.length} parts`}
      className="max-w-2xl"
      footer={
        <>
          <p
            role="status"
            className="text-muted-foreground order-first my-auto pl-1 text-[13px] max-[700px]:sr-only"
          >
            {note}
          </p>
          <Button
            variant="secondary"
            className="ml-auto max-[700px]:hidden"
            onClick={() => onCopy(prompt, "Prompt copied")}
          >
            Copy a prompt for an agent
          </Button>
          <Button variant="secondary" onClick={download}>
            <PikaIcon icon={DownloadBarDownIcon} /> Download
          </Button>
          <Button onClick={() => onCopy(text, "Code copied")}>
            <PikaIcon icon={CopyIcon} /> Copy the code
          </Button>
        </>
      }
    >
      <div className="flex min-h-full flex-col gap-5">
        <section>
          <Title>Install with one command</Title>
          {short ? (
            <div className="bg-muted flex items-center gap-2 rounded-md py-1 pr-1 pl-3">
              <code className="min-w-0 flex-1 truncate font-mono text-xs">{command}</code>
              <CopyButton text={command} label="Copy the command" />
            </div>
          ) : (
            <p className="text-muted-foreground">
              This dashboard is too large for a command. Copy the file and add its parts.
            </p>
          )}
          <p className="text-muted-foreground mt-1.5 text-xs">
            It adds the file and every part it uses. The dashboard itself is in the address.
          </p>
        </section>
        <section className="flex min-h-72 flex-1 flex-col">
          <Title>components/{file}</Title>
          <div className="bg-tray relative min-h-0 flex-1 rounded-md">
            <Source
              lines={lines}
              picked={picked}
              onPick={id => {
                onClose();
                onPick(id);
              }}
              className="absolute inset-0"
            />
          </div>
        </section>
        <section>
          <Title>Parts it uses</Title>
          <ul className="flex flex-wrap gap-1.5">
            {parts.map(p => (
              <li key={p}>
                {p === "theme" ? (
                  <span className="bg-muted block rounded-sm px-2 py-1 text-xs">Theme</span>
                ) : (
                  <Link
                    href={`/docs/${p}`}
                    target="_blank"
                    className="bg-muted hover:bg-accent block rounded-sm px-2 py-1 text-xs"
                  >
                    {titleOf(p)}
                  </Link>
                )}
              </li>
            ))}
          </ul>
        </section>
      </div>
    </Modal>
  );
}
