export default function Home() {
  return (
    <main className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden px-6">
      {/* faint engineering grid */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-[0.15]"
        style={{
          backgroundImage:
            "linear-gradient(var(--color-line) 1px, transparent 1px), linear-gradient(90deg, var(--color-line) 1px, transparent 1px)",
          backgroundSize: "64px 64px",
        }}
      />
      {/* radial glow */}
      <div
        aria-hidden
        className="pointer-events-none absolute left-1/2 top-1/2 h-[70vmax] w-[70vmax] -translate-x-1/2 -translate-y-1/2 rounded-full"
        style={{
          background:
            "radial-gradient(circle, rgba(76,194,255,0.10), transparent 60%)",
        }}
      />

      {/* HUD corner brackets */}
      <span aria-hidden className="pointer-events-none absolute left-6 top-6 h-8 w-8 border-l border-t border-accent/40" />
      <span aria-hidden className="pointer-events-none absolute right-6 top-6 h-8 w-8 border-r border-t border-accent/40" />
      <span aria-hidden className="pointer-events-none absolute bottom-6 left-6 h-8 w-8 border-b border-l border-accent/40" />
      <span aria-hidden className="pointer-events-none absolute bottom-6 right-6 h-8 w-8 border-b border-r border-accent/40" />

      <div className="relative z-10 flex flex-col items-center text-center">
        <p className="mb-6 flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.45em] text-accent">
          <span className="inline-block h-1.5 w-1.5 rounded-full bg-accent shadow-[0_0_8px_var(--color-accent)]" />
          System Online
        </p>
        <h1 className="font-display text-6xl font-bold uppercase leading-[0.95] tracking-tight sm:text-8xl">
          Arav
          <br />
          Patel
        </h1>
        <p className="mt-6 font-mono text-xs uppercase tracking-[0.35em] text-muted sm:text-sm">
          Aerospace Engineer <span className="text-accent">//</span> Toronto
          Metropolitan U
        </p>
        <div className="my-8 h-px w-48 bg-gradient-to-r from-transparent via-accent to-transparent" />
        <p className="max-w-sm font-mono text-[11px] leading-relaxed tracking-[0.2em] text-muted">
          [ PORTFOLIO BUILD IN PROGRESS · INITIALIZING SYSTEMS ]
        </p>
      </div>

      <p className="absolute bottom-7 left-1/2 -translate-x-1/2 whitespace-nowrap font-mono text-[10px] uppercase tracking-[0.3em] text-faint">
        v0.1.0 — deployed via vercel
      </p>
    </main>
  );
}
