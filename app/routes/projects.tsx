import type { Route } from "./+types/projects";
import { PageShell } from "../components/PageShell";

export function meta({}: Route.MetaArgs) {
  return [{ title: "projects · Emily Ahmad" }];
}

export default function Page() {
  return (
    <PageShell label="projects">
      <p>coming soon</p>
    </PageShell>
  );
}
