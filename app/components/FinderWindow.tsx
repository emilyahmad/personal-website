import { useState } from "react";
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
        onClick={() => setSelected(null)}
        className="grid flex-1 grid-cols-3 content-start items-start gap-x-1 gap-y-4 overflow-auto p-2 sm:grid-cols-[repeat(auto-fill,8.5rem)] sm:p-5"
      >
        {folder.children.map((item) => (
          <DesktopIcon
            // The folder is part of the key so a dragged icon's position doesn't carry to another folder.
            key={`${folder.name}/${item.name}`}
            label={item.name}
            date={"game" in item ? item.game.date : "project" in item ? item.project.date : undefined}
            file={!("children" in item)}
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
