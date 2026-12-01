import type { Route } from "./+types/projects.games";
import { PageShell } from "../components/PageShell";
import { GameList } from "../components/GamePanel";
import { games } from "../data/games";

export function meta({}: Route.MetaArgs) {
  return [{ title: "games · Emily Ahmad" }];
}

export default function Page() {
  // The games sit inside the menu, under "games", like design-references/mockups/games-zoomed.png.
  return (
    <PageShell label="games" extendRight={["/projects/games"]}>
      <GameList games={games} />
    </PageShell>
  );
}
