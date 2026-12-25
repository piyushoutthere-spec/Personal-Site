# PIYUSH — Personal Digital Universe

An interactive 3D personal digital universe built with **React**, **TypeScript**, **Vite**, **Three.js (custom GLSL shaders)**, and **Framer Motion**. Designed to deploy statically to GitHub Pages.

## Features

- **Cinematic Intro**: 3.8-second opening with particles, floating core, orbital rings, letter-by-letter `PIYUSH` reveal, expanding light burst, `Skip Intro`, reduced-motion support, and session gating (does not repeat on normal navigation).
- **Living Time-Reactive Universe**: Real-time Three.js nebula sky dome shader + twinkling depth starfield + floating geometric core smoothly shifting across **Bengaluru (IST)** morning, afternoon, evening, and deep midnight cycles (plus live preview buttons and a subtle midnight pulse).
- **Interactive 3D Project Planets**: Four custom procedural-texture planets with GLSL Fresnel atmosphere rims, rings, moons, raycast hovering/clicking, smooth camera focus, and WebGL fallback. All 4 projects appear in exact order with real repository screenshots:
  1. **Game Jam** (Completed)
  2. **Game Arena** (Completed)
  3. **OS3AM** (Completed)
  4. **Space Dodger** (Completed)
- **Universe Map & Portal Transitions**: Spatial star-map (`M`) linking every section, project planet, coding desk, OS shell, and the hidden sector.
- **Interactive Companion (`NIX`)**: Original draggable orbital robot with 6 moods (`curious`, `excited`, `confused`, `sleepy`, `surprised`, `happy`), idle blinking, rare animations, viewport-safe bounds, session position persistence, toggle on/off, commands (`Hello`, `Explore`, `Projects`, `Dance`, `Sleep`, `Surprise me`), environmental reactions, and 4 unlockable chassis skins.
- **Interactive Coding Desk**: Clickable monitor, keyboard, mouse, sticky notes, NIX dock pad, and a hidden lamp switch leading to the secret room.
- **Personal Features**: Currently Exploring (easy to edit in `src/data/universe.ts`), verified repository timeline, and custom deck framing The Weeknd Spotify embed (manual play, no autoplay).
- **Piyush OS**: Original sci-fi shell (`O`) with `PROJECTS.exe`, `ABOUT.exe`, `MUSIC.exe`, `ARCHIVE.exe` (interactive terminal), and `CONTACT.exe`.
- **Hidden Discoveries & Achievements**: Secret **03:00 Observatory** room (`Ctrl+Shift+O`, map beacon, or desk lamp), hidden messages, reversible Konami Code override (`↑ ↑ ↓ ↓ ← → ← → B A`), midnight pulse, and local achievement tracker.
- **Digital Guestbook**: Privacy-safe local note log with honeypot, cooldown, and basic spam/link filtering. *(On static GitHub Pages, notes stay in the visitor's browser `localStorage` until a backend is connected.)*

## Run Locally

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
npm run preview
```

## Live link
https://piyushoutthere-spec.github.io/Personal-Site/

## Deploy to GitHub Pages

1. `vite.config.ts` uses `base: './'`, so the built `dist/` bundle works on both user sites (`username.github.io`) and project subpaths (`username.github.io/repo-name/`).
2. Commit the project and push to your GitHub repository.
3. Add a GitHub Actions workflow using `actions/upload-pages-artifact` (uploading `dist/`) and `actions/deploy-pages`, **or** run `npm run build` and publish `dist/` via `gh-pages`.

## Development Progress Log

- **Stage 1 — Foundation**: Inspected workspace & all 4 public GitHub repos, downloaded 13 verified project screenshots into `public/screenshots/`, scaffolded Vite + React + TypeScript + Three.js, created design tokens & responsive layout.
- **Stage 2 — Cinematic Experience**: Built `SpaceCanvas` (custom GLSL nebula dome, starfield, core, dynamic IST lighting, visibility pausing) and `CinematicIntro`.
- **Stage 3 — Interactive Universe**: Built `PlanetSystem` (Three.js raycast orbital planets + GLSL Fresnel atmospheres + procedural textures + fallback), `ProjectsSection` (Orbit 3D & Index views), `UniverseMapModal`, `SecretRoomModal`, and `PortalOverlay`.
- **Stage 4 — Companion**: Built `Companion` (`NIX`) with 6 expressions, dragging, touch-safe bounds, commands, unlockable skins, autonomous behaviors, and environmental reactions.
- **Stage 5 — Personal Features**: Built `AboutSection` (Currently Exploring, Interactive Coding Desk, verified Timeline), `MusicSection` (The Weeknd Spotify embed), and `ContactSection` (verified links + local guestbook).
- **Stage 6 — Easter Eggs & OS Mode**: Added `OperatingSystem`, `AchievementsDrawer`, keyboard shortcuts (`M`, `O`, `C`, `Ctrl+Shift+O`, `Esc`), secret room, midnight pulse, and reversible Konami Code override.
- **Stage 7 — Advanced Effects**: Added `CursorTrail`, GLSL shaders, dynamic time lighting, parallax camera rig, portal warps, and reduced-motion fallbacks.
- **Stage 8 — Final Testing**: Verified TypeScript compilation, Vite production build, link integrity, responsive behavior, and visual rendering.
