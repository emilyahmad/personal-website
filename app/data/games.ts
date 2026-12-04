export type Tool = "godot" | "blender" | "unreal" | "gitlab" | "figma";

export type Game = {
  title: string;
  /** The title split into lines, if it should break in a particular place (later lines are indented). */
  titleLines?: string[];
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
  /** Links under the description, e.g. { label: "play", href: "https://..." }. */
  links?: { label: string; href: string }[];
  /** Flips the link buttons: an outlined capsule with the text color as the label, instead of a filled one. */
  invertButtons?: boolean;
  /** Which side the image is on. Panels alternate in design-references/mockups/games-dr.png. */
  imageSide: "left" | "right";
  /** Panel colors: background, and the text/title color. */
  colors: { background: string; text: string };
  /** Font for all the text on the card; "serif" (Newsreader) if not set. Tokens are in app/app.css. */
  font?: "serif" | "cooper" | "saprona";
  /** A second color the background fades to, top to bottom, instead of staying flat. */
  gradientTo?: string;
  /** Whether the YouTube video starts by itself (muted, looping); true if not set. */
  autoplay?: boolean;
  /** Adds film-grain noise over the panel's background color (the image and text stay clean). */
  noise?: boolean;
};

/** Games shown on the games page, from top to bottom in this order (see design-references/mockups/games-dr.png). */
export const games: Game[] = [
  {
    title: "Chem Lab",
    description:
      "A Breaking Bad inspired crystal cooking simulator where players race against the time to serve customers, avoiding chemical explosions and undercover cops. Each step is evaluated and cumulates in a purity score on completion, and are compensated based on this metric. Some screenshots from gameplay:",
    youtubeId: "bgGiz3wt0kk",
    autoplay: false,
    alt: "Chem Lab gameplay video",
    links: [
      { label: "play", href: "https://emilyahmad.itch.io/chem-lab" },
      { label: "repo", href: "https://github.com/emilyahmad/chem-lab" },
    ],
    tools: ["godot", "blender"],
    imageSide: "right",
    colors: { background: "#10281a", text: "#5aa56b" },
    font: "cooper",
    noise: true,
    invertButtons: true,
  },
  {
    title: "Intelligence Surveillance and Reconnaissance Digital Experience (ISRDX)",
    titleLines: ["Intelligence", "Surveillance and", "Reconnaissance", "Digital Experience", "(ISRDX)"],
    description:
      "A digital version of an ISR (Intelligence, Surveillance and Reconnaissance) board game, built as an intern at the Air Force Research Laboratory's GRILL. Players deduce enemy positions, then plot a strike path past air defenses. It cut gameplay time by 85% and replaced the human mediator.",
    youtubeId: "9NhFAvo43VA",
    autoplay: false,
    tools: ["unreal", "gitlab", "figma"],
    alt: "ISRDX gameplay video",
    font: "saprona",
    imageSide: "left",
    colors: { background: "#0b1f45", text: "#8fb0e8" },
  },
  {
    title: "The Princess and the Frogyu",
    titleLines: ["The Princess", "and the Frogyu"],
    description:
      "Consists of two real platformer levels, one in a forest/swampy biome with bouncy mushrooms and sinking lilypad the player 'parkours' through (can't swim/fall in the water!) to reach a giant mushroom at the end.",
    image: "/images/games/frogyu-gameplay.webp",
    alt: "Screenshot of The Princess and the Frogyu: a frog on a cloud with two birds flying by",
    links: [
      { label: "play", href: "https://emilyahmad.itch.io/the-prinseal-and-the-frogyu" },
      { label: "repo", href: "https://github.com/emilyahmad/frog-prince-game" },
    ],
    tools: ["godot"],
    imageSide: "right",
    colors: { background: "#adc2f5", text: "#3d5aae" },
    gradientTo: "#c9d6f8",
  },
];
