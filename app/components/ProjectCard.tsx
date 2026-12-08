import type { Project } from "../data/projects";
import { ModelViewer } from "./ModelViewer";

/**
 * One project, filling its window: the model takes the middle, with a centered caption and links underneath.
 */
export function ProjectCard({ project }: { project: Project }) {
  return (
    <figure className="flex h-full flex-col items-center text-center">
      {/* Model; drag to turn it. It gets all the height the caption leaves, and fits itself into that box. */}
      {project.model && (
        <ModelViewer src={project.model} alt={project.alt} distance={project.modelDistance} className="block min-h-0 w-full flex-1 max-sm:h-[42svh] max-sm:flex-none" />
      )}
      <figcaption className="mt-2 text-sm max-sm:mt-0 sm:text-base">
        <p className="mx-auto max-w-[24ch]">{project.caption}</p>
        <p className="mt-2 flex justify-center gap-6 text-xs sm:text-sm">
          {project.links.map((link) => (
            <a key={link.href} href={link.href} target="_blank" rel="noreferrer" className="text-link underline underline-offset-2 hover:text-link-hover">
              {link.label}
            </a>
          ))}
        </p>
      </figcaption>
    </figure>
  );
}
