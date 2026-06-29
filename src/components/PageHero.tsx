interface Stat {
  label: string;
  value: string;
}

/**
 * Compact, per-page hero for the filtered routes. Each variant has its own
 * steel-mechanical motif so Projects and Experience feel distinct from each
 * other and from the home hero.
 */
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
  stats: Stat[];
  variant: "projects" | "experience";
}) {
  return (
    <section className="relative flex min-h-[48vh] items-center overflow-hidden border-b border-[#04060a] pt-16">
      {variant === "projects" ? <ProjectsMotif /> : <ExperienceMotif />}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-b from-transparent to-bg" />

      <div className="relative z-10 mx-auto w-full max-w-6xl px-5 py-16 sm:px-8">
        <p className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.4em] text-accent">
          <span className="h-px w-7 bg-accent/60" /> {eyebrow}
        </p>
        <h1 className="mt-5 font-display text-5xl font-bold uppercase leading-[0.95] tracking-tight sm:text-7xl">
          {title}
        </h1>
        <p className="mt-5 max-w-xl leading-relaxed text-muted">{blurb}</p>

        <div className="mt-8 flex flex-wrap gap-2.5">
          {stats.map((s) => (
            <div key={s.label} className="panel rounded px-4 py-2.5">
              <span className="block font-mono text-[9px] uppercase tracking-[0.25em] text-faint">
                {s.label}
              </span>
              <span className="mt-0.5 block font-display text-sm font-semibold tracking-tight text-fg">
                {s.value}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/** Projects: blueprint grid + a slow rotating wireframe + hazard tick. */
function ProjectsMotif() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0">
      <div
        className="absolute inset-y-0 right-0 w-2/3 opacity-[0.16]"
        style={{
          backgroundImage:
            "linear-gradient(var(--color-accent) 1px, transparent 1px), linear-gradient(90deg, var(--color-accent) 1px, transparent 1px)",
          backgroundSize: "40px 40px",
          maskImage: "linear-gradient(90deg, transparent, #000 65%)",
          WebkitMaskImage: "linear-gradient(90deg, transparent, #000 65%)",
        }}
      />
      <svg
        viewBox="0 0 200 200"
        className="absolute -right-12 top-1/2 h-[130%] -translate-y-1/2 opacity-20 motion-safe:animate-spin [animation-duration:44s]"
      >
        <polygon points="100,10 175,55 175,145 100,190 25,145 25,55" fill="none" stroke="var(--color-accent)" strokeWidth="0.6" />
        <polygon points="100,45 145,72 145,128 100,155 55,128 55,72" fill="none" stroke="var(--color-accent)" strokeWidth="0.5" />
        <circle cx="100" cy="100" r="92" fill="none" stroke="var(--color-accent)" strokeWidth="0.3" />
      </svg>
      <div className="hazard absolute right-0 top-0 h-1.5 w-48 opacity-40" />
    </div>
  );
}

/** Experience: radar rings + a dashed career trajectory + hazard tick. */
function ExperienceMotif() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0">
      <svg
        viewBox="0 0 200 200"
        className="absolute -right-16 top-1/2 h-[150%] -translate-y-1/2 opacity-[0.16]"
      >
        {[30, 55, 80, 95].map((r) => (
          <circle key={r} cx="100" cy="100" r={r} fill="none" stroke="var(--color-accent)" strokeWidth="0.4" />
        ))}
        <line x1="100" y1="5" x2="100" y2="195" stroke="var(--color-accent)" strokeWidth="0.3" />
        <line x1="5" y1="100" x2="195" y2="100" stroke="var(--color-accent)" strokeWidth="0.3" />
      </svg>
      <div
        className="absolute inset-x-0 top-2/3 h-px opacity-30"
        style={{
          backgroundImage:
            "repeating-linear-gradient(90deg, var(--color-accent) 0 8px, transparent 8px 16px)",
        }}
      />
      <div className="hazard absolute bottom-6 left-0 h-1.5 w-40 opacity-40" />
    </div>
  );
}
