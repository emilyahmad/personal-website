import type { Route } from "./+types/projects.hardware";
import { PageShell } from "../components/PageShell";

export function meta({}: Route.MetaArgs) {
  return [{ title: "hardware · Emily Ahmad" }];
}

export default function Page() {
  return (
    <PageShell label="hardware" />
  );
}
