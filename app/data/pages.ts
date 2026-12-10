import { hiddenFiles, root, type FileItem, type Item } from "./files";

/** The live address, used wherever search engines need a full URL. */
export const SITE_URL = "https://www.emoolie.com";
export const HOME_TITLE = "Emily Ahmad | software, games & hardware projects";
// What shows under the title in search results and link previews. Keep it around 160 characters.
export const HOME_DESCRIPTION =
  "Developer in NYC building software, games and hardware. Interned at Air Force Research Laboratory and GE Aerospace. Congressional App Challenge winner.";

/** A file or folder that has its own URL. */
export type Page = { path: string; item: Item; heading: string; title: string; description: string; image?: string };

// Files whose URL or heading shouldn't come straight from their name, and text files, which need a description written for them.
const CUSTOM: Record<string, { slug?: string; heading?: string; description?: string }> = {
  "README.md": { slug: "about", heading: "About Emily Ahmad", description: HOME_DESCRIPTION },
  "WORK.md": {
    heading: "Work experience",
    description:
      "Emily Ahmad's work: XAI research at AIMI, and internships at Air Force Research Laboratory, Paradigm CyberVentures, CareSource and GE Aerospace.",
  },
  projects: { heading: "Projects", description: "Software, games and hardware built by Emily Ahmad." },
  software: { heading: "Software projects", description: "Apps, websites and machine learning projects by Emily Ahmad." },
  games: { heading: "Games", description: "Games made by Emily Ahmad." },
  hardware: { heading: "Hardware projects", description: "Circuit boards and hardware projects by Emily Ahmad." },
};

/** Removes the [words](target) link syntax, leaving the words. */
export const plain = (text: string) => text.replace(/\[([^\]]+)\]\([^)]+\)/g, "$1");

const slug = (name: string) => CUSTOM[name]?.slug ?? name.replace(/\.[a-z0-9]+$/i, "").toLowerCase().replaceAll("_", "-");

function page(item: Item, path: string): Page {
  const content = "game" in item ? item.game : "story" in item ? item.story : "slideshow" in item ? item.slideshow : undefined;
  const heading = CUSTOM[item.name]?.heading ?? ("project" in item ? item.project.caption : (content?.title ?? item.name));
  const about = "project" in item ? item.project.caption : content?.description ? plain(content.description) : undefined;
  // Link previews can't use every format, so only JPEGs; other pages get the default picture.
  const image =
    "slideshow" in item ? item.slideshow.images[0] : "story" in item ? item.story.images.find((i) => i.src.endsWith(".jpg"))?.src : undefined;
  return {
    path,
    item,
    heading,
    title: `${heading} | Emily Ahmad`,
    description: CUSTOM[item.name]?.description ?? (about ? `${about.replace(/\.$/, "")}. By Emily Ahmad.` : `${heading}, from Emily Ahmad.`),
    image,
  };
}

function walk(items: Item[], parent: string): Page[] {
  return items.flatMap((item) => {
    const path = `${parent}/${slug(item.name)}`;
    return [page(item, path), ...("children" in item ? walk(item.children, path) : [])];
  });
}

/** Every page besides the homepage. */
export const pages: Page[] = [...walk(root.children, ""), ...walk(hiddenFiles, "")];

export const pageAt = (path: string) => pages.find((p) => p.path === `/${path.replace(/^\/|\/$/g, "")}`);

export const fileNamed = (name: string) => pages.find((p) => p.item.name === name && !("children" in p.item)) as (Page & { item: FileItem }) | undefined;
