import { useState } from "react";
import type { Game, Tool } from "../data/games";

/**
 * The tool logos (the official logos as SVGs in public/images/icons/, from Simple Icons), with their names
 * for screen readers. Each SVG is cropped tight to its artwork; width/height are that shape's proportions.
 */
const TOOL_ICONS: Record<Tool, { src: string; alt: string; width: number; height: number }> = {
  godot: { src: "/images/icons/godot.svg", alt: "Made with Godot", width: 24, height: 22.7 },
  blender: { src: "/images/icons/blender.svg", alt: "Made with Blender", width: 24, height: 19.5 },
  unreal: { src: "/images/icons/unrealengine.svg", alt: "Made with Unreal Engine", width: 24, height: 24 },
  gitlab: { src: "/images/icons/gitlab.svg", alt: "Version control with GitLab", width: 24, height: 23.24 },
  figma: { src: "/images/icons/figma.svg", alt: "Designed with Figma", width: 16.685, height: 24 },
};

/**
 * A tool logo, drawn in the panel's text color (the SVG is used as a stencil), so it matches the text on
 * every card. Every logo is the same height and its width follows its shape.
 */
function ToolIcon({ tool }: { tool: Tool }) {
  const { src, alt, width, height } = TOOL_ICONS[tool];
  const mask = `url(${src}) center / contain no-repeat`;
  return (
    <span
      role="img"
      aria-label={alt}
      className="block h-8 bg-current sm:h-[max(1.75rem,3cqw)]"
      style={{ aspectRatio: `${width} / ${height}`, mask, WebkitMask: mask }}
    />
  );
}

/**
 * A YouTube video. With `autoplay` it's the embed right away (muted, looping: browsers only allow autoplay
 * without sound). Without it, only the video's thumbnail and a play button load, and the heavy YouTube embed
 * (about a megabyte of scripts each) loads when the visitor clicks, and then starts playing with sound.
 *
 * youtube-nocookie.com is YouTube's embed without tracking cookies until the video is played. loop needs
 * playlist=<same id>; playsinline stops iPhones going fullscreen. controls=1 keeps the control bar (with its
 * fullscreen button; YouTube can't show fullscreen alone), disablekb turns off keyboard shortcuts,
 * iv_load_policy=3 hides annotations, rel/modestbranding cut related videos and the logo.
 * The thumbnail (hqdefault) has black bars top and bottom; object-cover crops them off.
 */
function YouTubeVideo({ id, title, autoplay }: { id: string; title: string; autoplay: boolean }) {
  const [started, setStarted] = useState(autoplay);
  if (!started) {
    return (
      <button
        type="button"
        onClick={() => setStarted(true)}
        aria-label={`Play video: ${title}`}
        className="group relative block aspect-video w-full cursor-pointer bg-black"
      >
        <img
          src={`https://i.ytimg.com/vi/${id}/hqdefault.jpg`}
          alt=""
          loading="lazy"
          decoding="async"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <span className="absolute top-1/2 left-1/2 flex h-[16%] w-[11%] min-w-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-[22%] bg-[#f00] transition-transform group-hover:scale-110 group-focus-visible:scale-110">
          <span className="ml-[8%] h-[34%] w-[34%] bg-white [clip-path:polygon(0_0,100%_50%,0_100%)]" />
        </span>
      </button>
    );
  }
  return (
    <iframe
      src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&mute=${autoplay ? 1 : 0}&loop=1&playlist=${id}&playsinline=1&controls=1&disablekb=1&iv_load_policy=3&rel=0&modestbranding=1`}
      title={title}
      loading="lazy"
      allow="autoplay; accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen"
      referrerPolicy="strict-origin-when-cross-origin"
      allowFullScreen
      className="block aspect-video w-full border-0"
    />
  );
}

/** Title size on wide screens, in cqw (% of the list's width); the same on every card. */
const TITLE_SIZE = 4;

/**
 * Film grain for a panel's background: an SVG fractal-noise filter, turned to grayscale and mostly transparent,
 * as a data URL so it needs no file. It tiles, and sits on the panel's background color under the content.
 */
const NOISE_IMAGE = `url("data:image/svg+xml,${encodeURIComponent(
  "<svg xmlns='http://www.w3.org/2000/svg' width='200' height='200'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='3' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 0.5  0 0 0 0 0.5  0 0 0 0 0.5  1.5 0 0 0 -0.2'/></filter><rect width='100%' height='100%' filter='url(#n)' opacity='0.06'/></svg>",
)}")`;

/**
 * One game, like design-references/mockups/games-zoomed.png (and games-dr.png): a full-width colored panel
 * with a tilted image or video on one side, and the title, description and links on the other. The image
 * pokes out past the panel's edge: up on the left-hand side, down on the right-hand side.
 *
 * Sizes are in `cqw` (1% of the width of the list of panels, see GameList), so everything scales together
 * and keeps the mockup's proportions at any width; max(...) stops text getting too small on narrow screens.
 * On phones it all stacks, untilted.
 *
 * The image is a YouTube video instead when the game has a `youtubeId`. Colors and font come from the game's
 * data: `font-serif` (Newsreader) by default, or `font-cooper` (Cooper BT) for Chem Lab; both are set up in
 * app/app.css. The font applies to all the text on the card.
 */
export function GamePanel({ game }: { game: Game }) {
  const imageFirst = game.imageSide === "left";
  const lines = game.titleLines ?? [game.title];
  return (
    <article
      className={`grid grid-cols-1 items-center gap-5 p-5 first:rounded-tl-xl last:rounded-bl-xl sm:min-h-[38cqw] sm:gap-[1.2cqw] sm:p-[1.5cqw] ${
        imageFirst ? "sm:grid-cols-[56fr_44fr]" : "sm:grid-cols-[44fr_56fr]"
      } ${game.font === "cooper" ? "font-cooper" : game.font === "saprona" ? "font-saprona" : "font-serif"}`}
      style={{
        backgroundColor: game.colors.background,
        color: game.colors.text,
        // Layers, top first: the noise, then the gradient, over the flat color.
        ...(game.noise || game.gradientTo
          ? {
              backgroundImage: [
                game.noise && NOISE_IMAGE,
                game.gradientTo && `linear-gradient(to bottom, ${game.colors.background}, ${game.gradientTo})`,
              ]
                .filter(Boolean)
                .join(", "),
            }
          : {}),
      }}
    >
      {/* The image and tool logos. The whole thing moves up or down (so the logos go with it); only the image
          is tilted, the logos stay level. */}
      <div
        className={`relative min-w-0 ${
          imageFirst ? "sm:order-1" : "sm:order-2"
        }`}
      >
        <div
          className={`overflow-hidden rounded-2xl sm:rounded-[2.2cqw] ${
            imageFirst ? "sm:-rotate-[1.5deg]" : "sm:rotate-[1.5deg]"
          }`}
        >
          {game.youtubeId ? (
            <YouTubeVideo id={game.youtubeId} title={game.alt} autoplay={game.autoplay !== false} />
          ) : game.image ? (
            <img src={game.image} alt={game.alt} width={724} height={427} loading="lazy" decoding="async" className="block h-auto w-full" />
          ) : (
            <div
              role="img"
              aria-label={game.alt}
              className="flex aspect-video w-full items-center justify-center border-2 border-dashed border-current text-sm opacity-60"
            >
              screenshot
            </div>
          )}
        </div>
        {game.tools && game.tools.length > 0 && (
          <div
            className="mt-3 flex justify-end gap-2 sm:mt-[1cqw] sm:gap-[0.8cqw]"
          >
            {game.tools.map((tool) => (
              <ToolIcon key={tool} tool={tool} />
            ))}
          </div>
        )}
      </div>

      <div className={`min-w-0 sm:px-[0.5cqw] ${imageFirst ? "sm:order-2" : "sm:order-1"}`}>
        <h2
          className="text-3xl leading-[0.95] font-light break-words sm:text-[max(2.25rem,var(--title-size))]"
          style={{ "--title-size": `${TITLE_SIZE}cqw` } as React.CSSProperties}
        >
          {lines.map((line, i) => (
            // Lines after the first are indented, as in the mockup.
            <span key={line} className="block sm:whitespace-nowrap">
              {line}
            </span>
          ))}
        </h2>
        <p className="mt-4 text-base leading-snug text-balance sm:mt-[2.2cqw] sm:text-[max(0.875rem,1.6cqw)] sm:leading-[1.45]">
          {game.description}
        </p>
        {game.links && game.links.length > 0 && (
          <p className="mt-4 flex justify-center gap-3 text-base sm:mt-[1.6cqw] sm:gap-[1.2cqw] sm:text-[max(0.875rem,1.7cqw)]">
            {game.links.map((link) => (
              // A capsule button: the panel's colors swapped (text color as the fill, background as the label), or
              // with `invertButtons`, an outline in the text color with the text color as the label.
              <a
                key={link.href}
                href={link.href}
                target="_blank"
                rel="noreferrer"
                className="rounded-full border-2 px-6 py-1.5 leading-none transition-opacity hover:opacity-80 focus-visible:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-2 sm:px-[2.4cqw] sm:py-[0.7cqw]"
                style={
                  game.invertButtons
                    ? { backgroundColor: game.colors.background, color: game.colors.text, borderColor: game.colors.text }
                    : { backgroundColor: game.colors.text, color: game.colors.background, borderColor: game.colors.text }
                }
              >
                {link.label}
              </a>
            ))}
          </p>
        )}
      </div>
    </article>
  );
}

/**
 * The games stacked top to bottom with no space between panels, as in the mockup. `@container` makes this
 * the box that `cqw` sizes in GamePanel are measured against.
 */
export function GameList({ games }: { games: Game[] }) {
  return (
    <div className="@container">
      {games.map((game) => (
        <GamePanel key={game.title} game={game} />
      ))}
    </div>
  );
}
