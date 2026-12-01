import type { Route } from "./+types/work-experience";
import { PageShell } from "../components/PageShell";

export function meta({}: Route.MetaArgs) {
  return [{ title: "work experience · Emily Ahmad" }];
}

export default function Page() {
  return (
    <PageShell label="work-experience">
      <p>coming soon</p>
    </PageShell>
  );
}
