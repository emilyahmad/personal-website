import { YouTubeVideo } from "./GamePanel";

export type StoryContent = {
  title: string;
  /** Shown under the file name in its folder, as month/day/year. */
  date?: string;
  description: string;
  /** The large picture at the top: a YouTube video, an image, or a silent clip that loops like a GIF. */
  clip?: { src: string; alt: string };
  video?: { id: string; embedUrl: string };
  image?: { src: string; alt: string };
  images: { src: string; alt: string }[];
  links?: { label: string; href: string }[];
};

/** A video, image or clip with a row of same-sized photos below it, then a title and description. */
export function Story({ title, description, video, image, clip, images, links }: StoryContent) {
  return (
    <article className="mx-auto flex max-w-[min(32rem,max(18rem,100svh))] flex-col items-center p-5 text-center">
      <div className="w-full">
        {video && <YouTubeVideo id={video.id} embedUrl={video.embedUrl} title={title} />}
        {clip && <video src={clip.src} aria-label={clip.alt} autoPlay muted loop playsInline className="block h-auto w-full" />}
        {image && <img src={image.src} alt={image.alt} className="block h-auto w-full" />}
      </div>
      {/* Each photo is cropped to the same shape, so they all match and together span the width above. */}
      <div className={`mt-2 grid w-full gap-2 ${images.length === 2 ? "grid-cols-2" : "grid-cols-3"}`}>
        {images.map(({ src, alt }) => (
          <img key={src} src={src} alt={alt} className="aspect-[4/3] w-full object-cover" />
        ))}
      </div>
      <h2 className="mt-4 text-base">{title}</h2>
      <p className="mt-2 text-sm">{description}</p>
      {links && (
        <p className="mt-3 flex justify-center gap-6 text-sm">
          {links.map((link) => (
            <a
              key={link.href}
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
