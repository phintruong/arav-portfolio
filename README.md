# Arav Patel — Portfolio

Vercel: https://arav-portfolio-smoky.vercel.app/about

Futuristic, high-tech portfolio for **Arav Patel** (Aerospace Engineering, Toronto Metropolitan University).

Deep-black "mission console" aesthetic with electric-blue decals. Projects, internships, competitions, and education are presented on a scroll-driven timeline, each on a consistent showroom **turntable** — an interactive 3D model where it fits, a clean fallback visual where it doesn't. Clicking a turntable zooms *into* a detail page rather than a hard navigation.

## Stack

- **Next.js 15** (App Router) + **TypeScript**
- **Tailwind CSS v4** (CSS-based theming)
- **React Three Fiber** + **drei** — interactive 3D turntables
- **Framer Motion** — reveal-on-scroll + zoom-into-page transitions (no scroll-jacking)
- **next/font** — Space Grotesk / Inter / IBM Plex Mono
- Deployed on **Vercel** (auto-deploy on push to `main`)

## Develop

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # production build
```

## Structure

```
src/
  app/            # routes: / (timeline), /projects, /experience, /about, /resume, /projects/[slug]
  components/     # Hero, TimelineRail, Turntable, SpecSheet, EntryCard, ...
  content/        # typed entries (projects / internships / competitions / education)
  lib/            # types + content helpers
public/
  models/         # .glb 3D assets (swappable per project)
references/       # original design refs / brief
```

> Status: scaffolding. Building out the full experience.
