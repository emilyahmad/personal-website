export type Tool = "godot" | "blender";

export type Game = {
  title: string;
  /** The title split into lines, if it should break in a particular place (later lines are indented). */
  titleLines?: string[];
  /** Title size on wide screens, in cqw (% of the panel width); 7.2 if not set. Longer titles need less. */
  titleSize?: number;
  /** Shown under the title, centered. */
  description: string;
  /** Screenshot or gameplay image (in public/images/games/). Until it's set, a placeholder box is shown. */
  image?: string;
  /**
   * A YouTube video ID (the part after `v=` in the link). If set, the video is shown instead of the image.
   * It starts by itself, muted (browsers only allow autoplay without sound), and loops; visitors can unmute it.
   */
  youtubeId?: string;
  /** Describes the image (or video) for screen readers. */
  alt: string;
  /** Small logos for the engine/tools used, in this order (images are in TOOL_ICONS in GamePanel.tsx). */
  tools?: Tool[];
  /** Where the logos go, as in the mockup: "below" the image's bottom-right corner, or on its "top-right" corner. */
  toolsPlacement?: "below" | "top-right";
  /** Links under the description, e.g. { label: "play", href: "https://..." }. */
  links?: { label: string; href: string }[];
  /** Which side the image is on. Panels alternate in design-references/mockups/games-dr.png. */
  imageSide: "left" | "right";
  /** Panel colors: background, and the text/title color. */
  colors: { background: string; text: string };
  /** Font for all the text on the card; "serif" (Newsreader) if not set. Tokens are in app/app.css. */
  font?: "serif" | "cooper";
};

/** Games shown on the games page, from top to bottom in this order (see design-references/mockups/games-dr.png). */
export const games: Game[] = [
  {
    title: "Chem Lab",
    description:
      "A Breaking Bad inspired crystal cooking simulator where players race against the time to serve customers, avoiding chemical explosions and undercover cops. Each step is evaluated and cumulates in a purity score on completion, and are compensated based on this metric. Some screenshots from gameplay:",
    youtubeId: "bgGiz3wt0kk",
    alt: "Chem Lab gameplay video",
    links: [
      { label: "play", href: "https://emilyahmad.itch.io/chem-lab" },
      { label: "repo", href: "https://github.com/emilyahmad/chem-lab" },
    ],
    tools: ["godot", "blender"],
    toolsPlacement: "below",
    imageSide: "left",
    colors: { background: "#10281a", text: "#5aa56b" },
    font: "cooper",
  },
  {
    title: "The Princess and the Frogyu",
    titleLines: ["The Princess", "and the Frogyu"],
    titleSize: 5.2,
    description:
      "Consists of two real platformer levels, one in a forest/swampy biome with bouncy mushrooms and sinking lilypad the player 'parkours' through (can't swim/fall in the water!) to reach a giant mushroom at the end.",
    image: "/images/games/frogyu-gameplay.png",
    alt: "Screenshot of The Princess and the Frogyu: a frog on a cloud with two birds flying by",
    links: [
      { label: "play", href: "https://emilyahmad.itch.io/the-prinseal-and-the-frogyu" },
      { label: "repo", href: "https://github.com/emilyahmad/frog-prince-game" },
    ],
    tools: ["godot"],
    toolsPlacement: "top-right",
    imageSide: "right",
    colors: { background: "#9bb4f0", text: "#3d5aae" },
  },
];
