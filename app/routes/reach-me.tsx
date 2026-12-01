import type { Route } from "./+types/reach-me";
import { PageShell } from "../components/PageShell";

export function meta({}: Route.MetaArgs) {
  return [{ title: "reach me · Emily Ahmad" }];
}

export default function Page() {
  return (
    <PageShell label="reach-me">
      <p>coming soon</p>
    </PageShell>
  );
}
