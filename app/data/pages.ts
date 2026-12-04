export type Page = { path: string; label: string; file?: boolean; children?: readonly Page[] };

/**
 * The site's pages, in the order they're listed in the file-tree menu. A page's `children` are drawn nested
 * under it, and only show while you're on that page or one of its children (like an open folder).
 */
export const pages: readonly Page[] = [
  {
    path: "/projects",
    label: "projects",
    children: [
      { path: "/projects/hardware", label: "hardware" },
      { path: "/projects/games", label: "games" },
      { path: "/projects/websites", label: "websites" },
    ],
  },
  { path: "/work-experience", label: "work-experience" },
  { path: "/adventures", label: "adventures" },
  { path: "/reach-me", label: "README.md", file: true },
];
