export type Project = {
  /** Shown under the file name in its folder, as month/day/year. */
  date?: string;
  /** Caption under the project, in lowercase like the rest of the site. */
  caption: string;
  /** A 3D model (.glb in public/models/) visitors can turn around. */
  model?: string;
  /** Camera distance in % (120 if not set); raise it to zoom out when the model is cut off. */
  modelDistance?: number;
  /** Describes the model for screen readers. */
  alt: string;
  /** Links shown under the caption, e.g. { label: "repo", href: "https://github.com/..." }. */
  links: { label: string; href: string }[];
};

/**
 * Projects shown on the projects page, under the matching item in the menu. Keys are page paths from
 * app/data/pages.ts. Within each, projects are laid out left to right in this order.
 */
export const projects: Record<string, Project[]> = {
  "/projects/hardware": [
    {
      caption: "a s'mores themed macropad",
      model: "/models/smorespad.glb",
      date: "12/8/26",
      alt: "3D model of the smorespad",
      links: [
        { label: "demo", href: "https://www.youtube.com/shorts/Tp6h0N3CoMg" },
        { label: "repo", href: "https://github.com/emilyahmad/smores-pad" },
      ],
    },
    {
      caption: "rp2040 devboard",
      model: "/models/devboard.glb",
      date: "5/4/26",
      alt: "3D model of the RP2040 dev board",
      links: [{ label: "repo", href: "https://github.com/emilyahmad/devboard" }],
    },
    {
      caption: "toro inoue blinky board",
      model: "/models/toro-blinky.glb",
      date: "7/1/26",
      alt: "3D model of the Toro Inoue blinky board",
      links: [{ label: "repo", href: "https://github.com/emilyahmad/blinky-board" }],
    },
  ],
  "/projects/games": [],
};
