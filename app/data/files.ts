import type { SlideshowContent } from "../components/Slideshow";
import type { StoryContent } from "../components/Story";
import { games, type Game } from "./games";
import { projects, type Project } from "./projects";

/** Everything on the desktop: folders, and the files that open in their own window. */
export type Item =
  | { name: string; children: Item[] }
  | { name: string; project: Project }
  | { name: string; game: Game }
  | { name: string; text: string }
  | { name: string; slideshow: SlideshowContent }
  | { name: string; story: StoryContent };

export type FolderItem = Extract<Item, { children: Item[] }>;
export type FileItem = Exclude<Item, FolderItem>;

// File names, in the same order as the lists in projects.ts and games.ts.
const HARDWARE_NAMES = ["smorespad.glb", "devboard.glb", "toro-blinky.glb"];
const GAME_NAMES = ["chem-lab.gd", "isrdx.uasset", "frogyu.gd"];

// [words](folder) is a link that opens that folder (one of those in click-me) in a new window.
// [words](https://...) is a link to a website, opened in a new tab.
const README = `Hey, I'm Emily, a 17-year-old living in NYC

I started coding 4 years ago & this hobby has [taken me all over the world](adventures)
hacking alongside some of the coolest people on earth, sleeping under tables and on bean bags, and [working](work-experience) on really [cool projects](projects)

for more information, reach out at eahmad [@] stanford.edu

[github](https://github.com/emilyahmad)  [linkedin](https://www.linkedin.com/in/emily-ahmad)  [youtube](https://www.youtube.com/@emoolies)  [twitter](https://x.com/ti84plusbaby)`;

const CODE_CLUB: SlideshowContent = {
  title: "CHS Code Club",
  description:
    "2 friends and I ran my high school's coding club, prepared students for the AP CSA exam and held a web dev workshop where they could earn free boba",
  // Web-sized copies with location data removed; the originals are in media/code-club.
  images: [1, 2, 3, 4, 5, 6, 7].map((n) => `/images/code-club/${n}.jpg`),
  alt: "CHS Code Club",
};

const INTERALLIANCE: StoryContent = {
  title: "INTERalliance",
  description:
    "INTERalliance is the non-profit shaping Cincinnati's tech pipeline. As a member of their leadership council, I helped organize TechOlympics, the world's largest youth-led tech-conference, placing ~150 teenagers in tech companies like P&G, GE Aerospace, 5/3, and many more.",
  video: { id: "ZD2j0K_2HJM", embedUrl: "https://www.youtube.com/embed/ZD2j0K_2HJM?si=S-6VmwSx2w_Zw5rU" },
  images: [
    { src: "/images/interalliance/3.gif", alt: "Working on equipment during a visit" },
    { src: "/images/interalliance/4.jpg", alt: "The INTERalliance leadership council on stage in a lecture hall" },
    { src: "/images/interalliance/2.jpg", alt: "A group posing in front of a jet engine" },
  ],
};

// Software projects use the same layout as the games.
const SWIFT_SECURE: Game = {
  title: "SwiftSecure",
  description:
    "won the [2024 Congressional App Challenge](https://www.congressionalappchallenge.us/24-oh10/), gamified digital security for kids",
  youtubeId: "a5pxbB9O51g",
  embedUrl: "https://www.youtube.com/embed/a5pxbB9O51g?si=KRrZFG33Mnk-8RbJ",
  alt: "SwiftSecure demo video",
};

const BREAST_CANCER: Game = {
  title: "Breast Cancer Detection",
  description: "an early-detection breast cancer model, won Ohio Science Day Science Fairs",
  youtubeId: "UbXIgqeYCh4",
  embedUrl: "https://www.youtube.com/embed/UbXIgqeYCh4?si=xb3PdLijfSPW8Vjb",
  alt: "Breast cancer detection demo video",
  sideImage: { src: "/images/science-fair.jpg", alt: "Standing beside the breast cancer detection science fair poster" },
};

export const root: FolderItem = {
  name: "click-me",
  children: [
    { name: "README.md", text: README },
    // Hidden for now. To bring it back, uncomment this and the ISRDX description in games.ts.
    // { name: "work-experience", children: [] },
    {
      name: "projects",
      children: [
        { name: "INTERALLIANCE.md", story: INTERALLIANCE },
        { name: "CODE_CLUB.md", slideshow: CODE_CLUB },
        {
          name: "hardware",
          children: projects["/projects/hardware"].map((project, i) => ({
            name: HARDWARE_NAMES[i] ?? project.caption,
            project,
          })),
        },
        { name: "games", children: games.map((game, i) => ({ name: GAME_NAMES[i] ?? game.title, game })) },
        {
          name: "software",
          children: [
            { name: "swift-secure.html", game: SWIFT_SECURE },
            { name: "breast-cancer-detection.py", game: BREAST_CANCER },
          ],
        },
      ],
    },
    // Hidden for now.
    // { name: "adventures", children: [] },
  ],
};
