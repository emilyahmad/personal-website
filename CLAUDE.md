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

The home page (`app/routes/home.tsx`) shows a left-aligned "emily ahmad" heading over a hero video that plays once with a typed subtitle. When the video ends, a menu fades in where it was, drawn like a README file tree (`├── projects`). The menu's pages are listed in `app/data/pages.ts`, and `app/components/FileTree.tsx` draws them on every page (the current page underlined; page content can sit inside the tree, under an item). A page's `children` are drawn nested under it and only show while you're inside that page, like an open folder; `projects` has `hardware`, `games` and `websites`. Each page has a route in `app/routes.ts` and a module in `app/routes/` (nested pages use dotted names, e.g. `projects.hardware.tsx`), all currently empty placeholders wrapped in `app/components/PageShell.tsx`. Adding a page means adding it to all three places. Every page, home included, renders inside `app/components/SiteFrame.tsx`, so "emily ahmad" and the file-tree navigation sit in exactly the same spot on every page. New pages must keep using it (via `PageShell`) rather than laying out their own heading. `app/root.tsx` holds the HTML layout (loads Intel One Mono from Google Fonts) and the error boundary. Global styles and the font tokens are in `app/app.css`.

The projects page shows each kind of project inside the menu, under its name. Projects are listed in `app/data/projects.ts` and drawn by `app/components/ProjectCard.tsx`. A project can have an interactive 3D model, drawn by `app/components/ModelViewer.tsx` (Google's `<model-viewer>`, loaded only in the browser). Models live in `public/models/`. `public/models/toro-blinky.glb` is built from the KiCad export in `design-references/models/blinky-web/`: run `recolor_glb.py`, then `separate_layers_glb.py`. The second script spreads the board's surface layers 0.2 mm apart; without it they flicker through each other in streaks (z-fighting). `public/models/devboard.glb` comes from `design-references/models/devboard-3d/devboard.glb`. Every model in `public/models/` must be optimized as the last step, or the page can crash the visitor's computer: KiCad exports each pad and track as its own mesh (the devboard had ~9,400), and the browser redraws every one of them each frame. Run `npx @gltf-transform/cli optimize <in>.glb <out>.glb --compress false --texture-compress false --simplify false --instance false --palette false`. That merges meshes that share a material (9,400 became 15) and keeps the geometry and materials intact. Leave `--palette` off (it bakes colors into a texture) and `--simplify` off (it damages the thin board layers).

The games are listed in `app/data/games.ts` and drawn as full-width colored panels by `app/components/GamePanel.tsx` (on `/projects/games`, and under "games" on `/projects`), like `design-references/mockups/games-dr.png`. Each game sets its colors, which side its image is on, and optionally its font (`serif`, or `cooper` for Chem Lab) and its tool logos (`godot`, `blender`). The logos are the official SVGs in `public/images/icons/` (from Simple Icons, cropped to the artwork), drawn as stencils in the panel's text color. Fonts are in `public/fonts/` (declared in `app/app.css`); the Cooper BT files came from the Chem Lab game and need a web license.

Where files go: `public/` is only what the site serves (`fonts/`, `images/`, `models/`, `videos/`). `design-references/` is never deployed: `mockups/` holds the design screenshots, and `models/` holds the 3D sources, one folder per board (`blinky-web/`, `devboard-3d/`, `smorespad/`). `media/` holds other source files. Tailwind skips `public/`, `design-references/` and `media/` (see the top of `app/app.css`).

Static files are served from `public/`, with videos in `public/videos/`. `public/videos/hero.mp4` is an H.264 encode of the original recording, `media/hero-video.MOV`. That file is HEVC, which Chrome and Firefox can't reliably play. `media/` holds source files that aren't deployed. To replace the video, re-encode it with `ffmpeg -i <src> -filter:v "crop=1564:886:178:0,setpts=PTS/1.5" -filter:a "atempo=1.5" -c:v libx264 -crf 23 -preset slow -pix_fmt yuv420p -c:a aac -movflags +faststart public/videos/hero.mp4`. The filters crop off the black bars baked into the original's left and right edges (the picture spans pixels 173 to 1746, so the crop goes a few pixels inside that) and speed it up 1.5x, as the current video is. Changing the speed or trim moves the video's built-in fade to white, so update `VIDEO_FADE_START_S` in `home.tsx` to match (the subtitle fades out at that time).
