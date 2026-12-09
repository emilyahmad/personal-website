export type Game = {
  title: string;
  /** Shown under the file name in the games folder, as month/day/year. */
  date?: string;
  /** Shown under the title. [words](folder) becomes a link that opens that folder in a new window. */
  description?: string;
  /** Screenshot or gameplay image (in public/images/games/), for games without a video. */
  image?: string;
  /** A YouTube video ID (the part after `v=` in the link). If set, the video is shown instead of the image, autoplaying muted. */
  youtubeId?: string;
  /** YouTube's own "embed" address for the video, if it should be used instead of the privacy-friendly default. */
  embedUrl?: string;
  /** A portrait (3:4) photo shown to the right of the video, at the same height. */
  sideImage?: { src: string; alt: string };
  /** Phone screenshots shown side by side at the top, for projects without a video. */
  screenshots?: { src: string; alt: string }[];
  /** Describes the image (or video) for screen readers. */
  alt: string;
  /** Links under the description, e.g. { label: "play", href: "https://..." }. */
  links?: { label: string; href: string }[];
};

/** The games, in the order they're listed in the games folder. */
export const games: Game[] = [
  {
    title: "Chem Lab",
    date: "10/25/26",
    description: "Cook pseudo-chemically-accurate crystals (avoid cops!)",
    youtubeId: "bgGiz3wt0kk",
    alt: "Chem Lab gameplay video",
    links: [
      { label: "play", href: "https://emilyahmad.itch.io/chem-lab" },
      { label: "repo", href: "https://github.com/emilyahmad/chem-lab" },
    ],
  },
  {
    title: "Intelligence Surveillance and Reconnaissance Digital Experience",
    date: "7/31/26",
    description: "Digitized an ISR boardgame used for training Air Force ROTC, reducing gameplay length by 85%",
    youtubeId: "9NhFAvo43VA",
    alt: "ISRDX gameplay video",
    links: [{ label: "more", href: "https://www.gamingresearchintegrationforlearninglab.com/projects/wargaming/isr-boardgame" }],
  },
  {
    title: "The Princess and the Frogyu",
    date: "4/26/26",
    description: "a cozy, 2d platformer game built for Hack Club Sleepover",
    youtubeId: "3Npum1bJHxQ",
    embedUrl: "https://www.youtube.com/embed/3Npum1bJHxQ?si=HWx4pJ_MhnUqmm8w",
    alt: "The Princess and the Frogyu gameplay video",
    links: [
      { label: "play", href: "https://emilyahmad.itch.io/the-prinseal-and-the-frogyu" },
      { label: "repo", href: "https://github.com/emilyahmad/frog-prince-game" },
    ],
  },
];
