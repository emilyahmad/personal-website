import { YouTubeVideo } from "./GamePanel";

export type StoryContent = {
  title: string;
  description: string;
  video: { id: string; embedUrl: string };
  images: { src: string; alt: string }[];
};

/** A video with a row of same-sized photos below it, then a title and description. */
export function Story({ title, description, video, images }: StoryContent) {
  return (
    <article className="mx-auto flex max-w-[min(32rem,max(18rem,100svh))] flex-col items-center p-5 text-center">
      <div className="w-full">
        <YouTubeVideo id={video.id} embedUrl={video.embedUrl} title={title} />
      </div>
      {/* Each photo is cropped to the same shape, so all three match. */}
      <div className="mt-2 grid w-full grid-cols-3 gap-2">
        {images.map(({ src, alt }) => (
          <img key={src} src={src} alt={alt} className="aspect-[4/3] w-full object-cover" />
        ))}
      </div>
      <h2 className="mt-4 text-base">{title}</h2>
      <p className="mt-2 text-sm">{description}</p>
    </article>
  );
}
