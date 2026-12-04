import type { Project } from "../data/projects";
import { ModelViewer } from "./ModelViewer";

/**
 * One project, like design-references/mockups/project-navbar-dr.png: the model, with a centered caption and links
 * underneath.
 */
export function ProjectCard({ project }: { project: Project }) {
  return (
    <figure className="flex flex-col items-center text-center">
      {/* Model; drag to turn it. aspect-[...] sets its box (width/height), which the model fits itself into. */}
      {project.model && (
        <ModelViewer src={project.model} alt={project.alt} distance={project.modelDistance} className="block aspect-square w-full" />
      )}
      <figcaption className="mt-2 text-sm sm:text-base">
        <p className="mx-auto max-w-[24ch]">{project.caption}</p>
        <p className="mt-2 flex justify-center gap-6 text-xs sm:text-sm">
          {project.links.map((link) => (
            <a key={link.href} href={link.href} target="_blank" rel="noreferrer" className="underline">
              {link.label}
            </a>
          ))}
        </p>
      </figcaption>
    </figure>
  );
}

/** A row of project cards, three across on wider screens and stacked on phones. */
export function ProjectGrid({ projects }: { projects: Project[] }) {
  return (
    <div className="grid grid-cols-1 gap-10 sm:grid-cols-3">
      {projects.map((project) => (
        <ProjectCard key={project.caption} project={project} />
      ))}
    </div>
  );
}
