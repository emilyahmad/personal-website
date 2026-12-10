import type { Config } from "@react-router/dev/config";
import { pages } from "./app/data/pages";

export default {
  // The site has no server code, so every page is built ahead of time into static files.
  ssr: false,
  prerender: ["/", "/sitemap.xml", ...pages.map((p) => p.path)],
} satisfies Config;
