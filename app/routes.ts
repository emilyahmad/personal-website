import { type RouteConfig, index, route } from "@react-router/dev/routes";

export default [
  index("routes/home.tsx"),
  route("projects", "routes/projects.tsx"),
  route("work-experience", "routes/work-experience.tsx"),
  route("adventures", "routes/adventures.tsx"),
  route("reach-me", "routes/reach-me.tsx"),
] satisfies RouteConfig;
