import type { Route } from "./+types/adventures";
import { PageShell } from "../components/PageShell";

export function meta({}: Route.MetaArgs) {
  return [{ title: "adventures · Emily Ahmad" }];
}

export default function Page() {
  return (
    <PageShell label="adventures">
      <p>coming soon</p>
    </PageShell>
  );
}
