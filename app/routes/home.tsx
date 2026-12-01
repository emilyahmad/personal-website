import { useEffect, useRef, useState } from "react";
import { Link } from "react-router";
import type { Route } from "./+types/home";
import { pages } from "../data/pages";

export function meta({}: Route.MetaArgs) {
  return [{ title: "Emily Ahmad" }];
}

const SUBTITLE = "a 3rd grade emily in an ad for her school";
/** Milliseconds between typed letters. Lower is faster. */
const TYPE_SPEED_MS = 95;
/**
 * Seconds into the video when its own built-in fade to white begins (it is fully white by 16.0s).
 * The subtitle fades out starting here. If the video is re-encoded at a different speed, re-measure this.
 */
const VIDEO_FADE_START_S = 15.7;

export default function Home() {
  // Set once the video starts playing, which starts the subtitle typing.
  const [videoStarted, setVideoStarted] = useState(false);
  // Set once the video has played through. It lives only in memory, so a reload plays the video again.
  const [videoDone, setVideoDone] = useState(false);
  // Set when the video reaches its own fade to white, which fades the subtitle out.
  const [subtitleGone, setSubtitleGone] = useState(false);
  // How many letters of the subtitle are showing.
  const [typed, setTyped] = useState(0);
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (!videoStarted) return;
    // People who have asked their OS for reduced motion get the whole subtitle at once.
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setTyped(SUBTITLE.length);
      return;
    }
    const timer = setInterval(() => {
      setTyped((n) => {
        if (n + 1 >= SUBTITLE.length) clearInterval(timer);
        return Math.min(n + 1, SUBTITLE.length);
      });
    }, TYPE_SPEED_MS);
    return () => clearInterval(timer);
  }, [videoStarted]);

  // Watch the video's playback position every frame and fade the subtitle out the moment the video starts
  // fading to white. (The video's timeupdate event only fires about 4 times a second, too coarse for this.)
  useEffect(() => {
    if (!videoStarted) return;
    let frame = requestAnimationFrame(function check() {
      const video = videoRef.current;
      if (video && video.currentTime >= VIDEO_FADE_START_S) setSubtitleGone(true);
      else frame = requestAnimationFrame(check);
    });
    return () => cancelAnimationFrame(frame);
  }, [videoStarted]);

  // Clicking the video jumps straight to the menu.
  function skipVideo() {
    videoRef.current?.pause();
    setVideoDone(true);
  }

  // The video box fades out once the video ends (by then the video itself is already white).
  const videoFade = `transition-opacity duration-300 ${videoDone ? "opacity-0" : "opacity-100"}`;
  // The subtitle fades out alongside the video's own fade to white, which takes about 0.3s (duration-300).
  const subtitleFade = `transition-opacity duration-300 ${subtitleGone || videoDone ? "opacity-0" : "opacity-100"}`;

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-white px-6 py-6 sm:px-12">
      {/*
        The heading, video and subtitle share this column, so their left edges line up.
        Size: the column fills the page width, but max-w-[...] caps it so everything fits on screen.
        8rem is the height kept free for the heading, subtitle and page padding; lower it to let the video
        grow taller. 16/9 must match the video box's aspect-[...] below.
      */}
      <div className="w-full max-w-[calc((100svh-8rem)*16/9)]">
        <h1 className="mb-3 text-left text-xl font-normal tracking-tight sm:text-2xl">emily ahmad</h1>

        {/*
          Video box. aspect-[1920/1080] sets its shape; object-cover fills it and crops whatever doesn't fit.
          The video plays once, then fades out. The box keeps its space, so the heading doesn't move.
          transform-gpu makes browsers clip the video to the rounded corners cleanly; without it, Safari and
          Chrome can leak square video corners, especially during the fade.
        */}
        <div className="relative">
          {/*
            Clicking the video skips it: the video and subtitle fade out and the menu fades in, just as when
            the video ends on its own. It's a button so keyboard users can skip too.
          */}
          <button
            type="button"
            aria-label="Skip video"
            disabled={videoDone}
            onClick={skipVideo}
            className={`block aspect-[1920/1080] w-full transform-gpu cursor-pointer overflow-hidden rounded-[10px] ${videoFade}`}
          >
            <video
              ref={videoRef}
              className="h-full w-full object-cover"
              src="/videos/hero.mp4"
              autoPlay
              muted
              playsInline
              onPlaying={() => setVideoStarted(true)}
              onEnded={() => setVideoDone(true)}
              preload="auto"
            />
          </button>

          {/*
            Site menu, drawn like a file tree in a GitHub README, with "emily ahmad" above as its root.
            It sits where the video was and fades in once the video has faded out: delay-300 waits for the
            video's fade, duration-300 is its own fade length. Until then it's inert, so its links can't be
            clicked or tabbed to. The pages are listed in app/data/pages.ts.
          */}
          <nav
            aria-label="Site"
            inert={!videoDone}
            className={`absolute inset-0 transition-opacity duration-300 ${
              videoDone ? "opacity-100 delay-300" : "pointer-events-none opacity-0"
            }`}
          >
            <ul className="text-lg leading-loose whitespace-pre sm:text-xl">
              {pages.map((page, i) => (
                <li key={page.path}>
                  <span aria-hidden="true">{i === pages.length - 1 ? "└── " : "├── "}</span>
                  <Link to={page.path} className="hover:underline focus-visible:underline">
                    {page.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        {/*
          Subtitle, typed out once the video starts. It's centered on the page as a block, with the letters
          typing left to right inside it, so the text doesn't slide sideways as it grows. The invisible full
          copy underneath sets the block's size, so nothing shifts as letters appear.
        */}
        <p className={`mt-3 flex justify-center text-sm text-black sm:text-base ${subtitleFade}`} aria-label={SUBTITLE}>
          <span className="grid text-left" aria-hidden="true">
            <span className="invisible col-start-1 row-start-1">{SUBTITLE}</span>
            <span className="col-start-1 row-start-1">
              {SUBTITLE.slice(0, typed)}
              {/*
                The caret blinks while typing and disappears once the subtitle is complete. It's drawn as a
                thin bar: w-[2px] is its thickness and h-[0.85em] its height relative to the text.
              */}
              {videoStarted && typed < SUBTITLE.length && (
                <span className="animate-blink ml-px inline-block h-[0.85em] w-[2px] bg-current align-middle" />
              )}
            </span>
          </span>
        </p>
      </div>
    </main>
  );
}
