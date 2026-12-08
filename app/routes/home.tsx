import { useState } from "react";
import type { Route } from "./+types/home";
import { DesktopIcon } from "../components/DesktopIcon";
import { FileWindow } from "../components/FileWindow";
import { FinderWindow } from "../components/FinderWindow";
import { root, type FileItem, type FolderItem } from "../data/files";
import { playFolder, playPaper } from "../sounds";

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
  function show(id: string, { file, folder }: { file?: FileItem; folder?: FolderItem } = {}) {
    // Files rustle like paper when opened (not when an open window is just clicked to bring it forward).
    if (file) playPaper();
    setWindows((all) => {
      const z = Math.max(0, ...all.map((w) => w.z)) + 1;
      return all.some((w) => w.id === id)
        ? all.map((w) => (w.id === id ? { ...w, z } : w))
        : [...all, { id, file, folder, z }];
    });
  }

  function showFolderWindow(folder: FolderItem) {
    playFolder();
    show(`folder:${folder.name}`, { folder });
  }

  return (
    // The desktop: plain dark gray.
    <main
      onClick={() => setSelected(false)}
      className="relative flex min-h-svh overflow-hidden items-center justify-center bg-[#2b2b2b]"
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
          onClose: () => setWindows((all) => all.filter((w) => w.id !== id)),
        };
        return file ? (
          <FileWindow
            key={id}
            file={file}
            start={i * 24}
            onOpenFolder={showFolderWindow}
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
