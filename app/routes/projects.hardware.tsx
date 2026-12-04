import type { Route } from "./+types/projects.hardware";
import { PageShell } from "../components/PageShell";
import { ProjectGrid } from "../components/ProjectCard";
import { projects } from "../data/projects";

export function meta({}: Route.MetaArgs) {
  return [{ title: "hardware · Emily Ahmad" }];
}

export default function Page() {
  // The hardware projects sit inside the menu, under "hardware", same as on /projects.
  return (
    <PageShell label="hardware">
      <ProjectGrid projects={projects["/projects/hardware"]} />
    </PageShell>
  );
}
