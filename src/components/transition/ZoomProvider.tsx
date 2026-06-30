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

interface ZoomInput {
  href: string;
  rect: Rect;
  accent: string;
  display: DisplayObject;
}

interface ZoomState extends ZoomInput {
  vw: number;
  vh: number;
}

const ZoomContext = createContext<(input: ZoomInput) => void>(() => {});
export const useZoom = () => useContext(ZoomContext);

/**
 * "Model enlarges into the page" navigation. Clicking a project grows the model
 * from its card rect to a large centered view while the route swaps underneath,
 * then crossfades to the detail page. Lives in the root layout so it survives
 * the navigation. No-ops under reduced motion.
 */
export function ZoomProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const reduce = useReducedMotion();
  const [zoom, setZoom] = useState<ZoomState | null>(null);
  const target = useRef<string | null>(null);

  const start = useCallback(
    (input: ZoomInput) => {
      if (reduce) {
        router.push(input.href);
        return;
      }
      target.current = input.href;
      setZoom({ ...input, vw: window.innerWidth, vh: window.innerHeight });
      router.push(input.href);
    },
    [router, reduce],
  );

  // once the destination has loaded, hold briefly then dismiss (the overlay
  // exits with a blur so it hands off to the real model instead of popping)
  useEffect(() => {
    if (zoom && target.current && pathname === target.current) {
      const t = setTimeout(() => setZoom(null), 380);
      return () => clearTimeout(t);
    }
  }, [pathname, zoom]);

  return (
    <ZoomContext.Provider value={start}>
      {children}
      <AnimatePresence>
        {zoom && <ZoomOverlay zoom={zoom} />}
      </AnimatePresence>
    </ZoomContext.Provider>
  );
}

function ZoomOverlay({ zoom }: { zoom: ZoomState }) {
  const { rect, vw, vh, display } = zoom;
  const is3D = display.type === "placeholder" || display.type === "model";

  // Land where the detail page's display sits, so the model reads as morphing /
  // handing off into the destination rather than crossfading from centre.
  const md = vw >= 768;
  const px = vw >= 640 ? 32 : 20;
  const gap = 56;
  const contentW = Math.min(vw - px * 2, 1152);
  const contentLeft = (vw - contentW) / 2;

  let targetW: number;
  let targetH: number;
  let targetLeft: number;
  let targetTop: number;
  if (md) {
    const colW = (contentW - gap) / 2;
    targetW = colW;
    targetH = Math.min(440, vh * 0.6);
    targetLeft = contentLeft + contentW - colW;
    targetTop = Math.min(168, vh * 0.24);
  } else {
    targetW = contentW;
    targetH = Math.min(360, vh * 0.5);
    targetLeft = contentLeft;
    targetTop = vh * 0.26;
  }

  return (
    <motion.div
      className="pointer-events-none fixed inset-0 z-[100]"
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
      {/* the display, enlarging from the card toward the detail-page slot, then
          blurring out so it hands off to the page's real (live) display */}
      <motion.div
        className="absolute"
        initial={{
          left: rect.left,
          top: rect.top,
          width: rect.width,
          height: rect.height,
          filter: "blur(0px)",
        }}
        animate={{
          left: targetLeft,
          top: targetTop,
          width: targetW,
          height: targetH,
          filter: "blur(0px)",
        }}
        exit={{ filter: "blur(6px)", opacity: 0 }}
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
    <div className="relative h-full w-full">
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
        style={{
          WebkitMaskImage: "radial-gradient(ellipse 80% 90% at 50% 50%, #000 60%, transparent 100%)",
          maskImage: "radial-gradient(ellipse 80% 90% at 50% 50%, #000 60%, transparent 100%)",
        }}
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
        {display.type === "logo" && display.src ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={display.src}
            alt={display.label}
            className={`object-contain ${raster ? "max-h-[74%] max-w-[90%]" : "max-h-[44%] max-w-[70%]"}`}
            style={raster ? { mixBlendMode: "screen" } : { filter: `brightness(0) invert(1) ${glow}` }}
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
