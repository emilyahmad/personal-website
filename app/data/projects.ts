export type Project = {
  /** Caption under the project, in lowercase like the rest of the site. */
  caption: string;
  /** A 3D model (.glb in public/models/) visitors can turn around. */
  model?: string;
  /** Camera distance in % (100 if not set); raise it to zoom out when the model is cut off. */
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
      caption: "smorespad macropad",
      model: "/models/smorespad.glb",
      modelDistance: 130,
      alt: "3D model of the smorespad",
      links: [
        { label: "demo", href: "https://www.youtube.com/shorts/Tp6h0N3CoMg" },
        { label: "repo", href: "https://github.com/emilyahmad/smorespad" },
      ],
    },
    {
      caption: "curious george-themed rp2040 devboard",
      model: "/models/devboard.glb",
      modelDistance: 130,
      alt: "3D model of the RP2040 dev board",
      links: [{ label: "repo", href: "https://github.com/emilyahmad/devboard" }],
    },
    {
      caption: "toro-inoue inspired blinky board, white LEDs",
      model: "/models/toro-blinky.glb",
      alt: "3D model of the Toro Inoue blinky board",
      links: [{ label: "repo", href: "https://github.com/emilyahmad/blinky-board" }],
    },
  ],
  "/projects/games": [],
  "/projects/websites": [],
};
