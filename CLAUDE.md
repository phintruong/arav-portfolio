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
- **Deploy is automatic**: pushing to `main` triggers a Vercel production deploy (GitHub integration). So a `git push` ships to production at `https://arav-portfolio-smoky.vercel.app`. `vercel deploy --prod` also works. Commit/push only when the user asks.

## Stack & build specifics

- **Next.js 16 (App Router) + React 19 + TypeScript**, bundled with **Turbopack**.
- **Tailwind CSS v4, CSS-first** - there is **no `tailwind.config.js`**. Design tokens live in the `@theme { ... }` block of `src/app/globals.css`; color/font utilities (`bg-bg`, `text-fg`, `text-accent`, `border-line`, `font-display/sans/mono`) are generated from those `--color-*` / `--font-*` vars. Reusable component classes also live in `globals.css` (see Design system).
- **3D**: `three` + `@react-three/fiber` + `@react-three/drei`. **Motion**: `framer-motion`. **Icons**: `lucide-react`. **Fonts**: `next/font` (Space Grotesk / Inter / IBM Plex Mono) in `src/app/layout.tsx`.
- Tailwind v4 gotcha: a keyframe is only emitted if its base utility is referenced. Use `animate-spin [animation-duration:20s]`, not `animate-[spin_20s_linear_infinite]` (the latter silently won't animate).

## Architecture

The site is **content-driven**: nearly everything renders from one typed collection, so most content/feature changes are data edits rather than new components.

**Content layer**
- `src/content/entries.ts` exports `entries: Entry[]` - the single source of truth. `Entry` (`src/lib/types.ts`) is a discriminated union on `kind`: `project | internship | competition | education`. Each entry carries `specs`, `tags`, optional `links`/`video`, and a `display: DisplayObject` (`placeholder` shape | `model` .glb | `logo` | `emblem` | `image`) that decides what its turntable shows.
- `src/lib/content.ts` derives every view: `getAllEntries()` (start-date desc), `getTimelineEntries()` (all except education -> the home feed), `getProjects()`, `getExperience()` (internships + competitions), `getByKind()`, `getEntry(id)`, `getProjectSlugs()`, plus `formatRange`/`railYear`.
- `src/lib/site.ts` (`site as const`) holds profile/nav/socials/skills/bio/`resumeUrl`. Nav items may set `external: true` to open in a new tab (handled in `Nav`/`Footer`).

**Routing (`src/app/`)** - all static/SSG:
- `/` home (`Hero` + feed of `getTimelineEntries()`); `/projects` and `/experience` (each = `PageHero` + a filtered `FeedSection`); `/projects/[slug]` (project detail, `generateStaticParams` from project slugs); `/about`; `not-found.tsx`; `icon.svg` favicon.
- `layout.tsx` mounts the persistent chrome: `<Decals>` (fixed HUD backdrop) + `<Nav>`, then `<ZoomProvider>` wrapping `{children}` + `<Footer>`.

**Shared feed** - `src/components/FeedSection.tsx` renders the left `TimelineRail` + an optional header + alternating `EntryCard`s, and drops a `VideoScreen` under any entry that has a `video`. Home / `/projects` / `/experience` all reuse it with different slices ("the nav tabs act as filters"). A new entry therefore appears in the right places automatically.

**Turntable / 3D (`src/components/three/`)** - the signature element.
- `Turntable.tsx` (client) lazy-mounts via IntersectionObserver: it only mounts the **code-split** `TurntableScene` (R3F `<Canvas>`) when scrolled into view and motion is allowed, else shows a static fallback. It branches on `display.type` - 3D scene for `placeholder`/`model`, `CompanyMark` for `logo`, `Medallion` for `emblem`, `<img>` for `image`.
- `TurntableScene.tsx` renders the object as a **holographic projection** (translucent emissive `HoloMaterial` + bright drei `<Edges>`) on a `Projector` base (emitter ring + light-cone beam), auto-rotating via `OrbitControls autoRotate`. Procedural shapes are placeholders - drop real `.glb` files into `public/models/` and switch a `display` to `{ type: "model", src }`.

**"Zoom into page" transition (`src/components/transition/`)** - `ZoomProvider` (in root layout) exposes `useZoom()`. Clicking a project (`ProjectLink`, which captures the clicked element's rect + the entry's `display`) grows a transient eager `<Turntable>` from that rect to a centered view, then crossfades to `/projects/[slug]`. No-ops under reduced motion; modifier/middle clicks fall through to a normal link.

**Design system (`src/app/globals.css`)** - the look is a spaceship control panel: deep-black base, electric-cyan accent, machined **steel + tungsten-carbide** surfaces framing **holographic** projected elements ("hard metal framing soft hologram"). Reusable classes: `.panel` (high-carbon steel, beveled, CNC engine-turned grain via `::before`), `.carbide` (near-black, harder; structure/details), `.panel-inset` (recessed screen), `.rivet` (bolt head), `.hazard` (blue/black stripes), `.glint` (specular sweep), `.holo-scan` (scanline + flicker via `::after`), `.holo-emitter` (projector glow).

## Conventions & gotchas

- **No em dashes (the `-` long dash) anywhere in copy** - use hyphens, commas, colons, or parentheses. Standing owner request; applies to comments too in practice.
- **No scroll-jacking / pinned scroll.** Scrolling must always feel native; use reveal-on-enter only (`src/components/ui/Reveal.tsx`, framer-motion `whileInView`). Honor `prefers-reduced-motion` (handled globally in `globals.css` and per component).
- **lucide-react v1 dropped brand icons** (Github/Linkedin): brand marks are inline SVGs in `src/components/ui/icons.tsx`. Don't import brand icons from lucide.
- **Company logos** live in `public/logos/*.svg` and are forced to theme-white via CSS `filter: brightness(0) invert(1) ...` (in `CompanyMark`), so any source-logo color works.
- The resume PDF is served from `public/arav-patel-resume.pdf`; the **Resume** nav item links to it directly (external, new tab). There is intentionally **no `/resume` route**.
- Content is **placeholder-flagged** where real data is pending (e.g. some project `links` are `"#"`). The original design brief is in `references/`.
