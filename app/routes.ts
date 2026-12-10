import { type RouteConfig, index, route } from "@react-router/dev/routes";

export default [
  index("routes/home.tsx"),
  route("sitemap.xml", "routes/sitemap.ts"),
  // Every file and folder has its own URL: the same desktop, with that window open.
  route("*", "routes/home.tsx", { id: "page" }),
] satisfies RouteConfig;
