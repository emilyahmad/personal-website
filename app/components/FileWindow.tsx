import { useRef } from "react";
import type { FileItem, FolderItem } from "../data/files";
import { BouncingLogos } from "./BouncingLogos";
import { GamePanel } from "./GamePanel";
import { linked } from "./linked";
import { playBye, playHi } from "../sounds";
import { ProjectCard } from "./ProjectCard";
import { Slideshow } from "./Slideshow";
import { Story } from "./Story";
import { Window, type WindowProps } from "./Window";

/** An opened file: a 3D board, a game, or a text file. */
export function FileWindow({
  file,
  start,
  onOpenFolder,
  onOpenFile,
  ...windowProps
}: WindowProps & {
  file: FileItem;
  start: number;
  onOpenFolder: (folder: FolderItem) => void;
  onOpenFile: (files: FileItem[]) => void;
}) {
  // The first press on the README's picture says hi; any after that say bye and go to a surprise.
  const pressed = useRef(false);
  function pressPicture(e: React.MouseEvent<HTMLButtonElement>) {
    // One shake, like the repeating one, with "click me" showing during it.
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const timing = { duration: 400, easing: "ease-in-out" };
      e.currentTarget.animate({ rotate: ["0deg", "-3deg", "3deg", "-3deg", "3deg", "0deg"] }, timing);
      e.currentTarget.querySelector("svg")?.animate({ opacity: [1, 1] }, timing);
    }
    if (pressed.current) {
      playBye();
      window.open("https://www.youtube.com/watch?v=dQw4w9WgXcQ&list=RDdQw4w9WgXcQ&start_radio=1", "_blank", "noopener");
    } else playHi();
    pressed.current = true;
  }

  return (
    // Boards and slideshows have a picture that fills the window's height, so those keep a fixed size.
    <Window {...windowProps} title={file.name} start={start} fit={!("project" in file || "slideshow" in file || "corner" in file)}
      tall={"corner" in file}
    >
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
          // On wider screens the picture sits in the corner behind the text, so it takes no room; on phones it goes under the text.
          // The README gives an age and a school email, so search engines are asked not to quote it.
          <div data-nosnippet={file.name === "README.md" || undefined} className="relative isolate flex min-h-full flex-col overflow-hidden">
            {file.corner && (
              <button
                type="button"
                onClick={pressPicture}
                // Tucked past the corner, so the photo's cut-off edges stay out of sight while it tilts.
                className="absolute z-[1] -right-3 -bottom-3 w-56 max-sm:static max-sm:order-2 max-sm:-mr-3 max-sm:-mb-3 max-sm:self-end origin-bottom cursor-pointer motion-safe:animate-jiggle sm:w-72"
              >
                <img src={file.corner.src} alt={file.corner.alt} className="block w-full" />
                {/* "click me" bent along the left of the head; the numbers are pixels of the original 1341x1005 photo. */}
                <svg viewBox="0 0 1341 1005" className="absolute inset-0 size-full overflow-visible motion-safe:animate-with-jiggle">
                  <path id="around-head" d="M 255 640 C 215 390 285 190 480 50" fill="none" />
                  <text className="fill-link font-mono" fontSize="70">
                    <textPath href="#around-head" startOffset="50%" textAnchor="middle">
                      click me
                    </textPath>
                  </text>
                </svg>
              </button>
            )}
            <pre className="relative z-[2] p-5 font-mono text-sm whitespace-pre-wrap [text-shadow:0_0_4px_#1e1e1e]">
              {linked(file.text, onOpenFolder, onOpenFile)}
            </pre>
            {file.logos && (
              // Fills what's left of the window under the text. Stacking, back to front: logos, picture, text.
              <div className="relative z-0 min-h-36 flex-1">
                <BouncingLogos logos={file.logos} className="absolute bottom-0 left-0 h-3/4 w-3/4 max-sm:h-full max-sm:w-full" />
              </div>
            )}
          </div>
        )}
      </div>
    </Window>
  );
}
