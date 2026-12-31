# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

A futuristic, "spaceship control panel" portfolio for Arav Patel (aerospace engineering). Next.js + R3F.

## Commands

```bash
npm run dev      # Dev server (Turbopack) -> http://localhost:3000
npm run build    # Production build. THIS is the correctness gate (runs tsc).
npm run start    # Serve the production build
npm run lint     # ESLint (flat config). NOT run by build.
```

- **There is no test suite** (no Jest/Vitest/Playwright). Do not invent test commands.
- `npm run build` is the gate: it runs the **TypeScript** check and fails on type errors. **ESLint is decoupled from `build` in Next 16** (it does not run during `build`); run `npm run lint` separately. Corollary: `next.config.ts` must not contain an `eslint` key (Next 16 rejects it).
- **Deploy is automatic**: pushing to `main` triggers a Vercel production deploy (GitHub integration). So a `git push` ships to production at `https://arav-portfolio-smoky.vercel.app`. `vercel deploy --prod` also works.
- **Push policy (owner standing request): always commit and push after finishing a feature**, without waiting to be asked. "Finished" means the work is complete and `npm run build` passes (the correctness gate). Mid-feature/WIP edits are not pushed; broken builds are never pushed. This overrides the usual "only push when asked" default, for this project only.

## Stack & build specifics

- **Next.js 16 (App Router) + React 19 + TypeScript**, bundled with **Turbopack** (dev and `build`). A clean build peaks ~2 GB. (If a build ever balloons to 10-20+ GB and OOMs, suspect a corrupted `node_modules` - `rm -rf node_modules .next && npm install` - not the code; that was the cause of a spurious Vercel SIGKILL/OOM once.)
- **Tailwind CSS v4, CSS-first** - there is **no `tailwind.config.js`**. Design tokens live in the `@theme { ... }` block of `src/app/globals.css`; color/font utilities (`bg-bg`, `text-fg`, `text-accent`, `border-line`, `font-display/sans/mono`) are generated from those `--color-*` / `--font-*` vars. Reusable component classes also live in `globals.css` (see Design system).
- **3D**: `three` + `@react-three/fiber` + `@react-three/drei`. **Motion**: `framer-motion`. **Icons**: `lucide-react`. **Fonts**: `next/font` (Space Grotesk / Inter / IBM Plex Mono) in `src/app/layout.tsx`.
- Tailwind v4 gotcha: a keyframe is only emitted if its base utility is referenced. Use `animate-spin [animation-duration:20s]`, not `animate-[spin_20s_linear_infinite]` (the latter silently won't animate).

## Architecture

The site is **content-driven**: nearly everything renders from one typed collection, so most content/feature changes are data edits rather than new components.

**Content layer**
- `src/content/entries.ts` exports `entries: Entry[]` - the single source of truth. `Entry` (`src/lib/types.ts`) is a discriminated union on `kind`: `project | internship | competition | education`. Each entry carries `specs`, `tags`, optional `links`/`video`/`roles` (a multi-team breakdown rendered as sections on the detail page), and a `display: DisplayObject` (`placeholder` shape | `model` .glb | `logo` | `emblem` | `image`) that decides what its turntable shows.
- `src/lib/content.ts` derives every view: `getAllEntries()` (most recently active first: ongoing "present" work leads, then end date desc, start date as tiebreak), `getTimelineEntries()` (all except education -> the home feed), `getProjects()`, `getExperience()` (internships + competitions), `getByKind()`, `getEntry(id)`, `getProjectSlugs()` / `getExperienceSlugs()`, `experienceMonths()`, plus `formatRange`/`railYear`.
- `src/lib/site.ts` (`site as const`) holds profile/nav/socials/skills/bio/`resumeUrl`. Nav items may set `external: true` to open in a new tab (handled in `Nav`/`Footer`).

**Routing (`src/app/`)** - all static/SSG:
- `/` home (`Hero` + feed of `getTimelineEntries()`); `/projects` and `/experience` (each = `PageHero` + a filtered `FeedSection`); `/projects/[slug]` and `/experience/[slug]` (detail pages, `generateStaticParams` from `getProjectSlugs()` / `getExperienceSlugs()`); `/about`; `not-found.tsx`; `icon.svg` favicon. Clicking an entry zooms its display into the matching detail page.
- `layout.tsx` mounts the persistent chrome: `<Decals>` (fixed HUD backdrop) + `<Nav>`, then `<ZoomProvider>` wrapping `{children}` + `<Footer>`.

**Shared feed** - `src/components/FeedSection.tsx` renders the left `TimelineRail` + an optional header + alternating `EntryCard`s, each wrapped in a `<Chassis>` "mount bay" (corner brackets + a bolt rail, so blocks read as bolted into the panel). Home / `/projects` / `/experience` all reuse it with different slices ("the nav tabs act as filters"). A new entry therefore appears in the right places automatically. An entry's `video` now plays on its detail page (`VideoScreen`), not in the feed. Self-hosted `clips` (`public/videos/`, rendered by `MediaClip` on project detail pages) come in two modes: `loop` (silent gif-style autoplay while on screen) and `player` (poster + click-to-play). Transcode to H.264 MP4 first: phone `.MOV` files are HEVC and will not play in Chrome/Firefox.

**Turntable / 3D (`src/components/three/`)** - the signature element.
- `src/components/DisplayBay.tsx` is the housing every display goes through (used by `EntryCard` + both detail pages): **3D models** (`placeholder`/`model`) render **frameless** - the hologram is radially masked so its edges dissolve into the panel, no border - while **logos / emblems / images** keep the hard `.carbide` housing (rivets + `.holo-scan` + `.holo-emitter`). "Hard metal frames the logos; the models are pure projected light."
- `Turntable.tsx` (client) lazy-mounts via IntersectionObserver: it only mounts the **code-split** `TurntableScene` (R3F `<Canvas>`) when scrolled into view and motion is allowed, else shows a static fallback. It branches on `display.type` - 3D scene for `placeholder`/`model`, `CompanyMark` for `logo`, `Medallion` for `emblem`, `<img>` for `image`. `CompanyMark` screen-blends raster logos (white-on-dark PNGs, e.g. the SpaceX wordmark) and forces SVG marks to theme white.
- `TurntableScene.tsx` renders the object as a **holographic projection** (translucent emissive `HoloMaterial` + bright drei `<Edges>`) projected up from a `Projector` **emitter device** (machined housing + glowing lens + light cone), auto-rotating via `OrbitControls autoRotate`. Procedural shapes are placeholders - drop real `.glb` files into `public/models/` and switch a `display` to `{ type: "model", src }`. A model `display` may set `animation` to drive a kinematic rig each frame: `"rover"` (`roverRig.ts`, wheels + arm split out of one mesh by a triangle-range map) or `"walker"` (`walkerRig.ts`, the walking robot's Klann legs solved analytically from the crank angle; pivots are the CAD hole centres, found by node name, so re-exporting the model with renamed parts breaks the rig and it silently falls back to a static hologram).

**"Zoom into page" transition (`src/components/transition/`)** - `ZoomProvider` (in root layout) exposes `useZoom()`. Clicking an entry (`ProjectLink`, which captures the clicked element's rect + the entry's `display`) grows a transient eager `<Turntable>` from that rect toward where the destination detail page's display sits (frameless for 3D), so the model hands off / morphs into the detail page rather than crossfading from centre. While the stand-in travels, the real destination display is held at `opacity: 0` by a transient `<style>` from `ZoomProvider`, then faded up as the overlay exits, so the finished hologram/logo never shows at the landing spot early. No-ops under reduced motion; modifier/middle clicks fall through to a normal link.

**Mechanical scroll (`src/components/ScrollMechanism.tsx`)** - a fixed right-gutter rack-and-pinion assembly (a sliding rack + two pinion gears + connecting-rod pistons + a turbopump impeller) whose motion is **driven by `useScroll().scrollYProgress`** - it cranks as you scroll, never the other way round. `xl+` only, behind content; mounted in `layout.tsx` beside `<Decals>`. Built to match Arav's hand sketch.

**Design system (`src/app/globals.css`)** - the look is a spaceship control panel: deep-black base, electric-cyan accent, machined **steel + tungsten-carbide** surfaces framing **holographic** projected elements ("hard metal framing soft hologram"). Reusable classes: `.panel` (high-carbon steel, beveled, CNC engine-turned grain via `::before`), `.carbide` (near-black, harder; structure/details), `.panel-inset` (recessed screen), `.rivet` (bolt head), `.hazard` (blue/black stripes), `.glint` (specular sweep), `.holo-scan` (scanline + flicker via `::after`), `.holo-emitter` (projector glow).

## Conventions & gotchas

- **No em dashes (the `-` long dash) anywhere in copy** - use hyphens, commas, colons, or parentheses. Standing owner request; applies to comments too in practice.
- **No scroll-jacking / pinned scroll.** Scrolling must always feel native; use reveal-on-enter only (`src/components/ui/Reveal.tsx` does a mechanical "lock-and-settle" via framer-motion `whileInView`), and the `ScrollMechanism` is scroll-*linked*, never scroll-driving. Honor `prefers-reduced-motion` (handled globally in `globals.css` and per component).
- **lucide-react v1 dropped brand icons** (Github/Linkedin): brand marks are inline SVGs in `src/components/ui/icons.tsx`. Don't import brand icons from lucide.
- **Company logos** live in `public/logos/`. In `CompanyMark`, **SVG** marks are forced theme-white via `filter: brightness(0) invert(1) ...`; **raster** marks (white-on-dark PNGs, e.g. `spacex.png`) use `mix-blend-mode: screen` to drop their black backing on the dark housing.
- The resume PDF is served from `public/arav-patel-resume.pdf`; the **Resume** nav item links to it directly (external, new tab). There is intentionally **no `/resume` route**.
- Content is **placeholder-flagged** where real data is pending (e.g. some project `links` are `"#"`). The original design brief is in `references/`.
