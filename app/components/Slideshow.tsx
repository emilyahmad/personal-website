import { useEffect, useState } from "react";

export type SlideshowContent = {
  title: string;
  description?: string;
  images: string[];
  alt: string;
  /** Cropped versions to use on phones instead, keyed by the image they replace. */
  phoneCrops?: Record<string, string>;
  /** Shown under the file name in its folder, as month/day/year. */
  date?: string;
  links?: { label: string; href: string }[];
};

/** Photos that fade from one to the next (or on a click), with a title and description underneath. */
export function Slideshow({ title, description, images, alt, links, phoneCrops }: SlideshowContent) {
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    // Restarts after every change, so a photo clicked to is shown for the full time.
    const timer = setTimeout(() => setCurrent((current + 1) % images.length), 1500);
    return () => clearTimeout(timer);
  }, [current, images.length]);

  return (
    <article className="mx-auto flex h-full max-w-lg flex-col items-center p-5 text-center">
      {/* The photos are stacked in one box and only the current one is visible. */}
      <button
        type="button"
        aria-label="Next photo"
        onClick={() => setCurrent((current + 1) % images.length)}
        className="relative min-h-40 w-full flex-1 cursor-pointer select-none max-sm:aspect-[4/3] max-sm:flex-none"
      >
        {images.map((src, i) => (
          <picture key={src}>
            {phoneCrops?.[src] && <source media="(max-width: 639px)" srcSet={phoneCrops[src]} />}
            <img
              src={src}
              alt={`${alt}, photo ${i + 1} of ${images.length}`}
              aria-hidden={i !== current}
              className={`absolute inset-0 h-full w-full object-contain transition-opacity duration-300 ${
                i === current ? "opacity-100" : "opacity-0"
              }`}
            />
          </picture>
        ))}
      </button>
      <h2 className="mt-4 text-base">{title}</h2>
      {description && <p className="mt-2 text-sm">{description}</p>}
      {links && (
        <p className="mt-3 flex justify-center gap-6 text-sm">
          {links.map((link) => (
            <a
              key={link.label}
              href={link.href}
              target="_blank"
              rel="noreferrer"
              className="text-link underline underline-offset-2 hover:text-link-hover"
            >
              {link.label}
            </a>
          ))}
        </p>
      )}
    </article>
  );
}
