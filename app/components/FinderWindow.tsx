import { useEffect, useRef, useState } from "react";
import { root, type FileItem, type FolderItem, type Item } from "../data/files";
import { playFolder } from "../sounds";
import { DesktopIcon } from "./DesktopIcon";
import { Window, type WindowProps } from "./Window";

/**
 * A Finder window. Folders open inside it, with back and forward arrows; files open in their own window.
 */
export function FinderWindow({
  initial = root,
  start,
  onOpenFile,
  onOpenFolderWindow,
  ...windowProps
}: WindowProps & {
  initial?: FolderItem;
  start?: number;
  onOpenFile: (file: FileItem) => void;
  onOpenFolderWindow: (folder: FolderItem) => void;
}) {
  const [history, setHistory] = useState<FolderItem[]>([initial]);
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const folder = history[index];

  function go(to: number) {
    setIndex(to);
    setSelected(null);
  }

  function open(item: Item) {
    if (!("children" in item)) return onOpenFile(item);
    playFolder();
    setHistory([...history.slice(0, index + 1), item]);
    go(index + 1);
  }

  // Keys for the front window, as in Finder: arrows move the selection, Enter, Cmd+O or Cmd+Down opens it,
  // Cmd+Left or Cmd+Up goes back, Cmd+Right goes forward. (Ctrl works as Cmd off a Mac.)
  const grid = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!windowProps.active) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.altKey || e.shiftKey) return;
      const at = folder.children.findIndex((item) => item.name === selected);
      const command = e.metaKey || e.ctrlKey;
      if (command && (e.key === "ArrowLeft" || e.key === "ArrowUp")) {
        e.preventDefault(); // Otherwise the browser leaves the page.
        if (index > 0) go(index - 1);
      } else if (command && e.key === "ArrowRight") {
        e.preventDefault();
        if (index < history.length - 1) go(index + 1);
      } else if ((command && (e.key === "ArrowDown" || e.key.toLowerCase() === "o")) || (e.key === "Enter" && !(e.target as Element).closest("button, a"))) {
        // A focused button handles its own Enter.
        e.preventDefault();
        if (at >= 0) open(folder.children[at]);
      } else if (!command && e.key.startsWith("Arrow") && grid.current && folder.children.length) {
        e.preventDefault();
        const columns = getComputedStyle(grid.current).gridTemplateColumns.split(" ").length;
        const step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -columns, ArrowDown: columns }[e.key] ?? 0;
        let to = at < 0 ? 0 : at + step;
        if (to < 0 || to >= folder.children.length) to = at;
        setSelected(folder.children[to].name);
        grid.current.querySelectorAll("button")[to].focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const arrow = "px-1.5 text-xl leading-none text-neutral-300 disabled:text-neutral-600";

  return (
    <Window
      {...windowProps}
      start={start}
      short
      title={folder.name}
      toolbar={
        <>
          <button type="button" aria-label="Back" disabled={index === 0} onClick={() => go(index - 1)} className={arrow}>
            ‹
          </button>
          <button
            type="button"
            aria-label="Forward"
            disabled={index === history.length - 1}
            onClick={() => go(index + 1)}
            className={arrow}
          >
            ›
          </button>
        </>
      }
    >
      {/* Like Finder's icon view: equal columns, with icons lined up along the top of each row. */}
      <div
        ref={grid}
        onClick={() => setSelected(null)}
        className="grid flex-1 grid-cols-3 content-start items-start gap-x-1 gap-y-4 overflow-auto p-2 sm:grid-cols-[repeat(auto-fill,8.5rem)] sm:p-5"
      >
        {folder.children.map((item) => (
          <DesktopIcon
            // The folder is part of the key so a dragged icon's position doesn't carry to another folder.
            key={`${folder.name}/${item.name}`}
            label={item.name}
            date={"game" in item ? item.game.date : "project" in item ? item.project.date : "story" in item ? item.story.date : "slideshow" in item ? item.slideshow.date : undefined}
            file={!("children" in item)}
            pink={"children" in item && item.pink}
            selected={selected === item.name}
            onSelect={() => setSelected(item.name)}
            onOpen={() => open(item)}
            onOpenInNewWindow={"children" in item ? () => onOpenFolderWindow(item) : undefined}
          />
        ))}
      </div>
    </Window>
  );
}
