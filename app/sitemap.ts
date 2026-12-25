import type { MetadataRoute } from "next";
import { components, dashboards } from "@/config/catalog";
import { site } from "@/config/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    "",
    "/components",
    "/industries",
    "/playground",
    "/skill",
    "/docs",
    "/docs/theming",
    "/docs/mcp",
    ...dashboards.map(d => `/industries/${d.slug}`),
    ...components.map(c => `/docs/${c}`),
  ].map(path => ({ url: site.url + path }));
}
