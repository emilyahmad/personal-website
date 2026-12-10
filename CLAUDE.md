# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

Emily Ahmad's personal website: a dark Mac-style desktop whose folders and files open in windows.

## Commands

- `npm run dev`: dev server (Vite + React Router)
- `npm run build`: production build into `build/client`
- `npm run typecheck`: runs `react-router typegen` and then `tsc`. This is the only static check; there is no linter and no test suite.

Run `typecheck` after touching route modules. The `./+types/<route>` imports come from `.react-router/` (gitignored), which typegen generates.

## Stack

- React Router v8 in **Framework Mode**, prerendered to static files (`ssr: false` in `react-router.config.ts`). A project skill at `.agents/skills/react-router/` has mode-specific references; use `references/framework-mode.md`.
- React 19, TypeScript, Tailwind CSS v4 (configured in CSS via `@theme` in `app/app.css`; there is no `tailwind.config`).
- Deployed to Vercel as a static site (`vercel.json` serves `build/client`).

## Architecture

There is one page component, `app/routes/home.tsx`: a dark brown desktop with a "click-me" folder, and the list of open windows. `app/components/DesktopIcon.tsx` is a folder or file icon (click selects, double-click opens, drag moves). `app/components/Window.tsx` is the window frame, used by `FinderWindow.tsx` (browses folders) and `FileWindow.tsx` (shows one file). What's in each folder is defined in `app/data/files.ts`. Opening any file plays `public/sounds/opening-md.mp3` and opening a folder plays `clicking-sfx.mp3` (see `app/sounds.ts`). `app/root.tsx` holds the HTML layout and error boundary; global styles and font tokens are in `app/app.css`. `app/components/VideoMask.tsx` (the hero video seen through "EMILY") and `MaskTester.tsx` are kept but unused.

Every file and folder also has its own URL (e.g. `/projects/games/chem-lab`), which shows the desktop with that window open. `app/data/pages.ts` builds that list from `files.ts`, and it drives prerendering, each page's title and link preview, and `/sitemap.xml` (`app/routes/sitemap.ts`). A new file gets a page automatically; renaming one changes its URL. Windows aren't in the prerendered HTML, so `app/components/PageText.tsx` writes each page's words as visually hidden HTML for search engines; a new kind of content needs adding there too. `public/images/preview.jpg` (1200x630) is the default link preview.

Hardware projects are listed in `app/data/projects.ts` and drawn by `app/components/ProjectCard.tsx`. A project can have an interactive 3D model, drawn by `app/components/ModelViewer.tsx` (Google's `<model-viewer>`, loaded only in the browser). Models live in `public/models/`. `public/models/toro-blinky.glb` is built from the KiCad export in `design-references/models/blinky-web/`: run `recolor_glb.py`, then `separate_layers_glb.py`. The second script spreads the board's surface layers 0.2 mm apart; without it they flicker through each other in streaks (z-fighting). `public/models/devboard.glb` comes from `design-references/models/devboard-3d/devboard.glb`. Every model in `public/models/` must be optimized as the last step, or the page can crash the visitor's computer: KiCad exports each pad and track as its own mesh (the devboard had ~9,400), and the browser redraws every one of them each frame. Run `npx @gltf-transform/cli optimize <in>.glb <out>.glb --compress false --texture-compress false --simplify false --instance false --palette false`. That merges meshes that share a material (9,400 became 15) and keeps the geometry and materials intact. Leave `--palette` off (it bakes colors into a texture) and `--simplify` off (it damages the thin board layers).

The games are listed in `app/data/games.ts` and drawn by `app/components/GamePanel.tsx` (one per game window): video or image centered, text underneath, in the same font as the other files.

Photos in `public/images/` must be web-sized JPEGs with metadata (including GPS) removed; keep originals in `media/`.

Where files go: `public/` is only what the site serves (`images/`, `models/`, `sounds/`, `videos/`). `design-references/` is never deployed: `mockups/` holds the design screenshots, and `models/` holds the 3D sources, one folder per board (`blinky-web/`, `devboard-3d/`, `smorespad/`). `media/` holds other source files. Tailwind skips `public/`, `design-references/` and `media/` (see the top of `app/app.css`).

Static files are served from `public/`, with videos in `public/videos/`. `public/videos/hero.mp4` is an H.264 encode of the original recording, `media/hero-video.MOV`. That file is HEVC, which Chrome and Firefox can't reliably play. `media/` holds source files that aren't deployed. To replace the video, re-encode it with `ffmpeg -i <src> -filter:v "crop=1564:886:178:0,setpts=PTS/1.5" -filter:a "atempo=1.5" -c:v libx264 -crf 23 -preset slow -pix_fmt yuv420p -c:a aac -movflags +faststart public/videos/hero.mp4`. The filters crop off the black bars baked into the original's left and right edges (the picture spans pixels 173 to 1746, so the crop goes a few pixels inside that) and speed it up 1.5x, as the current video is.
