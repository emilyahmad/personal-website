import type { Game, Tool } from "../data/games";

/**
 * The tool logos (the official logos as SVGs in public/images/icons/, from Simple Icons), with their names
 * for screen readers. Each SVG is cropped tight to its artwork; width/height are that shape's proportions.
 */
const TOOL_ICONS: Record<Tool, { src: string; alt: string; width: number; height: number }> = {
  godot: { src: "/images/icons/godot.svg", alt: "Made with Godot", width: 24, height: 22.7 },
  blender: { src: "/images/icons/blender.svg", alt: "Made with Blender", width: 24, height: 19.5 },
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
  const below = game.toolsPlacement !== "top-right";
  const lines = game.titleLines ?? [game.title];
  return (
    <article
      className={`grid grid-cols-1 items-center gap-8 p-8 first:rounded-tl-xl last:rounded-bl-xl sm:gap-[1.5cqw] sm:p-[2.5cqw] ${
        imageFirst ? "sm:grid-cols-[56fr_44fr]" : "sm:grid-cols-[44fr_56fr]"
      } ${game.font === "cooper" ? "font-cooper" : "font-serif"}`}
      style={{ backgroundColor: game.colors.background, color: game.colors.text }}
    >
      {/* The image and tool logos. The whole thing moves up or down (so the logos go with it); only the image
          is tilted, the logos stay level. */}
      <div
        className={`relative ${
          imageFirst ? "sm:order-1 sm:-translate-y-[3.6cqw]" : "sm:order-2 sm:translate-y-[3.8cqw]"
        }`}
      >
        <div
          className={`overflow-hidden rounded-2xl sm:rounded-[2.2cqw] ${
            imageFirst ? "sm:-rotate-[1.5deg]" : "sm:rotate-[2.5deg]"
          }`}
        >
          {game.youtubeId ? (
            // youtube-nocookie.com is YouTube's embed without tracking cookies until the video is played.
            <iframe
              // autoplay needs mute=1 to be allowed; loop needs playlist=<same id>; playsinline stops iPhones going fullscreen.
              src={`https://www.youtube-nocookie.com/embed/${game.youtubeId}?autoplay=1&mute=1&loop=1&playlist=${game.youtubeId}&playsinline=1`}
              title={game.alt}
              loading="lazy"
              allow="autoplay; accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen"
              referrerPolicy="strict-origin-when-cross-origin"
              allowFullScreen
              className="block aspect-video w-full border-0"
            />
          ) : game.image ? (
            <img src={game.image} alt={game.alt} loading="lazy" className="block w-full" />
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
            className={
              below
                ? "mt-2 flex justify-end gap-2 sm:absolute sm:right-[0.5cqw] sm:bottom-[-3.4cqw] sm:mt-0 sm:gap-[0.8cqw]"
                : "absolute top-3 right-4 flex gap-2 sm:top-[-1.5cqw] sm:right-[1.5cqw] sm:gap-[0.8cqw]"
            }
          >
            {game.tools.map((tool) => (
              <ToolIcon key={tool} tool={tool} />
            ))}
          </div>
        )}
      </div>

      <div className={`sm:px-[1cqw] ${imageFirst ? "sm:order-2" : "sm:order-1"}`}>
        <h2
          className="text-5xl leading-[0.9] font-light sm:text-[max(2.25rem,var(--title-size))]"
          style={{ "--title-size": `${game.titleSize ?? 7.2}cqw` } as React.CSSProperties}
        >
          {lines.map((line, i) => (
            // Lines after the first are indented, as in the mockup.
            <span key={line} className={`block sm:whitespace-nowrap ${i > 0 ? "pl-[3cqw]" : ""}`}>
              {line}
            </span>
          ))}
        </h2>
        <p className="mt-4 text-center text-base leading-snug text-balance sm:mt-[2.2cqw] sm:text-[max(0.875rem,1.6cqw)] sm:leading-[1.45]">
          {game.description}
        </p>
        {game.links && game.links.length > 0 && (
          <p className="mt-4 flex justify-center gap-10 text-base sm:mt-[1.6cqw] sm:gap-[5cqw] sm:text-[max(0.875rem,1.7cqw)]">
            {game.links.map((link) => (
              <a
                key={link.href}
                href={link.href}
                target="_blank"
                rel="noreferrer"
                className="underline-offset-4 hover:underline focus-visible:underline"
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
    <div className="@container my-4">
      {games.map((game) => (
        <GamePanel key={game.title} game={game} />
      ))}
    </div>
  );
}
