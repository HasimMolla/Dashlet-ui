import { site } from "@/config/site";
import { clean, fileName, fromLink, partsNeeded, toCode } from "@/lib/playground";
import { iconNames } from "@/components/site/playground/icons";

/** A dashboard from the playground for the shadcn CLI. It travels in the address, nothing is stored here. */
export async function GET(_: Request, { params }: { params: Promise<{ code: string }> }) {
  const code = (await params).code.replace(/\.json$/, "");
  const raw = code.length < 20_000 ? await fromLink(code).catch(() => null) : null;
  const doc = clean(raw, iconNames);
  if (!doc) return Response.json({ error: "This address holds no dashboard." }, { status: 404 });
  const name = fileName(doc);
  return Response.json({
    $schema: "https://ui.shadcn.com/schema/registry-item.json",
    name,
    type: "registry:block",
    title: doc.name,
    description: "Made in the Dashlet playground.",
    dependencies: ["@pikaicons/core-free", "@pikaicons/react"],
    registryDependencies: partsNeeded(doc).map(p => `${site.url}/r/${p}.json`),
    files: [
      {
        path: `components/${name}.tsx`,
        type: "registry:component",
        content:
          toCode(doc)
            .map(l => l.text)
            .join("\n") + "\n",
      },
    ],
  });
}
