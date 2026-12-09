import { useEffect, useState } from "react";
import type { Route } from "./+types/home";
import { DesktopIcon } from "../components/DesktopIcon";
import { FileWindow } from "../components/FileWindow";
import { FinderWindow } from "../components/FinderWindow";
import { root, type FileItem, type FolderItem } from "../data/files";
import { playBye, playFolder, playHi, playPaper } from "../sounds";

export function meta({}: Route.MetaArgs) {
  return [{ title: "Emily Ahmad" }];
}

export default function Home() {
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
