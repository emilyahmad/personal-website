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
          <pre className="p-5 font-mono text-sm whitespace-pre-wrap">{linked(file.text, onOpenFolder)}</pre>
        )}
      </div>
    </Window>
  );
}
