import type { Config } from "@react-router/dev/config";

export default {
  // The site is one page with no server code, so it's built ahead of time into static files.
  ssr: false,
  prerender: ["/"],
} satisfies Config;
