import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { type ComponentType } from "react";
import { ArrowUpRight, Award, Download, MapPin } from "lucide-react";
import { site, type SocialKind } from "@/lib/site";
import { getByKind } from "@/lib/content";
import { CertificateViewer } from "@/components/CertificateViewer";
import { SkillInfo } from "@/components/ui/SkillInfo";
import { SpecSheet } from "@/components/ui/SpecSheet";
import { PageHero } from "@/components/PageHero";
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
  { label: "Status", value: "SpaceX · August 2026 - Present" },
  { label: "Based in", value: "Parsippany, NJ" },
  { label: "Citizenship", value: "Dual US / Canada" },
  { label: "Focus", value: "Propulsion · Structures Eng" },
];

export default function AboutPage() {
  const education = getByKind("education");

  return (
    <article>
      {/* mini hero */}
      <PageHero
        variant="about"
        eyebrow="Identity - Personnel File"
        title="About"
        blurb="The engineer behind the hardware: background, capabilities, and how to reach me."
      />

      {/* bio + profile */}
      <section className="mx-auto grid max-w-6xl items-start gap-10 px-5 py-12 sm:px-8 lg:grid-cols-[1.5fr_1fr] lg:gap-14">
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
            aria-label="View résumé, PDF, opens in a new tab"
            className="control-target control-surface meta-label group mt-2 inline-flex items-center gap-2 rounded border border-accent/50 px-4 text-accent transition-colors hover:bg-accent-soft"
          >
            <Download size={15} aria-hidden="true" />
            View résumé
            <span className="external-mark">
              PDF <ArrowUpRight size={13} aria-hidden="true" />
            </span>
          </a>
          <EngineeringProcess />
        </Reveal>

        <Reveal delay={0.1} className="mx-auto w-full max-w-md lg:max-w-none">
          <PortraitCard />
          <SpecSheet rows={PROFILE} className="mt-6" />
        </Reveal>
      </section>

      {/* capabilities */}
      <section className="mx-auto max-w-6xl px-5 py-12 sm:px-8">
        <Reveal>
          <SectionLabel>Skills</SectionLabel>
          <div className="mt-8 grid gap-x-10 gap-y-10 sm:grid-cols-2 xl:grid-cols-4">
            {site.skills.map((g) => (
              <div key={g.group}>
                <h3 className="meta-label flex items-center gap-1.5 text-faint">
                  {g.group}
                  {"desc" in g && g.desc && (
                    <SkillInfo label={g.group} description={g.desc} />
                  )}
                </h3>
                <ul className="mt-4 space-y-2">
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
              {site.certifications.map((c) => {
                const viewHref = c.file ?? c.href;

                return (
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
                      <span className="meta-label mr-1 text-faint">
                        {c.date}
                      </span>
                      {viewHref && (
                        <CertificateViewer src={viewHref} title={c.name} />
                      )}
                      {c.href && c.file && (
                        <a
                          href={c.href}
                          target="_blank"
                          rel="noreferrer"
                          aria-label={`Verify ${c.name}, opens in a new tab`}
                          className="control-target control-surface meta-label inline-flex items-center gap-1.5 rounded border border-line px-3 text-muted transition-colors hover:border-accent/50 hover:text-accent"
                        >
                          Verify <ArrowUpRight size={13} aria-hidden="true" />
                        </a>
                      )}
                    </div>
                  </li>
                );
              })}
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
                    <p className="meta-label text-faint">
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
            Let&apos;s prove that even the sky&apos;s not our limit.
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
                  aria-label={s.kind === "email" ? undefined : `${s.label}, opens in a new tab`}
                  className="control-target control-surface group flex items-center justify-between gap-3 rounded-lg border border-line bg-surface/40 px-5 py-4 transition-colors hover:border-accent/50 hover:bg-surface/70"
                >
                  <span className="flex items-center gap-3">
                    <Icon className="h-4 w-4 text-faint transition-colors group-hover:text-accent" />
                    <span>
                      <span className="meta-label block text-faint">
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
          <p className="meta-label mt-6 inline-flex items-center gap-2 text-faint">
            <MapPin size={13} /> {site.location}
          </p>
        </Reveal>
      </section>
    </article>
  );
}

function EngineeringProcess() {
  const steps = [
    { title: "Analyze", detail: "Loads, flow, and first principles.", href: "/projects/lidar-drone", evidence: "Drone FEA & CFD" },
    { title: "Design", detail: "Turn constraints into working assemblies.", href: "/projects/perseverance-rover", evidence: "113-part rover assembly" },
    { title: "Build", detail: "Take the drawing onto the shop floor.", href: "/experience/rocket-lab-archimedes", evidence: "Archimedes tooling" },
    { title: "Verify", detail: "Close the loop with real hardware.", href: "/projects/solid-rocket", evidence: "210 m flight & recovery" },
  ];
  return (
    <div className="!mt-12 border-t border-line pt-6">
      <p className="meta-label text-accent">From analysis to hardware</p>
      <ol className="mt-3">
        {steps.map((step, i) => (
          <li key={step.title} className="border-b border-line/70">
            <Link href={step.href} className="group grid grid-cols-[2rem_1fr_auto] items-start gap-3 py-4">
              <span className="pt-1 font-mono text-xs text-accent/80">0{i + 1}</span>
              <div>
                <h3 className="font-display text-lg font-semibold text-fg transition-colors group-hover:text-accent">{step.title}</h3>
                <p className="mt-1 text-sm leading-relaxed text-muted">{step.detail}</p>
                <p className="mt-2 text-xs text-faint">{step.evidence}</p>
              </div>
              <ArrowUpRight size={17} className="mt-1 text-faint transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-accent" aria-hidden="true" />
            </Link>
          </li>
        ))}
      </ol>
    </div>
  );
}

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <p className="meta-label flex items-center gap-2 text-accent">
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

        <div aria-hidden="true" className="absolute inset-x-4 bottom-4 flex items-center justify-between font-mono text-[9px] uppercase tracking-[0.25em] text-fg/80">
          <span className="flex items-center gap-1.5">
            <span className="inline-block h-1 w-1 rounded-full bg-accent" /> Arav Patel
          </span>
          <span className="text-accent/80">ID · AP-2026</span>
        </div>
      </div>
    </div>
  );
}
