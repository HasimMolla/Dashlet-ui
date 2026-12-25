"use client";

import * as React from "react";
import { PikaIcon } from "@pikaicons/react";
import { FileIcon } from "@pikaicons/core-free";
import { CopyButton } from "@/components/site/copy-button";

/** The files of the skill, to read before you install it. */
export function SkillFiles({ files }: { files: { name: string; text: string }[] }) {
  const [at, setAt] = React.useState(files[0].name);
  const file = files.find(f => f.name === at)!;
  return (
    <div className="bg-tray ring-foreground/8 shadow-raised min-w-0 rounded-2xl p-1.5">
      <div className="grid grid-cols-[minmax(0,1fr)] sm:grid-cols-[12.5rem_minmax(0,1fr)]">
        <div className="min-w-0 p-2 sm:pr-3">
          <p className="text-muted-foreground px-2 pb-2 font-mono text-xs">
            .agents/skills/dashlet
          </p>
          <ul className="flex [scrollbar-width:none] gap-0.5 overflow-x-auto sm:flex-col">
            {files.map(f => (
              <li key={f.name}>
                <button
                  type="button"
                  aria-pressed={f.name === at}
                  onClick={() => setAt(f.name)}
                  className="text-muted-foreground hover:text-foreground aria-pressed:bg-foreground/7 aria-pressed:text-foreground flex h-8 w-full items-center gap-2 rounded-md px-2 text-[13px] whitespace-nowrap"
                >
                  <PikaIcon icon={FileIcon} size={14} aria-hidden />
                  {f.name.split("/").pop()}
                </button>
              </li>
            ))}
          </ul>
        </div>
        <div className="bg-card shadow-raised min-w-0 rounded-xl">
          <div className="flex items-center justify-between border-b py-1 pr-1.5 pl-4">
            <span className="text-muted-foreground font-mono text-xs">{file.name}</span>
            <CopyButton text={file.text} label={`Copy ${file.name}`} />
          </div>
          <pre
            key={at}
            tabIndex={0}
            className="h-[26rem] overflow-auto px-4 py-3.5 font-mono text-xs leading-relaxed whitespace-pre-wrap"
          >
            {file.text}
          </pre>
        </div>
      </div>
    </div>
  );
}
