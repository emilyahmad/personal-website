import { type RouteConfig, index, route } from "@react-router/dev/routes";

export default [
  index("routes/home.tsx"),
  route("projects", "routes/projects.tsx"),
  route("projects/hardware", "routes/projects.hardware.tsx"),
  route("projects/games", "routes/projects.games.tsx"),
  route("projects/websites", "routes/projects.websites.tsx"),
  route("work-experience", "routes/work-experience.tsx"),
  route("adventures", "routes/adventures.tsx"),
  route("reach-me", "routes/reach-me.tsx"),
] satisfies RouteConfig;
