import type { Metadata } from "next";
import Image from "next/image";
import { type ComponentType } from "react";
import { ArrowUpRight, Award, Download, Eye, Info, MapPin, ShieldCheck } from "lucide-react";
import { site, type SocialKind } from "@/lib/site";
import { getByKind } from "@/lib/content";
import { SpecSheet } from "@/components/ui/SpecSheet";
import { PageHero } from "@/components/PageHero";
import { HudRail } from "@/components/HudRail";
import { Reveal } from "@/components/ui/Reveal";
import { GithubIcon, LinkedinIcon, MailIcon } from "@/components/ui/icons";

const ICONS: Record<SocialKind, ComponentType<{ className?: string }>> = {
  email: MailIcon,
  github: GithubIcon,
  linkedin: LinkedinIcon,
};

export const metadata: Metadata = {
  title: "About - Arav Patel",
  description: site.intro,
};

const PROFILE = [
  { label: "Status", value: "SpaceX-Incoming · Aug 2026" },
  { label: "Based in", value: "Parsippany, NJ" },
  { label: "Citizenship", value: "Dual US / Canada · ITAR" },
  { label: "Focus", value: "Propulsion · Structures Eng" },
];

export default function AboutPage() {
  const education = getByKind("education");

  return (
    <article>
      <HudRail label="Personnel" />

      {/* mini hero */}
      <PageHero
        variant="about"
        eyebrow="Identity - Personnel File"
        title="About"
        blurb="The engineer behind the hardware: background, capabilities, and how to reach me."
      />

      {/* bio + profile */}
      <section className="mx-auto grid max-w-6xl gap-12 px-5 py-16 sm:px-8 lg:grid-cols-[1.5fr_1fr]">
        <Reveal className="space-y-5">
          {site.bio.map((p, i) => (
            <p
              key={i}
              className={
                i === 0
                  ? "max-w-prose text-xl leading-relaxed text-fg/90"
                  : "max-w-prose text-lg leading-relaxed text-muted"
              }
            >
              {p}
            </p>
          ))}
          <a
            href={site.resumeUrl}
            target="_blank"
            rel="noreferrer"
            className="group mt-2 inline-flex items-center gap-2 rounded border border-accent/50 px-4 py-2.5 font-mono text-xs uppercase tracking-[0.2em] text-accent transition-colors hover:bg-accent-soft"
          >
            <Download size={14} />
            View résumé
          </a>
        </Reveal>

        <Reveal delay={0.1}>
          <PortraitCard />
          <SpecSheet rows={PROFILE} className="mt-6" />
        </Reveal>
      </section>

      {/* capabilities */}
      <section className="mx-auto max-w-6xl px-5 py-12 sm:px-8">
        <Reveal>
          <SectionLabel>Skills</SectionLabel>
          <div className="mt-8 grid grid-cols-2 gap-x-10 gap-y-8 lg:grid-cols-4">
            {site.skills.map((g) => (
              <div key={g.group}>
                <h3 className="mb-4 flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.25em] text-faint">
                  {g.group}
                  {"desc" in g && g.desc && (
                    <span className="group/info relative inline-flex">
                      <button
                        type="button"
                        aria-label={`About ${g.group}`}
                        className="grid h-3.5 w-3.5 place-items-center rounded-full text-faint/70 outline-none transition-colors hover:text-accent focus-visible:text-accent"
                      >
                        <Info size={12} strokeWidth={2} />
                      </button>
                      {/* hover / focus tooltip - normal-case, above the label */}
                      <span
                        role="tooltip"
                        className="pointer-events-none absolute bottom-full left-1/2 z-30 mb-2 w-52 -translate-x-1/2 rounded-md border border-line bg-surface/95 px-3 py-2 text-[11px] normal-case leading-snug tracking-normal text-muted opacity-0 shadow-lg backdrop-blur-sm transition-opacity duration-150 group-hover/info:opacity-100 group-focus-within/info:opacity-100"
                      >
                        {g.desc}
                      </span>
                    </span>
                  )}
                </h3>
                <ul className="space-y-2">
                  {g.items.map((item) => (
                    <li
                      key={item}
                      className="flex items-center gap-2.5 text-sm text-muted"
                    >
                      <span className="h-1 w-1 rotate-45 bg-accent" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </Reveal>
      </section>

      {/* certifications */}
      {site.certifications.length > 0 && (
        <section className="mx-auto max-w-6xl px-5 py-10 sm:px-8">
          <Reveal>
            <SectionLabel>Certifications</SectionLabel>
            <ul className="mt-5">
              {site.certifications.map((c) => (
                <li
                  key={c.name}
                  className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-t border-line py-4"
                >
                  <div className="flex items-start gap-3">
                    <Award
                      size={16}
                      className="mt-0.5 shrink-0 text-accent"
                      strokeWidth={1.75}
                    />
                    <div>
                      <p className="font-display text-base font-semibold uppercase tracking-tight leading-tight">
                        {c.name}
                      </p>
                      <p className="mt-0.5 text-sm text-muted">{c.issuer}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 pl-9 sm:pl-0">
                    <span className="mr-1 font-mono text-[11px] uppercase tracking-wider text-faint">
                      {c.date}
                    </span>
                    {c.file && (
                      <a
                        href={c.file}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 rounded border border-line px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.2em] text-muted transition-colors hover:border-accent/50 hover:text-accent"
                      >
                        <Eye size={12} />
                        View
                      </a>
                    )}
                    {c.href && (
                      <a
                        href={c.href}
                        target="_blank"
                        rel="noreferrer"
                        className="group inline-flex items-center gap-1.5 rounded border border-accent/40 px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.2em] text-accent transition-colors hover:bg-accent-soft"
                      >
                        <ShieldCheck size={12} />
                        Verify
                        <ArrowUpRight
                          size={12}
                          className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                        />
                      </a>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          </Reveal>
        </section>
      )}

      {/* education - intentionally compact, not a focus */}
      {education.length > 0 && (
        <section className="mx-auto max-w-6xl px-5 py-10 sm:px-8">
          <Reveal>
            <SectionLabel>Education</SectionLabel>
            <div className="mt-5">
              {education.map((e) => {
                const expected = e.specs.find((s) =>
                  /expected/i.test(s.label),
                )?.value;
                return (
                  <div
                    key={e.id}
                    className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 border-t border-line py-4"
                  >
                    <p>
                      <span className="font-display text-base font-semibold uppercase tracking-tight">
                        {e.title}
                      </span>
                      {e.org && (
                        <span className="text-sm font-normal normal-case tracking-normal text-muted">
                          {" @ "}
                          {e.org}
                        </span>
                      )}
                    </p>
                    <p className="font-mono text-[11px] uppercase tracking-wider text-faint">
                      {expected ? `Expected ${expected}` : "In progress"} · GPA
                      3.5 · Dean&apos;s List
                    </p>
                  </div>
                );
              })}
            </div>
          </Reveal>
        </section>
      )}

      {/* contact */}
      <section id="contact" className="mx-auto max-w-6xl px-5 py-16 sm:px-8">
        <Reveal>
          <SectionLabel>Contact</SectionLabel>
          <h2 className="mt-4 max-w-2xl font-display text-3xl font-bold uppercase leading-tight tracking-tight sm:text-5xl">
            Let&apos;s build something that leaves the ground.
          </h2>
          <div className="mt-10 grid gap-3 sm:grid-cols-3">
            {site.socials.map((s) => {
              const Icon = ICONS[s.kind];
              return (
                <a
                  key={s.kind}
                  href={s.href}
                  target={s.kind === "email" ? undefined : "_blank"}
                  rel="noreferrer"
                  className="group flex items-center justify-between gap-3 rounded-lg border border-line bg-surface/40 px-5 py-4 transition-colors hover:border-accent/50 hover:bg-surface/70"
                >
                  <span className="flex items-center gap-3">
                    <Icon className="h-4 w-4 text-faint transition-colors group-hover:text-accent" />
                    <span>
                      <span className="block font-mono text-[10px] uppercase tracking-[0.2em] text-faint">
                        {s.label}
                      </span>
                      <span className="block text-sm text-fg">{s.handle}</span>
                    </span>
                  </span>
                  <ArrowUpRight
                    size={15}
                    className="text-faint transition-colors group-hover:text-accent"
                  />
                </a>
              );
            })}
          </div>
          <p className="mt-6 inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.2em] text-faint">
            <MapPin size={13} /> {site.location}
          </p>
        </Reveal>
      </section>
    </article>
  );
}

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <p className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.3em] text-accent">
      <span className="h-px w-6 bg-accent/60" />
      {children}
    </p>
  );
}

/** Arav's portrait - projected in a carbide housing with a rim light. */
function PortraitCard() {
  return (
    <div className="carbide glint relative rounded-lg p-3">
      <span className="rivet absolute left-3 top-3 z-20" />
      <span className="rivet absolute right-3 top-3 z-20" />
      <span className="rivet absolute bottom-3 left-3 z-20" />
      <span className="rivet absolute right-3 bottom-3 z-20" />

      <div className="panel-inset relative aspect-[4/5] w-full overflow-hidden rounded">
        <Image
          src="/arav-patel.jpg"
          alt="Arav Patel"
          fill
          priority
          sizes="(max-width: 1024px) 100vw, 420px"
          className="object-cover object-top"
        />
        {/* faint HUD scanlines */}
        <div
          aria-hidden
          className="absolute inset-0 opacity-[0.05] mix-blend-overlay"
          style={{
            backgroundImage:
              "repeating-linear-gradient(0deg, #cfeaff 0, #cfeaff 1px, transparent 1px, transparent 3px)",
          }}
        />
        {/* base shade so the ID strip stays legible */}
        <div
          aria-hidden
          className="absolute inset-0"
          style={{
            background: "linear-gradient(to top, rgba(5,5,7,0.78), transparent 38%)",
          }}
        />
        {/* rim light + projector glow at the base */}
        <div aria-hidden className="absolute inset-0 rounded ring-1 ring-inset ring-accent/25" />
        <span className="holo-emitter pointer-events-none absolute inset-x-8 bottom-0 h-16" />

        <div className="absolute inset-x-4 bottom-4 flex items-center justify-between font-mono text-[9px] uppercase tracking-[0.25em] text-fg/80">
          <span className="flex items-center gap-1.5">
            <span className="inline-block h-1 w-1 rounded-full bg-accent" /> Arav Patel
          </span>
          <span className="text-accent/80">ID · AP-2026</span>
        </div>
      </div>
    </div>
  );
}
