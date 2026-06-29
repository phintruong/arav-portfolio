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
  const { rect, vw, vh } = zoom;
  const targetW = Math.min(vw * 0.82, 880);
  const targetH = Math.min(targetW * (rect.height / rect.width), vh * 0.82);
  const targetLeft = (vw - targetW) / 2;
  const targetTop = (vh - targetH) / 2;

  return (
    <motion.div
      className="pointer-events-none fixed inset-0 z-[100]"
      initial={{ opacity: 1 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.4, ease: "easeInOut" }}
    >
      {/* darkening field */}
      <motion.div
        className="absolute inset-0 bg-bg/90 backdrop-blur-[2px]"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.45 }}
      />
      {/* the model, enlarging from the card to centre */}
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
        <div className="panel relative h-full w-full rounded-lg p-2">
          <div className="panel-inset relative h-full w-full overflow-hidden rounded">
            <Turntable
              display={zoom.display}
              accent={zoom.accent}
              eager
              interactive={false}
              className="absolute inset-0"
            />
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
