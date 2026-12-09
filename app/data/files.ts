import type { SlideshowContent } from "../components/Slideshow";
import type { StoryContent } from "../components/Story";
import { games, type Game } from "./games";
import { projects, type Project } from "./projects";

/** A logo shown (faded, bouncing around) at the bottom of a text file. */
export type Logo = { name: string; src: string };

/** Everything on the desktop: folders, and the files that open in their own window. */
export type Item =
  /** pink gives a plain Mac-style pink folder instead of the plaid one. */
  | { name: string; children: Item[]; pink?: boolean }
  | { name: string; project: Project }
  | { name: string; game: Game }
  /** corner is a cut-out picture sitting in the window's bottom right. */
  | { name: string; text: string; corner?: { src: string; alt: string }; logos?: Logo[] }
  | { name: string; slideshow: SlideshowContent }
  | { name: string; story: StoryContent };

export type FolderItem = Extract<Item, { children: Item[] }>;
export type FileItem = Exclude<Item, FolderItem>;

// File names, in the same order as the lists in projects.ts and games.ts.
const HARDWARE_NAMES = ["smorespad.glb", "devboard.glb", "toro-blinky.glb"];
const GAME_NAMES = ["chem-lab.gd", "isrdx.uasset", "frogyu.gd"];

// [words](folder) is a link that opens that folder (one of those in click-me) in a new window.
// [words](https://...) is a link to a website, opened in a new tab.
const logo = (name: string, file: string) => ({ name, src: `/images/logos/${file}.svg` });

// Shown at the bottom of the README.
const SKILLS: Logo[] = [
  logo("Python", "python"),
  logo("Java", "java"),
  logo("C++", "cpp"),
  logo("JavaScript", "javascript"),
  logo("Unreal Engine 5.7", "unreal-engine"),
  logo("Git", "git"),
  logo("GitHub", "github"),
  logo("GitLab", "gitlab"),
  logo("Sourcetree", "sourcetree"),
  logo("Godot", "godot"),
  logo("Blender", "blender"),
  logo("KiCad", "kicad"),
  logo("Fusion 360", "fusion360"),
];

const README = `Hey, I'm Emily, a 17-year-old living in NYC

I started coding 4 years ago & this hobby has [taken me all over the world](adventures)
hacking alongside some of the coolest people on earth, sleeping under tables and on bean bags, and [working](file:WORK.md) on really [cool projects](projects)

for more information, reach out at eahmad [@] stanford.edu

[github](https://github.com/emilyahmad)  [linkedin](https://www.linkedin.com/in/emily-ahmad)  [youtube](https://www.youtube.com/@emoolies)  [X](https://x.com/ti84plusbaby)`;

// Awards, at the bottom of WORK.md; each links to the file about it. NCWIT.md isn't in any folder, so it only opens from here.
// Side by side with two spaces between, like the links at the bottom of the README.
const AWARDS = `[NCWIT](file:NCWIT.md)  [Congressional App Challenge](file:swift-secure.html)  [Ohio State Science Day](file:breast_cancer_detection.py)  [Hackathons](file:freeze-feds.jsx,homeostasis.ino,perfect-planner.jsx)`;

// Same link syntax as the README, plus [words](file:name.ext) to open a file.
const WORK = `Currently researching XAI @ AIMI

Software Development Intern @ Air Force Research Laboratory, Jun - Aug 2026
[built a game for the Air Force](file:isrdx.uasset)

Software Development Intern @ Paradigm CyberVentures, Jun - Aug 2026
helped develop an AP Cybersecurity curriculum now used in 60 schools across 26 states

Cybersecurity Intern @ CareSource, Nov 2025 - Feb 2026
Ohio's primary Medicaid provider, processed Medicaid requests and identity management

Data Science Intern @ GE Aerospace, Jun - Aug 2025
worked with the data science and supply chain team to build apps in Palantir Foundry and visualize data lineage

Awards
${AWARDS}`;

const CODE_CLUB: SlideshowContent = {
  title: "CHS Code Club",
  date: "2025-2026",
  description:
    "2 friends and I ran my high school's coding club, prepared students for the AP CSA exam and held a web dev workshop where they could earn free boba",
  // Web-sized copies with location data removed; the originals are in media/code-club.
  images: [4, 5, 6, 7, 1, 2, 3].map((n) => `/images/code-club/${n}.jpg`),
  alt: "CHS Code Club",
  // Photo 3 is portrait; on phones show a landscape crop so it's the same height as the rest.
  phoneCrops: { "/images/code-club/3.jpg": "/images/code-club/3-wide.jpg" },
};

// Photos are from the linked post; the originals are in media/homeostasis.
const HOMEOSTASIS: StoryContent = {
  title: "homeostasis",
  date: "5/14/26",
  description: "a game where you maintain homeostasis of your spaceship via arduino and sensors, made for Hack Club Stasis (largest high school hardware hackathon)",
  video: { id: "2pcw29ttVZw", embedUrl: "https://www.youtube.com/embed/2pcw29ttVZw?si=1wbRnW8NTezQkH-m" },
  images: [
    { src: "/images/homeostasis/1.jpg", alt: "Three teammates presenting Homeostasis with microphones" },
    { src: "/images/homeostasis/2.jpg", alt: "A teammate presenting in front of the Homeostasis game on a large screen" },
    { src: "/images/homeostasis/3.jpg", alt: "The Homeostasis cardboard console with a laptop and barcode scanner" },
  ],
  links: [
    { label: "post", href: "https://x.com/ti84plusbaby/status/2059676083071685014?a=CHhaE-Y1nUBf8sRaFiI&s=20" },
  ],
};

// Photos and wording are from the old site's awards list; the originals are in media/ncwit.
const NCWIT: SlideshowContent = {
  title: "NCWIT Aspirations in Computing",
  date: "Jan 2026",
  images: [1, 2, 4].map((n) => `/images/ncwit/${n}.jpg`),
  alt: "NCWIT Aspirations in Computing",
  links: [
    {
      label: "article",
      href: "https://www.3blmedia.com/news/ncwit-and-keybank-honor-51-students-and-2-educators-across-ohio-2025-aspirations-computing",
    },
  ],
};

const INTERALLIANCE: StoryContent = {
  title: "INTERalliance",
  date: "2025-2026",
  description:
    "INTERalliance is the non-profit shaping Cincinnati's tech pipeline. As a member of their leadership council, I helped organize TechOlympics, the world's largest youth-led tech-conference, placing ~150 teenagers in tech companies like P&G, GE Aerospace, 5/3, and many more.",
  video: { id: "ZD2j0K_2HJM", embedUrl: "https://www.youtube.com/embed/ZD2j0K_2HJM?si=S-6VmwSx2w_Zw5rU" },
  images: [
    { src: "/images/interalliance/3.gif", alt: "Working on equipment during a visit" },
    { src: "/images/interalliance/4.jpg", alt: "The INTERalliance leadership council on stage in a lecture hall" },
    { src: "/images/interalliance/2.jpg", alt: "A group posing in front of a jet engine" },
  ],
};

// In the games folder, but laid out like INTERALLIANCE.md.
// Pictures are from the repo's README, shrunk for the web; the originals are in media/freeze-feds.
const FREEZE_FEDS: StoryContent = {
  title: "The Freeze Feds",
  date: "11/22/26",
  description: "a freeze-themed, Find-Mii CV game made for Hack Club Snowglobe in SF (an all-girls high school hackathon)",
  clip: { src: "/videos/freeze-feds-demo.mp4", alt: "The Freeze Feds gameplay" },
  images: [
    { src: "/images/freeze-feds/1.jpg", alt: "Hackers working on laptops at the Snowglobe hackathon" },
    { src: "/images/freeze-feds/2.jpg", alt: "Two laptops running The Freeze Feds" },
    { src: "/images/freeze-feds/3.jpg", alt: "The hackathon room, with a speaker in a Santa hat at the front" },
  ],
  links: [
    { label: "play", href: "https://the-freeze-feds.vercel.app" },
    { label: "repo", href: "https://github.com/emilyahmad/the-freeze-feds" },
  ],
};

// Software projects use the same layout as the games.
const SWIFT_SECURE: Game = {
  title: "SwiftSecure",
  date: "4/8/25",
  description:
    "won the [2024 Congressional App Challenge](https://www.congressionalappchallenge.us/24-oh10/), gamified digital security for kids",
  youtubeId: "a5pxbB9O51g",
  embedUrl: "https://www.youtube.com/embed/a5pxbB9O51g?si=KRrZFG33Mnk-8RbJ",
  alt: "SwiftSecure demo video",
};

// Photos are from the linked post; the originals are in media/weed-detector.
const WEED_DETECTOR: SlideshowContent = {
  title: "Weed Detector",
  date: "6/12/26",
  description: "Spent 2 weeks building a Weed Detector @ Ohio Supercomputer Center with the ICICLE Institute",
  images: [1, 2, 3].map((n) => `/images/weed-detector/${n}.jpg`),
  alt: "Weed Detector at the Ohio Supercomputer Center",
  links: [{ label: "post", href: "https://www.linkedin.com/feed/update/urn:li:activity:7471943633156497408/" }],
};
const BREAST_CANCER: Game = {
  title: "Breast Cancer Detection",
  date: "3/15/25",
  description: "an early-detection breast cancer model, won Ohio Science Day Science Fairs",
  youtubeId: "UbXIgqeYCh4",
  embedUrl: "https://www.youtube.com/embed/UbXIgqeYCh4?si=xb3PdLijfSPW8Vjb",
  alt: "Breast cancer detection demo video",
  sideImage: { src: "/images/science-fair.jpg", alt: "Standing beside the breast cancer detection science fair poster" },
};

const T4OHIO: Game = {
  title: "T4OHIO",
  date: "4/18/26",
  description: "website I made for my local boba tea shop",
  // From the repo's README; the originals are in media/t4ohio.
  screenshots: [
    { src: "/images/t4ohio/review.png", alt: "T4 website on a phone: reviews" },
    { src: "/images/t4ohio/philo.png", alt: "T4 website on a phone: philosophy page" },
    { src: "/images/t4ohio/menu.png", alt: "T4 website on a phone: menu" },
    { src: "/images/t4ohio/menu-item.png", alt: "T4 website on a phone: customizing a drink" },
  ],
  alt: "T4OHIO website screenshots",
  links: [{ label: "repo", href: "https://github.com/emilyahmad/T4OHIO" }],
};

// The clip and photos are from the linked post; the originals are in media/perfect-planner.
// Each phones image is four phone screenshots side by side (from the repo's screenshots); the originals are in media/city-scraper.
const CITY_SCRAPER: StoryContent = {
  title: "City Scraper",
  date: "10/26/26",
  description: "an event-discovery app",
  video: { id: "IEIi_-E4XUI", embedUrl: "https://www.youtube.com/embed/IEIi_-E4XUI?si=EfrX_SpkHYl_vNjv" },
  images: [],
  phones: [
    { src: "/images/city-scraper/phones-1.png", alt: "City Scraper's loading screen, event map, event details and pinned events" },
    { src: "/images/city-scraper/phones-2.png", alt: "City Scraper's settings, location, availability and interests screens" },
  ],
};

const PERFECT_PLANNER: StoryContent = {
  title: "perfect planner",
  date: "8/29/26",
  description: '"perfect day" AI trip planner for Hack Club Sunbeam NYC (an all-girls high school hackathon)',
  clip: { src: "/videos/perfect-planner.mp4", alt: "Perfect Planner demo" },
  images: [
    { src: "/images/perfect-planner/1.jpg", alt: "Perfect Planner at Hack Club Sunbeam, first photo" },
    { src: "/images/perfect-planner/2.jpg", alt: "Perfect Planner at Hack Club Sunbeam, second photo" },
  ],
  links: [
    { label: "demo", href: "https://sunbeamperfectday.vercel.app" },
    { label: "repo", href: "https://github.com/emilyahmad/perfect-planner" },
    { label: "post", href: "https://x.com/ti84plusbaby/status/2093892288682348714?a=lW2mYZojQxXBdhgawCU&s=20" },
  ],
};

// The games from games.ts, shown in projects/games.
const gameFiles = games.map((game, i) => ({ name: GAME_NAMES[i] ?? game.title, game }));

const desktop: FolderItem = {
  name: "click-me",
  children: [
    { name: "README.md", text: README, corner: { src: "/images/me.png", alt: "Emily wearing a tiara" }, logos: SKILLS },
    { name: "WORK.md", text: WORK },
    {
      name: "projects",
      children: [
        { name: "INTERALLIANCE.md", story: INTERALLIANCE },
        { name: "CODE_CLUB.md", slideshow: CODE_CLUB },
        {
          name: "hardware",
          pink: true,
          children: [
            ...projects["/projects/hardware"].map((project, i) => ({ name: HARDWARE_NAMES[i] ?? project.caption, project })),
            { name: "homeostasis.ino", story: HOMEOSTASIS },
          ],
        },
        {
          name: "games",
          pink: true,
          children: [
            ...gameFiles,
            { name: "freeze-feds.jsx", story: FREEZE_FEDS },
          ],
        },
        {
          name: "software",
          pink: true,
          children: [
            { name: "swift-secure.html", game: SWIFT_SECURE },
            { name: "breast_cancer_detection.py", game: BREAST_CANCER },
            { name: "t4ohio.jsx", game: T4OHIO },
            { name: "weed_detector.py", slideshow: WEED_DETECTOR },
            { name: "city-scraper.jsx", story: CITY_SCRAPER },
            { name: "perfect-planner.jsx", story: PERFECT_PLANNER },
          ],
        },
      ],
    },
    { name: "adventures", children: [], pink: true },
  ],
};

/** An item's date as a number, for sorting. Items without one count as oldest. */
function time(item: Item) {
  const date = "game" in item ? item.game.date : "project" in item ? item.project.date : "story" in item ? item.story.date : "slideshow" in item ? item.slideshow.date : undefined;
  if (!date) return 0;
  // A range of years, like 2025-2026, counts as the start of its last year.
  if (!date.includes("/")) return new Date(Number(date.slice(-4)), 0).getTime();
  const [month, day, year] = date.split("/").map(Number);
  return new Date(2000 + year, month - 1, day).getTime();
}

/** Newest first, in this folder and those inside it. Items without a date stay in the order written above. */
function byRecency(folder: FolderItem): FolderItem {
  const children = folder.children.map((item) => ("children" in item ? byRecency(item) : item));
  return { ...folder, children: children.sort((a, b) => time(b) - time(a)) };
}

/** The order of the folders inside projects; the files after them are in LAST_IN_PROJECTS. */
const PROJECT_FOLDERS = ["software", "games", "hardware"];
const LAST_IN_PROJECTS = ["INTERALLIANCE.md", "CODE_CLUB.md"];

function projectsInOrder(folder: FolderItem): FolderItem {
  if (folder.name !== "projects") return folder;
  const named = (names: string[]) => names.flatMap((name) => folder.children.filter((item) => item.name === name));
  const placed = [...named(PROJECT_FOLDERS), ...named(LAST_IN_PROJECTS)];
  const others = folder.children.filter((item) => !placed.includes(item));
  return { ...folder, children: [...named(PROJECT_FOLDERS), ...others, ...named(LAST_IN_PROJECTS)] };
}

// click-me itself keeps the order written above; only the folders inside it are sorted.
export const root: FolderItem = {
  ...desktop,
  children: desktop.children.map((item) => ("children" in item ? projectsInOrder(byRecency(item)) : item)),
};

/** Files that are in no folder, but can still be opened by a [words](file:name) link. */
export const hiddenFiles: FileItem[] = [{ name: "NCWIT.md", slideshow: NCWIT }];
