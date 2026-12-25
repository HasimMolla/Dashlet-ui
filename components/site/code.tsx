import { codeToHtml } from "shiki";
import { cn } from "@/lib/utils";
import { CopyButton } from "@/components/site/copy-button";

interface HighlightProps {
  children: string;
  lang?: "tsx" | "css" | "bash" | "json";
  className?: string;
}

/** Coloured code and nothing around it. */
export async function Highlight({ children, lang = "tsx", className }: HighlightProps) {
  const html = await codeToHtml(children.trim(), {
    lang,
    themes: { light: "github-light-default", dark: "github-dark-default" },
    defaultColor: false,
  });
  return <div className={className} dangerouslySetInnerHTML={{ __html: html }} />;
}

/** Coloured code on a sheet, with a button that copies it. */
export function Code({ children, lang, className }: HighlightProps) {
  return (
    <div className={cn("bg-card shadow-raised relative min-w-0 rounded-lg", className)}>
      <CopyButton
        text={children.trim()}
        label="Copy the code"
        className="bg-card absolute top-2 right-2 z-10"
      />
      <Highlight lang={lang} className="max-h-[inherit] overflow-auto">
        {children}
      </Highlight>
    </div>
  );
}
