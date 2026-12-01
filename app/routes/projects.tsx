import type { Route } from "./+types/projects";
import { PageShell } from "../components/PageShell";
import { ProjectGrid } from "../components/ProjectCard";
import { GameList } from "../components/GamePanel";
import { games } from "../data/games";
import { projects } from "../data/projects";

export function meta({}: Route.MetaArgs) {
  return [{ title: "projects · Emily Ahmad" }];
}

export default function Page() {
  // Each kind of project is shown under its name in the menu, like design-references/mockups/project-navbar-dr.png.
  // The projects are listed in app/data/projects.ts. A kind with none yet gets empty space (h-32) instead.
  const sections = Object.fromEntries(
    Object.entries(projects).map(([path, list]) => [
      path,
      list.length > 0 ? <ProjectGrid projects={list} /> : <div className="h-32" />,
    ]),
  );
  // Games use full-width panels (app/data/games.ts) instead of cards.
  sections["/projects/games"] = <GameList games={games} />;
  return <PageShell label="projects" sections={sections} extendRight={["/projects/games"]} />;
}
