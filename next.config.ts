import type { NextConfig } from "next";

const config: NextConfig = {
  // The browser needs the address too, or install commands differ from the built page.
  env: { SITE_URL: process.env.SITE_URL },
  // Links and install commands from Nirmaan UI keep working.
  redirects: async () => [
    { source: "/r/nirmaan-card.json", destination: "/r/panel.json", permanent: true },
    {
      source: "/r/nirmaan-gitHub-button.json",
      destination: "/r/github-button.json",
      permanent: true,
    },
    { source: "/r/nirmaan-:name.json", destination: "/r/:name.json", permanent: true },
    { source: "/about", destination: "/", permanent: true },
    { source: "/dashboards", destination: "/industries", permanent: true },
    { source: "/dashboards/:slug", destination: "/industries/:slug", permanent: true },
    { source: "/docs/:kind(components|blocks)", destination: "/components", permanent: true },
    { source: "/docs/components/card", destination: "/docs/panel", permanent: true },
    { source: "/docs/:kind(components|blocks)/:name", destination: "/docs/:name", permanent: true },
  ],
};

export default config;
