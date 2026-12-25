import { site } from "@/config/site";
import { registryItem, registryNames } from "@/lib/registry";

export const dynamic = "force-static";
export const dynamicParams = false;
export const generateStaticParams = () =>
  [...registryNames, "registry"].map(n => ({ file: `${n}.json` }));

export async function GET(_: Request, { params }: { params: Promise<{ file: string }> }) {
  const name = (await params).file.replace(/\.json$/, "");
  if (name !== "registry") return Response.json(registryItem(name));
  return Response.json({
    $schema: "https://ui.shadcn.com/schema/registry.json",
    name: site.name.toLowerCase(),
    homepage: site.url,
    items: registryNames.map(n => {
      const item = registryItem(n)!;
      return {
        ...item,
        files: item.files.map(({ path, type, target }) => ({ path, type, target })),
      };
    }),
  });
}
