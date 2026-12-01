# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

Emily Ahmad's personal website. It is a white home page with a heading, a hero video, and a file-tree menu, plus placeholder subpages.

## Commands

- `npm run dev`: dev server (Vite + React Router, SSR)
- `npm run build`: production build into `build/client` and `build/server`
- `npm run start`: serve the built app (`react-router-serve`)
- `npm run typecheck`: runs `react-router typegen` and then `tsc`. This is the only static check; there is no linter and no test suite.

Run `typecheck` after touching route modules. The `./+types/<route>` imports come from `.react-router/` (gitignored), which typegen generates.

## Stack

- React Router v8 in **Framework Mode** with SSR on (`react-router.config.ts`). A project skill at `.agents/skills/react-router/` has mode-specific references; use `references/framework-mode.md`.
- React 19, TypeScript, Tailwind CSS v4 (configured in CSS via `@theme` in `app/app.css`; there is no `tailwind.config`).
- Deployed to Netlify. `@netlify/vite-plugin-react-router` turns the SSR server into a Netlify Function, and `netlify.toml` publishes `build/client`. The `Dockerfile` is the stock React Router template, kept for other hosts.

## Architecture

The home page (`app/routes/home.tsx`) shows a left-aligned "emily ahmad" heading over a hero video that plays once with a typed subtitle. When the video ends, a menu fades in where it was, drawn like a README file tree (`├── projects`). The menu's pages are listed in `app/data/pages.ts`. Each has a route in `app/routes.ts` and a module in `app/routes/` (`projects`, `work-experience`, `adventures`, `reach-me`), all currently "coming soon" placeholders wrapped in `app/components/PageShell.tsx`. Adding a page means adding it to all three places. `app/root.tsx` holds the HTML layout (loads Intel One Mono from Google Fonts) and the error boundary. Global styles and the font tokens are in `app/app.css`.

Static files are served from `public/`, with videos in `public/videos/`. `public/videos/hero.mp4` is an H.264 encode of the original recording, `media/hero-video.MOV`. That file is HEVC, which Chrome and Firefox can't reliably play. `media/` holds source files that aren't deployed. To replace the video, re-encode it with `ffmpeg -i <src> -filter:v "crop=1564:886:178:0,setpts=PTS/1.5" -filter:a "atempo=1.5" -c:v libx264 -crf 23 -preset slow -pix_fmt yuv420p -c:a aac -movflags +faststart public/videos/hero.mp4`. The filters crop off the black bars baked into the original's left and right edges (the picture spans pixels 173 to 1746, so the crop goes a few pixels inside that) and speed it up 1.5x, as the current video is. Changing the speed or trim moves the video's built-in fade to white, so update `VIDEO_FADE_START_S` in `home.tsx` to match (the subtitle fades out at that time).
