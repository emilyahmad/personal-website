import { useEffect, useState } from "react";

export type SlideshowContent = { title: string; description: string; images: string[]; alt: string };

/** Photos that fade from one to the next, with a title and description underneath. */
export function Slideshow({ title, description, images, alt }: SlideshowContent) {
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => setCurrent((i) => (i + 1) % images.length), 1500);
    return () => clearInterval(timer);
  }, [images.length]);

  return (
    <article className="mx-auto flex h-full max-w-lg flex-col items-center p-5 text-center">
      {/* The photos are stacked in one box and only the current one is visible. */}
      <div className="relative min-h-40 w-full flex-1">
        {images.map((src, i) => (
          <img
            key={src}
            src={src}
            alt={`${alt}, photo ${i + 1} of ${images.length}`}
            aria-hidden={i !== current}
            className={`absolute inset-0 h-full w-full object-contain transition-opacity duration-300 ${
              i === current ? "opacity-100" : "opacity-0"
            }`}
          />
        ))}
      </div>
      <h2 className="mt-4 text-base">{title}</h2>
      <p className="mt-2 text-sm">{description}</p>
    </article>
  );
}
