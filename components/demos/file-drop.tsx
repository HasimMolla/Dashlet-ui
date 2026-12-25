"use client";

import * as React from "react";
import { FileDrop, type DroppedFile } from "@/components/dashlet/file-drop";
import { Panel } from "@/components/dashlet/panel";

const uploading = (f: DroppedFile) => f.progress !== undefined && !f.error;

export default function Demo() {
  const [files, setFiles] = React.useState<DroppedFile[]>([
    { id: "a", name: "harbor-foods-december.pdf", size: 1_240_000 },
    { id: "b", name: "volt-garage-1182.pdf", size: 3_860_000, progress: 0.62 },
    { id: "c", name: "north-dairy-scan-0042.pdf", size: 8_120_000, error: "Connection lost" },
  ]);
  const busy = files.some(uploading);

  // No server here: every file moves on by itself.
  React.useEffect(() => {
    if (!busy) return;
    const next = setInterval(
      () =>
        setFiles(list =>
          list.map(f => {
            if (!uploading(f)) return f;
            const progress = f.progress! + 0.02;
            return { ...f, progress: progress < 1 ? progress : undefined };
          }),
        ),
      160,
    );
    return () => clearInterval(next);
  }, [busy]);

  return (
    <Panel className="w-full max-w-md" title="Supplier invoices" hint="December 2026">
      <FileDrop
        label="Add invoices"
        hint="PDF or XML, up to 10 MB each"
        accept=".pdf,.xml"
        maxSize={10e6}
        files={files}
        onAdd={added =>
          setFiles([
            ...files,
            ...added.map(f => ({
              id: crypto.randomUUID(),
              name: f.name,
              size: f.size,
              progress: 0,
            })),
          ])
        }
        onRemove={id => setFiles(files.filter(f => f.id !== id))}
        onRetry={id =>
          setFiles(files.map(f => (f.id === id ? { ...f, error: undefined, progress: 0 } : f)))
        }
      />
    </Panel>
  );
}
