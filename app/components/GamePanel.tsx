import { useEffect, useRef } from "react";
import type { FolderItem } from "../data/files";
import type { Game } from "../data/games";
import { linked } from "./linked";

/**
 * A YouTube video that starts by itself, looping and muted (browsers only allow autoplay without sound);
 * visitors can unmute it. It only loads once the game's window is opened.
 *
 * youtube-nocookie.com is YouTube's embed without tracking cookies until the video is played. loop needs
 * playlist=<same id>; playsinline stops iPhones going fullscreen. controls=1 keeps the control bar,
 * disablekb turns off keyboard shortcuts, iv_load_policy=3 hides annotations, rel/modestbranding cut
 * related videos and the logo.
 *
 * Phones often ignore the autoplay setting for embedded players, so the player is also told to play once it
 * loads (enablejsapi lets the page send it commands), and, if it still hasn't started, on the visitor's first touch.
 */
export function YouTubeVideo({ id, title, embedUrl }: { id: string; title: string; embedUrl?: string }) {
  const url = new URL(embedUrl ?? `https://www.youtube-nocookie.com/embed/${id}`);
  const settings = { enablejsapi: "1", autoplay: "1", mute: "1", loop: "1", playlist: id, playsinline: "1", controls: "1", disablekb: "1", iv_load_policy: "3", rel: "0", modestbranding: "1" };
  for (const [key, value] of Object.entries(settings)) url.searchParams.set(key, value);
  const frame = useRef<HTMLIFrameElement>(null);
  const playing = useRef(false);

  useEffect(() => {
    const send = (func: string) =>
      frame.current?.contentWindow?.postMessage(JSON.stringify({ event: "command", func, args: "" }), url.origin);
    const play = () => {
      send("mute");
      send("playVideo");
    };
    // The player reports its state (1 is playing) once it has been told we're listening.
    const onMessage = (e: MessageEvent) => {
      if (e.source !== frame.current?.contentWindow || typeof e.data !== "string") return;
      try {
        const { event, info } = JSON.parse(e.data);
        if (event === "onStateChange") playing.current = info === 1;
        else if (event === "infoDelivery" && info?.playerState !== undefined) playing.current = info.playerState === 1;
      } catch {}
    };
    // Keeps trying for a few seconds, then gives up so a visitor's own pause is respected.
    const timers = [400, 1200, 2500].map((ms) => setTimeout(() => !playing.current && play(), ms));
    const onTouch = () => {
      if (!playing.current) play();
    };
    window.addEventListener("message", onMessage);
    window.addEventListener("pointerdown", onTouch, { once: true, capture: true });
    return () => {
      timers.forEach(clearTimeout);
      window.removeEventListener("message", onMessage);
      window.removeEventListener("pointerdown", onTouch, { capture: true });
    };
  }, [url.href]);

  return (
    <iframe
      ref={frame}
      onLoad={() => frame.current?.contentWindow?.postMessage(JSON.stringify({ event: "listening", id: 1 }), url.origin)}
      src={url.href}
      title={title}
      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share; fullscreen"
      referrerPolicy="strict-origin-when-cross-origin"
      allowFullScreen
      className="block aspect-video w-full border-0"
    />
  );
}

/** One game, filling its window: the video (or image) in the center, with the title, description and links under it. */
export function GamePanel({ game, onOpenFolder }: { game: Game; onOpenFolder: (folder: FolderItem) => void }) {
  return (
    <article
      className={`mx-auto flex flex-col items-center p-5 text-center ${
        // Wider with a side photo; otherwise narrower on short screens, so the whole video shows.
        game.sideImage ? "max-w-3xl" : "max-w-[min(32rem,max(18rem,100svh))]"
      }`}
    >
      <div className="flex w-full flex-col items-center justify-center gap-2 sm:flex-row">
        {/* 64 and 27 are the widths that make a 16:9 video and a 3:4 photo the same height. */}
        <div className={game.sideImage ? "w-full min-w-0 sm:flex-[64]" : "w-full"}>
          {game.screenshots ? (
            <div className="grid grid-cols-4 gap-2">
              {game.screenshots.map((shot) => (
                <img key={shot.src} src={shot.src} alt={shot.alt} width={452} height={916} className="block h-auto w-full" />
              ))}
            </div>
          ) : game.youtubeId ? (
            <YouTubeVideo id={game.youtubeId} title={game.alt} embedUrl={game.embedUrl} />
          ) : game.image && (
            <img src={game.image} alt={game.alt} width={724} height={427} className="block h-auto w-full" />
          )}
        </div>
        {game.sideImage && (
          <div className="w-1/2 min-w-0 sm:flex-[27]">
            <img src={game.sideImage.src} alt={game.sideImage.alt} className="block aspect-[3/4] w-full object-cover" />
          </div>
        )}
      </div>
      <h2 className="mt-4 text-base">{game.title}</h2>
      {game.description && <p className="mt-2 text-sm">{linked(game.description, onOpenFolder)}</p>}
      {game.links && (
        <p className="mt-3 flex justify-center gap-6 text-sm">
          {game.links.map((link) => (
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
