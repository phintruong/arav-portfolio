interface Stat {
  label: string;
  value: string;
}

/**
 * Per-page hero for the filtered routes. Reads like an instrument header: a
 * status kicker, the route title, a short blurb, and the stats consolidated into
 * one cockpit-style readout cluster (not loose pills). Each variant keeps its own
 * mechanical motif so Projects and Experience feel distinct.
 */
const MOTIF = {
  projects: ProjectsMotif,
  experience: ExperienceMotif,
  about: AboutMotif,
} as const;

export function PageHero({
  eyebrow,
  title,
  blurb,
  stats,
  variant,
}: {
  eyebrow: string;
  title: string;
  blurb: string;
  /** Omit to drop the instrument cluster (e.g. the About hero). */
  stats?: Stat[];
  variant: "projects" | "experience" | "about";
}) {
  const Motif = MOTIF[variant];
  return (
    <section
      data-hero
      className="relative flex min-h-[46vh] items-end overflow-hidden pt-16"
    >
      <Motif />

      <div className="relative z-10 mx-auto w-full max-w-6xl px-5 py-14 sm:px-8">
        {/* status kicker */}
        <div className="flex items-center gap-3">
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent/70" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-accent" />
          </span>
          <span className="meta-label text-accent">
            {eyebrow}
          </span>
          <span className="h-px flex-1 bg-gradient-to-r from-accent/40 to-transparent" />
        </div>

        <h1 className="mt-6 font-display text-5xl font-bold uppercase leading-[0.92] tracking-tight sm:text-7xl">
          {title}
        </h1>

        <p className="mt-7 max-w-2xl leading-relaxed text-muted">{blurb}</p>

        {/* Horizontal instrument bar filling the space under the title, echoing
            the home hero's readout strip (per Arav: liked it horizontal). */}
        {stats && stats.length > 0 && <StatCluster stats={stats} />}
      </div>
    </section>
  );
}

/** One framed readout split into labelled cells - a horizontal instrument
 *  cluster that spans the column, mirroring the home hero's proof-point strip. */
function StatCluster({ stats }: { stats: Stat[] }) {
  return (
    <div className="panel relative mt-8 w-full rounded-lg">
      <span className="rivet absolute left-1.5 top-1.5" />
      <span className="rivet absolute right-1.5 top-1.5" />
      <span className="rivet absolute bottom-1.5 left-1.5" />
      <span className="rivet absolute right-1.5 bottom-1.5" />
      <div className="grid grid-cols-1 sm:grid-cols-3">
        {stats.map((s) => (
          <div
            key={s.label}
            className="min-w-0 border-b border-[#04060a] px-4 py-3 last:border-b-0 sm:border-b-0 sm:border-r sm:last:border-r-0"
          >
            <span className="meta-label block text-faint">
              {s.label}
            </span>
            <span className="mt-1 block text-pretty font-display text-sm font-semibold leading-snug tracking-tight text-fg">
              {s.value}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

/** Projects: blueprint grid + a slow rotating wireframe + hazard tick. */
function ProjectsMotif() {
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-0"
      style={{
        maskImage: "linear-gradient(to bottom, #000 72%, transparent 96%)",
        WebkitMaskImage: "linear-gradient(to bottom, #000 72%, transparent 96%)",
      }}
    >
      <div
        className="absolute inset-y-0 right-0 w-2/3 opacity-[0.13]"
        style={{
          backgroundImage:
            "linear-gradient(var(--color-accent) 1px, transparent 1px), linear-gradient(90deg, var(--color-accent) 1px, transparent 1px)",
          backgroundSize: "44px 44px",
          maskImage: "linear-gradient(90deg, transparent, #000 70%)",
          WebkitMaskImage: "linear-gradient(90deg, transparent, #000 70%)",
        }}
      />
      <svg
        viewBox="0 0 200 200"
        className="absolute -right-16 top-1/2 h-[150%] -translate-y-1/2 opacity-[0.18] motion-safe:animate-spin [animation-duration:48s]"
      >
        <polygon points="100,10 175,55 175,145 100,190 25,145 25,55" fill="none" stroke="var(--color-accent)" strokeWidth="0.5" />
        <polygon points="100,45 145,72 145,128 100,155 55,128 55,72" fill="none" stroke="var(--color-accent)" strokeWidth="0.4" />
        <circle cx="100" cy="100" r="92" fill="none" stroke="var(--color-accent)" strokeWidth="0.3" />
      </svg>
    </div>
  );
}

/** About: a slow gyroscope - crossed elliptical orbits about a bright core, so
 *  the identity page reads like a guidance instrument rather than a data grid. */
function AboutMotif() {
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-0"
      style={{
        maskImage: "linear-gradient(to bottom, #000 72%, transparent 96%)",
        WebkitMaskImage: "linear-gradient(to bottom, #000 72%, transparent 96%)",
      }}
    >
      <svg
        viewBox="0 0 200 200"
        className="absolute -right-24 top-1/2 h-[175%] -translate-y-1/2 opacity-[0.16]"
      >
        <g className="origin-center motion-safe:animate-spin [animation-duration:70s]">
          <ellipse cx="100" cy="100" rx="90" ry="34" fill="none" stroke="var(--color-accent)" strokeWidth="0.4" />
          <ellipse cx="100" cy="100" rx="34" ry="90" fill="none" stroke="var(--color-accent)" strokeWidth="0.4" />
          <ellipse cx="100" cy="100" rx="90" ry="34" transform="rotate(45 100 100)" fill="none" stroke="var(--color-accent)" strokeWidth="0.3" />
          <ellipse cx="100" cy="100" rx="90" ry="34" transform="rotate(-45 100 100)" fill="none" stroke="var(--color-accent)" strokeWidth="0.3" />
        </g>
        <circle cx="100" cy="100" r="82" fill="none" stroke="var(--color-accent)" strokeWidth="0.3" strokeDasharray="1 4" />
        <circle cx="100" cy="100" r="3" fill="var(--color-accent)" />
      </svg>
      {/* faint call-sign ticks along the base, echoing the other heroes' rails */}
      <div
        className="absolute inset-x-0 top-2/3 h-px opacity-20"
        style={{
          backgroundImage:
            "repeating-linear-gradient(90deg, var(--color-accent) 0 6px, transparent 6px 18px)",
        }}
      />
    </div>
  );
}

/** Experience: radar rings + a dashed career trajectory. */
function ExperienceMotif() {
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-0"
      style={{
        maskImage: "linear-gradient(to bottom, #000 72%, transparent 96%)",
        WebkitMaskImage: "linear-gradient(to bottom, #000 72%, transparent 96%)",
      }}
    >
      <svg
        viewBox="0 0 200 200"
        className="absolute -right-20 top-1/2 h-[165%] -translate-y-1/2 opacity-[0.16]"
      >
        {[30, 55, 80, 95].map((r) => (
          <circle key={r} cx="100" cy="100" r={r} fill="none" stroke="var(--color-accent)" strokeWidth="0.4" />
        ))}
        <line x1="100" y1="5" x2="100" y2="195" stroke="var(--color-accent)" strokeWidth="0.3" />
        <line x1="5" y1="100" x2="195" y2="100" stroke="var(--color-accent)" strokeWidth="0.3" />
      </svg>
      <div
        className="absolute inset-x-0 top-2/3 h-px opacity-25"
        style={{
          backgroundImage:
            "repeating-linear-gradient(90deg, var(--color-accent) 0 8px, transparent 8px 16px)",
        }}
      />
    </div>
  );
}
