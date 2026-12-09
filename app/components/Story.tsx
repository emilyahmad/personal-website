import { useEffect, useRef } from "react";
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
  /** Images of phone screenshots, shown in full (not cropped) as one line that slides past, under the picture or the photos. */
  phones?: { src: string; alt: string }[];
  links?: { label: string; href: string }[];
};

/** A video, image or clip with a row of same-sized photos below it, then a title and description. */
export function Story({ title, description, video, image, clip, images, phones, links }: StoryContent) {
  // Some phones leave a muted autoplay video paused (low power mode, or the window opening over it), so ask it to play.
  const clipRef = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    clipRef.current?.play().catch(() => {});
  }, [clip?.src]);

  return (
    <article className="mx-auto flex max-w-[min(32rem,max(18rem,100svh))] flex-col items-center p-5 text-center">
      <div className="w-full">
        {video && <YouTubeVideo id={video.id} embedUrl={video.embedUrl} title={title} />}
        {clip && <video ref={clipRef} src={clip.src} aria-label={clip.alt} autoPlay muted loop playsInline className="block h-auto w-full" />}
        {image && <img src={image.src} alt={image.alt} className="block h-auto w-full" />}
      </div>
      {/* Each photo is cropped to the same shape, so they all match and together span the width above. */}
      {images.length > 0 && <div className={`mt-2 grid w-full gap-2 ${images.length === 2 ? "grid-cols-2" : "grid-cols-3"}`}>
        {images.map(({ src, alt }) => (
          <img key={src} src={src} alt={alt} className="aspect-[4/3] w-full object-cover" />
        ))}
      </div>}
      {phones && (
        // One line of phones sliding past, fading out at both edges. with reduced motion it's a row to scroll.
        <div className="mt-2 w-full overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_15%,black_85%,transparent)] motion-reduce:overflow-x-auto motion-reduce:[mask-image:none]">
          <div className="flex w-max animate-marquee motion-reduce:animate-none">
            {[0, 1].map((copy) => (
              <div key={copy} aria-hidden={copy === 1 || undefined} className={`flex gap-2 pr-2 ${copy === 1 ? "motion-reduce:hidden" : ""}`}>
                {phones.map(({ src, alt }) => (
                  <img key={src} src={src} alt={copy === 0 ? alt : ""} width={1000} height={483} className="block h-40 w-auto max-w-none shrink-0" />
                ))}
              </div>
            ))}
          </div>
        </div>
      )}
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
