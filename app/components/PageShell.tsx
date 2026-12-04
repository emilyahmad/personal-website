import { Link, useLocation } from "react-router";
import { pages } from "../data/pages";
import { FileTree } from "./FileTree";
import { SiteFrame } from "./SiteFrame";

/**
 * Layout shared by the pages linked from the home page menu. It uses the same SiteFrame as the home page,
 * so "emily ahmad" (linking home) is in the same spot, with the same file-tree menu under it as on the home
 * page (this page underlined). The page's content (`children`) is drawn inside the menu, just below this
 * page's own line. `sections` puts content below other lines in the menu instead, keyed by page path; the
 * projects page uses it to show each kind of project under its name.
 */
export function PageShell({
  label,
  sections = {},
  extendRight = [],
  children,
}: {
  label: string;
  sections?: Record<string, React.ReactNode>;
  /** Paths whose content runs on to the window's right edge, past the page margin (see FileTree). */
  extendRight?: readonly string[];
  children?: React.ReactNode;
}) {
  const { pathname } = useLocation();
  // A folder is open when we're inside a page that has children (e.g. /projects/games). Then "emily ahmad"
  // isn't a link: home would show the not-yet-revealed menu, an empty page.
  const folderOpen = pages.some((page) => page.children && (pathname === page.path || pathname.startsWith(page.path + "/")));
  return (
    <SiteFrame
      heading={
        folderOpen ? (
          "emily ahmad"
        ) : (
          <Link to="/" className="hover:underline focus-visible:underline">
            emily ahmad
          </Link>
        )
      }
    >
      {/* The page's name, for screen readers; sighted visitors see it underlined in the menu. */}
      <h1 className="sr-only">{label}</h1>
      <nav aria-label="Site">
        <FileTree content={{ [pathname]: children, ...sections }} extendRight={extendRight} />
      </nav>
    </SiteFrame>
  );
}
