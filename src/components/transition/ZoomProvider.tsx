"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { useRouter, usePathname } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import type { DisplayObject } from "@/lib/types";

interface Rect {
  left: number;
  top: number;
  width: number;
  height: number;
}

type Mode = "in" | "out";

interface ZoomInput {
  /** "in" grows a card into the detail display; "out" shrinks the detail
   *  display back into its card on the destination list page. */
  mode: Mode;
  href: string;
  /** entry id, used to locate the destination element after navigation */
  id: string;
  /** where the animation starts (the clicked element's rect) */
  rect: Rect;
  accent: string;
  display: DisplayObject;
}

interface ZoomState extends ZoomInput {
  vw: number;
  vh: number;
  /** the measured destination rect (null until the next page has mounted) */
  target: Rect | null;
}

/** Fade-up of the real destination display, matched to the overlay's exit. */
const REVEAL_MS = 400;

const ZoomContext = createContext<(input: ZoomInput) => void>(() => {});
export const useZoom = () => useContext(ZoomContext);

/**
 * Shared-element navigation. Clicking a card display grows it into the detail
 * page's display ("in"); clicking the detail display shrinks it back into the
 * matching list card ("out"). Rather than animate to an approximated slot (which
 * snaps when the real display appears), we measure the ACTUAL destination
 * element once the route has mounted and animate exactly onto it, then fade out
 * so it hands off seamlessly. No-ops under reduced motion.
 */
export function ZoomProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const reduce = useReducedMotion();
  const [zoom, setZoom] = useState<ZoomState | null>(null);
  const targetPath = useRef<string | null>(null);
  const active = useRef(false);
  // The real destination display stays dark while the stand-in travels to it,
  // then fades up as the stand-in fades out. Otherwise the finished hologram or
  // logo is already sitting at the landing spot while the overlay is still on
  // the far side of the screen.
  const [veil, setVeil] = useState<{ selector: string; phase: "hide" | "reveal" } | null>(null);
  const veilTimer = useRef<number | null>(null);

  const dismiss = useCallback(() => {
    setZoom(null);
    setVeil((v) => (v ? { ...v, phase: "reveal" } : v));
    if (veilTimer.current !== null) window.clearTimeout(veilTimer.current);
    veilTimer.current = window.setTimeout(() => setVeil(null), REVEAL_MS + 80);
  }, []);

  useEffect(
    () => () => {
      if (veilTimer.current !== null) window.clearTimeout(veilTimer.current);
    },
    [],
  );

  const run = (input: ZoomInput) => {
    if (active.current) return;
    if (reduce) {
      router.push(input.href);
      return;
    }
    targetPath.current = input.href;
    active.current = true;
    if (veilTimer.current !== null) window.clearTimeout(veilTimer.current);
    setVeil({
      selector: input.mode === "in" ? "[data-zoom-display]" : `[data-card-display="${input.id}"]`,
      phase: "hide",
    });
    setZoom({ ...input, vw: window.innerWidth, vh: window.innerHeight, target: null });
    router.push(input.href);
  };

  // A failed or superseded navigation must never leave an overlay over the site.
  useEffect(() => {
    if (!zoom) {
      active.current = false;
      return;
    }
    const timeout = window.setTimeout(dismiss, 2400);
    const cancel = dismiss;
    const resize = () => {
      if (window.innerWidth !== zoom.vw || window.innerHeight !== zoom.vh) cancel();
    };
    window.addEventListener("resize", resize);
    window.addEventListener("popstate", cancel);
    return () => {
      window.clearTimeout(timeout);
      window.removeEventListener("resize", resize);
      window.removeEventListener("popstate", cancel);
    };
  }, [zoom, dismiss]);

  // Once the destination route has mounted, find the real element we are
  // morphing into, scroll it into view (for "out"), and lock onto its rect.
  useEffect(() => {
    if (!zoom || zoom.target || targetPath.current !== pathname) return;
    const sel =
      zoom.mode === "in"
        ? "[data-zoom-display]"
        : `[data-card-display="${zoom.id}"]`;

    let raf = 0;
    let tries = 0;
    let last: Rect | null = null;
    let stable = 0;
    const same = (a: Rect, b: Rect) =>
      Math.abs(a.top - b.top) < 0.5 &&
      Math.abs(a.left - b.left) < 0.5 &&
      Math.abs(a.width - b.width) < 0.5 &&
      Math.abs(a.height - b.height) < 0.5;

    const measure = () => {
      const el = document.querySelector(sel) as HTMLElement | null;
      if (el) {
        // Lock the destination scroll BEFORE measuring (otherwise scroll carried
        // over from the previous route makes the target jump).
        const html = document.documentElement;
        const prev = html.style.scrollBehavior;
        html.style.scrollBehavior = "auto";
        if (zoom.mode === "out" || window.innerWidth < 1024) {
          el.scrollIntoView({ block: "center", behavior: "instant" });
        } else {
          window.scrollTo(0, 0); // detail page is read from the top
        }
        html.style.scrollBehavior = prev;

        const r = el.getBoundingClientRect();
        const cur: Rect = { left: r.left, top: r.top, width: r.width, height: r.height };
        // The destination keeps reflowing for a few frames as the page lays out
        // (the title column grows and shifts the display). Only lock on once its
        // position has held steady, so we land where it actually settles.
        stable = last && same(cur, last) ? stable + 1 : 0;
        last = cur;
        if (stable >= 2) {
          setZoom((z) => (z ? { ...z, target: cur } : z));
          return;
        }
      }
      if (tries++ < 180) raf = requestAnimationFrame(measure);
      else setZoom((z) => (z ? { ...z, target: last ?? z.rect } : z)); // give up
    };
    raf = requestAnimationFrame(measure);
    return () => cancelAnimationFrame(raf);
  }, [zoom, pathname]);

  // Hold briefly on the locked target, then dismiss (the overlay fades/blurs out
  // onto the real display underneath).
  useEffect(() => {
    if (!zoom || !zoom.target) return;
    const t = setTimeout(dismiss, 520);
    return () => clearTimeout(t);
  }, [zoom, dismiss]);

  return (
    <ZoomContext.Provider value={run}>
      {children}
      {veil && (
        <style>
          {veil.phase === "hide"
            ? `${veil.selector}{opacity:0!important}`
            : `@keyframes zoom-reveal{from{opacity:0}to{opacity:1}}${veil.selector}{animation:zoom-reveal ${REVEAL_MS}ms ease-out both}`}
        </style>
      )}
      <AnimatePresence>{zoom && <ZoomOverlay zoom={zoom} />}</AnimatePresence>
    </ZoomContext.Provider>
  );
}

function ZoomOverlay({ zoom }: { zoom: ZoomState }) {
  const { rect, display } = zoom;
  const is3D = display.type === "placeholder" || display.type === "model";
  // Hold on the source until the real destination is measured, then do a single
  // clean morph onto it. No guessed intermediate target (which caused the fling).
  const target = zoom.target ?? rect;

  return (
    <motion.div
      className="pointer-events-none fixed inset-0 z-[100]"
      data-zoom-overlay
      aria-hidden="true"
      initial={{ opacity: 1 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.4, ease: "easeInOut" }}
    >
      {/* darkening field - hides the destination page popping in underneath */}
      <motion.div
        className="absolute inset-0 bg-bg/85 backdrop-blur-[2px]"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.35 }}
      />
      {/* the display, morphing onto the real destination element, then blurring
          out so it hands off to the page's live display with no snap */}
      <motion.div
        className="absolute origin-top-left will-change-transform"
        style={{ left: rect.left, top: rect.top, width: rect.width, height: rect.height }}
        initial={{ x: 0, y: 0, scaleX: 1, scaleY: 1 }}
        animate={{ x: target.left - rect.left, y: target.top - rect.top, scaleX: target.width / rect.width, scaleY: target.height / rect.height }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.5, ease: [0.6, 0, 0.2, 1] }}
      >
        {is3D ? (
          <HoloMaterialize accent={zoom.accent} />
        ) : (
          <LogoMorph display={display} accent={zoom.accent} />
        )}
      </motion.div>
    </motion.div>
  );
}

/**
 * Holographic "materialize" stand-in for 3D entries during the zoom. Rather than
 * spin up a third live R3F canvas mid-navigation (which blows the WebGL context
 * for heavy models, leaving the zoom blank), this is a GPU-cheap projection that
 * grows + flashes, reading as the hologram beaming up before the real model on
 * the destination page fades in underneath.
 */
function HoloMaterialize({ accent }: { accent: string }) {
  return (
    <div className="holo-transition-field relative h-full w-full">
      <div
        className="absolute inset-0"
        style={{ background: `radial-gradient(ellipse at 50% 56%, ${accent}33, transparent 70%)` }}
      />
      <motion.svg
        viewBox="0 0 100 100"
        className="absolute inset-0 m-auto h-3/5 w-3/5"
        initial={{ scale: 0.55, opacity: 0 }}
        animate={{ scale: 1, opacity: 0.85 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      >
        <motion.g
          style={{ transformOrigin: "50px 50px" }}
          animate={{ rotate: 360 }}
          transition={{ duration: 7, repeat: Infinity, ease: "linear" }}
        >
          <polygon points="50,8 88,30 88,70 50,92 12,70 12,30" fill="none" stroke={accent} strokeWidth={1.2} />
          <polygon points="50,24 74,38 74,62 50,76 26,62 26,38" fill="none" stroke={accent} strokeWidth={0.8} opacity={0.6} />
        </motion.g>
      </motion.svg>
      <div
        className="holo-scan absolute inset-0"
      />
      {/* power-up flash near the end of the grow */}
      <motion.div
        className="absolute inset-0"
        style={{ background: `radial-gradient(ellipse at center, ${accent}, transparent 65%)` }}
        initial={{ opacity: 0 }}
        animate={{ opacity: [0, 0.45, 0] }}
        transition={{ duration: 0.6, times: [0, 0.55, 1], ease: "easeOut" }}
      />
    </div>
  );
}

/** Framed mark stand-in for logo / emblem / image entries. Renders the mark
 *  directly (cached image - no canvas remount) so it stays visible throughout. */
function LogoMorph({ display, accent }: { display: DisplayObject; accent: string }) {
  const glow = `drop-shadow(0 0 22px ${accent}80) drop-shadow(0 0 7px ${accent}a6)`;
  const raster =
    display.type === "logo" && !!display.src && /\.(png|jpe?g|webp)$/i.test(display.src);
  return (
    <div className="carbide relative h-full w-full rounded-lg p-2.5">
      <div className="panel-inset holo-scan relative grid h-full w-full place-items-center overflow-hidden rounded px-8">
        {display.type === "logo" && display.src && display.tint && !raster ? (
          // Tinted SVG mark: render as a solid brand-colour silhouette (matches
          // the live CompanyMark) so the colour holds THROUGHOUT the zoom instead
          // of flashing white before the destination page takes over.
          <div
            role="img"
            aria-label={display.label}
            className="h-[46%] w-[72%]"
            style={{
              backgroundColor: display.tint,
              filter: `drop-shadow(0 0 22px ${display.tint}80) drop-shadow(0 0 7px ${display.tint}a6)`,
              transform:
                display.scale && display.scale !== 1
                  ? `scale(${display.scale})`
                  : undefined,
              maskImage: `url(${display.src})`,
              WebkitMaskImage: `url(${display.src})`,
              maskRepeat: "no-repeat",
              WebkitMaskRepeat: "no-repeat",
              maskPosition: "center",
              WebkitMaskPosition: "center",
              maskSize: "contain",
              WebkitMaskSize: "contain",
            }}
          />
        ) : display.type === "logo" && display.src ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={display.src}
            alt={display.label}
            className={`object-contain ${raster ? "max-h-[90%] max-w-full" : "max-h-[46%] max-w-[72%]"}`}
            style={{
              transform:
                display.scale && display.scale !== 1
                  ? `scale(${display.scale})`
                  : undefined,
              ...(raster
                ? { mixBlendMode: "screen" }
                : { filter: `brightness(0) invert(1) ${glow}` }),
            }}
          />
        ) : display.type === "image" ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={display.src} alt={display.alt} className="h-full w-full object-contain p-6" />
        ) : (
          <span
            className="text-center font-display text-3xl font-bold uppercase tracking-tight text-fg/90"
            style={{ textShadow: `0 0 26px ${accent}66` }}
          >
            {display.type === "emblem" || display.type === "logo" ? display.label : ""}
          </span>
        )}
      </div>
    </div>
  );
}
