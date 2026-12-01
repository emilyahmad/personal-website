import type { Route } from "./+types/projects.websites";
import { PageShell } from "../components/PageShell";

export function meta({}: Route.MetaArgs) {
  return [{ title: "websites · Emily Ahmad" }];
}

export default function Page() {
  return (
    <PageShell label="websites" />
  );
}
