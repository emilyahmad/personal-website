import { NavLink, useLocation } from "react-router";
import { pages, type Page } from "../data/pages";

/**
 * The site menu, drawn like a file tree in a GitHub README, with "emily ahmad" above it as its root:
 *
 *   ├── projects/
 *   │   ├── hardware/
 *   │   │     (content for hardware, e.g. project cards)
 *   │   └── websites/
 *   └── README.md
 *
 * Used on every page (the home page, and every other page through PageShell), so it's the same everywhere.
 * Links underline on hover, and the page you're on stays underlined. A page's children only show while
 * you're inside that page.
 *
 * `content` puts things inside the tree, keyed by page path: each entry is drawn just below that page's
 * line, and the tree's vertical lines carry on down beside it, so the next item sits further down.
 *
 * `extendRight` lists the paths whose content keeps its place on the left but runs on to the right edge of
 * the browser window, past the page margin (the games panels use this).
 */
export function FileTree({
  content = {},
  extendRight = [],
}: {
  content?: Record<string, React.ReactNode>;
  extendRight?: readonly string[];
}) {
  const { pathname } = useLocation();
  return (
    <ul className="text-lg leading-loose whitespace-pre sm:text-xl">
      <Branch items={pages} prefix="" pathname={pathname} content={content} extendRight={extendRight} />
    </ul>
  );
}

function Branch({
  items,
  prefix,
  pathname,
  content,
  extendRight,
}: {
  items: readonly Page[];
  prefix: string;
  pathname: string;
  content: Record<string, React.ReactNode>;
  extendRight: readonly string[];
}) {
  return items.map((page, i) => {
    const last = i === items.length - 1;
    const open = page.children && (pathname === page.path || pathname.startsWith(page.path + "/"));
    // The tree lines to the left of anything below this item: the ancestors' lines, plus this item's own
    // line if more siblings follow it.
    const guide = prefix + (last ? "    " : "│   ");
    return (
      <li key={page.path}>
        <div>
          <span aria-hidden="true">{prefix + (last ? "└── " : "├── ")}</span>
          <NavLink
            to={page.path}
            end
            className={({ isActive }) => (isActive ? "underline" : "hover:underline focus-visible:underline")}
          >
            {page.label}
            {!page.file && "/"}
          </NavLink>
        </div>
        {content[page.path] != null && (
          <Gap guide={guide} extendRight={extendRight.includes(page.path)}>
            {content[page.path]}
          </Gap>
        )}
        {open && (
          <ul>
            <Branch
              items={page.children!}
              prefix={guide}
              pathname={pathname}
              content={content}
              extendRight={extendRight}
            />
          </ul>
        )}
      </li>
    );
  });
}

/**
 * Content placed inside the tree. It's indented to line up with the item names, and each "│" in `guide` is
 * continued down beside it as a line. The lines are placed in ch (one monospace character), so they land
 * in the middle of the "│" characters above them, and are 0.1em wide to match the character's stroke.
 * py-[...] is the space above and below the content.
 *
 * extendRight: the left side stays where it was (indented, with the lines), but the content runs on to the
 * right edge of the browser window. The page column is centered in the window, so a negative right margin
 * of (50% - 50vw) moves the right edge out to the window's edge.
 */
function Gap({ guide, extendRight, children }: { guide: string; extendRight: boolean; children: React.ReactNode }) {
  return (
    <div
      className={`relative whitespace-normal ${extendRight ? "mr-[calc(50%-50vw)] py-2" : "py-8"}`}
      style={{ paddingLeft: `${guide.length}ch` }}
    >
      {[...guide].map((char, col) =>
        char === "│" ? (
          <span
            key={col}
            aria-hidden="true"
            className="absolute inset-y-0 w-[0.1em] bg-current"
            style={{ left: `calc(${col + 0.5}ch - 0.05em)` }}
          />
        ) : null,
      )}
      <div className="text-base leading-normal">{children}</div>
    </div>
  );
}
