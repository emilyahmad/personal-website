import { useEffect, useRef, useState } from "react";
import type { Route } from "./+types/home";
import { DesktopIcon } from "../components/DesktopIcon";
import { FileWindow } from "../components/FileWindow";
import { FinderWindow } from "../components/FinderWindow";
import { PageText } from "../components/PageText";
import { root, type FileItem, type FolderItem } from "../data/files";
import { HOME_DESCRIPTION, HOME_TITLE, pageAt, pages, SITE_URL } from "../data/pages";
import { playBye, playFolder, playHi, playPaper } from "../sounds";

// Tells search engines who the site is about, and which other profiles are the same person.
const PERSON = {
  "@context": "https://schema.org",
  "@type": "ProfilePage",
  mainEntity: {
    "@type": "Person",
    name: "Emily Ahmad",
    url: SITE_URL,
    image: `${SITE_URL}/images/me.png`,
    description: HOME_DESCRIPTION,
    jobTitle: "Developer",
    address: { "@type": "PostalAddress", addressLocality: "New York", addressRegion: "NY", addressCountry: "US" },
    award: ["Congressional App Challenge 2024", "NCWIT Aspirations in Computing"],
    sameAs: [
      "https://github.com/emilyahmad",
      "https://www.linkedin.com/in/emily-ahmad",
      "https://www.youtube.com/@emoolies",
      "https://x.com/ti84plusbaby",
      "https://emilyahmad.itch.io",
    ],
  },
};

/** The title, description and link preview for the homepage or a file's own page. */
export function meta({ params }: Route.MetaArgs) {
  const page = pageAt(params["*"] ?? "");
  const title = page?.title ?? HOME_TITLE;
  const description = page?.description ?? HOME_DESCRIPTION;
  const url = `${SITE_URL}${page?.path ?? "/"}`;
  const image = `${SITE_URL}${page?.image ?? "/images/preview.jpg"}`;
  return [
    { title },
    { name: "description", content: description },
    { tagName: "link", rel: "canonical", href: url },
    { property: "og:type", content: "website" },
    { property: "og:site_name", content: "Emily Ahmad" },
    { property: "og:title", content: title },
    { property: "og:description", content: description },
    { property: "og:url", content: url },
    { property: "og:image", content: image },
    { name: "twitter:card", content: "summary_large_image" },
    { name: "twitter:creator", content: "@ti84plusbaby" },
    ...(page ? [] : [{ "script:ld+json": PERSON }]),
  ];
}

export default function Home({ params }: Route.ComponentProps) {
  const page = pageAt(params["*"] ?? "");
  const [selected, setSelected] = useState(false);
  // The open windows. "finder" is the main folder window; a folder opened from a link gets its own
  // "folder:name" window; the rest are file names. z is the stacking order.
  const [windows, setWindows] = useState<{ id: string; file?: FileItem; folder?: FolderItem; z: number }[]>([]);
  const top = Math.max(0, ...windows.map((w) => w.z));

  /** Opens a window, or brings it to the front if it's already open. */
  function show(id: string, { file, folder, silent }: { file?: FileItem; folder?: FolderItem; silent?: boolean } = {}) {
    // Files rustle like paper when opened (not when an open window is just clicked to bring it forward).
    // The README says hi instead.
    if (file && !silent) (id === "README.md" ? playHi : playPaper)();
    setWindows((all) => {
      const z = Math.max(0, ...all.map((w) => w.z)) + 1;
      return all.some((w) => w.id === id)
        ? all.map((w) => (w.id === id ? { ...w, z } : w))
        : [...all, { id, file, folder, z }];
    });
  }

  /** Opens several files in order, so the last is in front, with the paper sound once. */
  function showFiles(files: FileItem[]) {
    files.forEach((file, i) => show(file.name, { file, silent: i > 0 }));
  }

  function showFolderWindow(folder: FolderItem) {
    playFolder();
    show(`folder:${folder.name}`, { folder });
  }

  // A file's own URL opens its window. No sound: browsers block it until the visitor has clicked.
  useEffect(() => {
    if (!page) return;
    const { item } = page;
    if ("children" in item) show(`folder:${item.name}`, { folder: item });
    else show(item.name, { file: item, silent: true });
  }, []);

  // The address bar follows the front window, so copying it shares that file.
  const front = windows.find((w) => w.z === top)?.id;
  const started = useRef(false);
  useEffect(() => {
    // On arrival the address is already right.
    if (!started.current && !front) return;
    started.current = true;
    const match = pages.find((p) => ("children" in p.item ? `folder:${p.item.name}` : p.item.name) === front);
    window.history.replaceState(window.history.state, "", match?.path ?? "/");
    document.title = match?.title ?? HOME_TITLE;
  }, [front]);

  // With no window open, an arrow key selects the desktop folder, and Enter or Cmd+O then opens it.
  const bare = windows.length === 0;
  useEffect(() => {
    if (!bare) return;
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "o" && selected) {
        e.preventDefault(); // Otherwise the browser asks for a file to open.
        playFolder();
        show("finder");
        return;
      }
      if (!e.key.startsWith("Arrow") || e.metaKey || e.ctrlKey || e.altKey) return;
      setSelected(true);
      document.querySelector<HTMLButtonElement>("main > button")?.focus();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [bare, selected]);

  return (
    // The desktop: plain dark brown.
    <main
      onClick={() => setSelected(false)}
      className="relative flex min-h-svh overflow-hidden items-center justify-center bg-desktop"
    >
      <PageText page={page} />
      <DesktopIcon
        label="click-me"
        onDesktop
        selected={selected}
        onSelect={() => setSelected(true)}
        onOpen={() => {
          playFolder();
          show("finder");
        }}
        onOpenInNewWindow={() => showFolderWindow(root)}
      />
      {windows.map(({ id, file, folder, z }, i) => {
        const props = {
          z,
          active: z === top,
          onFocus: () => z !== top && show(id),
          onClose: () => {
            if (id === "README.md") playBye();
            setWindows((all) => all.filter((w) => w.id !== id));
          },
        };
        return file ? (
          <FileWindow
            key={id}
            file={file}
            start={i * 24}
            onOpenFolder={showFolderWindow}
            onOpenFile={showFiles}
            {...props}
          />
        ) : (
          <FinderWindow
            key={id}
            initial={folder}
            start={folder ? i * 24 : 0}
            onOpenFile={(opened) => show(opened.name, { file: opened })}
            onOpenFolderWindow={showFolderWindow}
            {...props}
          />
        );
      })}
    </main>
  );
}
