"use client";

import * as React from "react";
import { clients } from "@/config/agents";
import { CopyButton } from "@/components/site/copy-button";
import { cn } from "@/lib/utils";

/** The command or the file that connects a coding tool to the MCP server. */
export function ConnectTabs({ className }: { className?: string }) {
  const [id, setId] = React.useState(clients[0].id);
  const client = clients.find(c => c.id === id)!;
  return (
    <div className={cn("min-w-0", className)}>
      <div className="bg-tray ring-foreground/6 rounded-xl p-1.5 ring-1 ring-inset">
        <div
          role="group"
          aria-label="Your tool"
          className="flex [scrollbar-width:none] gap-0.5 overflow-x-auto pb-1.5"
        >
          {clients.map(c => (
            <button
              key={c.id}
              type="button"
              aria-pressed={c.id === id}
              onClick={() => setId(c.id)}
              className="text-muted-foreground hover:text-foreground aria-pressed:bg-foreground/8 aria-pressed:text-foreground h-8 shrink-0 rounded-md px-3 text-[13px] font-medium"
            >
              {c.name}
            </button>
          ))}
        </div>
        <div className="bg-card shadow-raised rounded-lg">
          <div className="flex items-center gap-2 border-b py-1 pr-1.5 pl-3.5">
            <span className="text-muted-foreground font-mono text-xs">
              {client.file ?? "Terminal"}
            </span>
            {client.link && (
              <a
                href={client.link}
                className="text-primary-text ml-auto rounded-sm px-2 py-1 text-xs font-medium hover:underline"
              >
                Add with one click
              </a>
            )}
            <CopyButton
              text={client.code}
              label={client.file ? "Copy the file" : "Copy the command"}
              className={client.link ? undefined : "ml-auto"}
            />
          </div>
          <pre
            tabIndex={0}
            className="overflow-x-auto px-3.5 py-3 font-mono text-[12.5px] leading-relaxed [overflow-wrap:anywhere] whitespace-pre-wrap"
          >
            <code>{client.code}</code>
          </pre>
        </div>
      </div>
      <p className="text-muted-foreground mt-3 px-1 text-[13px]">{client.note}</p>
    </div>
  );
}
