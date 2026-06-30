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
import { Turntable } from "@/components/three/Turntable";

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

  // once the destination has loaded, hold briefly then dismiss
  useEffect(() => {
    if (zoom && target.current && pathname === target.current) {
      const t = setTimeout(() => setZoom(null), 520);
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
      transition={{ duration: 0.45, ease: "easeInOut" }}
    >
      {/* darkening field */}
      <motion.div
        className="absolute inset-0 bg-bg/85 backdrop-blur-[2px]"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.45 }}
      />
      {/* the model, enlarging from the card toward the detail-page display */}
      <motion.div
        className="absolute"
        initial={{
          left: rect.left,
          top: rect.top,
          width: rect.width,
          height: rect.height,
        }}
        animate={{
          left: targetLeft,
          top: targetTop,
          width: targetW,
          height: targetH,
        }}
        transition={{ duration: 0.62, ease: [0.6, 0, 0.2, 1] }}
      >
        {is3D ? (
          // frameless: the projected hologram morphing into the detail model
          <div className="relative h-full w-full">
            <Turntable
              display={display}
              accent={zoom.accent}
              eager
              interactive={false}
              className="absolute inset-0"
            />
          </div>
        ) : (
          <div className="carbide relative h-full w-full rounded-lg p-2.5">
            <div className="panel-inset relative h-full w-full overflow-hidden rounded">
              <Turntable
                display={display}
                accent={zoom.accent}
                eager
                interactive={false}
                className="absolute inset-0"
              />
            </div>
          </div>
        )}
      </motion.div>
    </motion.div>
  );
}
