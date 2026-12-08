import type { FileItem, FolderItem } from "../data/files";
import { GamePanel } from "./GamePanel";
import { linked } from "./linked";
import { ProjectCard } from "./ProjectCard";
import { Slideshow } from "./Slideshow";
import { Story } from "./Story";
import { Window, type WindowProps } from "./Window";

/** An opened file: a 3D board, a game, or a text file. */
export function FileWindow({
  file,
  start,
  onOpenFolder,
  ...windowProps
}: WindowProps & { file: FileItem; start: number; onOpenFolder: (folder: FolderItem) => void }) {
  return (
    <Window {...windowProps} title={file.name} start={start}>
      <div className="flex-1 overflow-auto font-sans">
        {"project" in file ? (
          <div className="h-full p-4">
            <ProjectCard project={file.project} />
          </div>
        ) : "game" in file ? (
          <GamePanel game={file.game} onOpenFolder={onOpenFolder} />
        ) : "slideshow" in file ? (
          <Slideshow {...file.slideshow} />
        ) : "story" in file ? (
          <Story {...file.story} />
        ) : (
          // The picture sits in the corner behind the text, so it takes no room and shows without scrolling.
          <div className="relative min-h-full">
            {file.corner && (
              <img
                src={file.corner.src}
                alt={file.corner.alt}
                className="pointer-events-none absolute right-0 bottom-0 max-h-full w-56 object-contain object-right-bottom sm:w-72"
              />
            )}
            <pre className="relative p-5 font-mono text-sm whitespace-pre-wrap [text-shadow:0_0_4px_#1e1e1e]">
              {linked(file.text, onOpenFolder)}
            </pre>
          </div>
        )}
      </div>
    </Window>
  );
}
