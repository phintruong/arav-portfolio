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

interface ZoomState {
  href: string;
  rect: { left: number; top: number; width: number; height: number };
  accent: string;
  vw: number;
  vh: number;
}

type StartZoom = (
  href: string,
  rect: { left: number; top: number; width: number; height: number },
  accent: string,
) => void;

const ZoomContext = createContext<StartZoom>(() => {});
export const useZoom = () => useContext(ZoomContext);

/**
 * "Zoom into the page" navigation. Clicking a project model grows a warp panel
 * from the model's rect to fullscreen while the route swaps underneath, then
 * fades to reveal the detail page — so it never reads as a hard navigation.
 * Lives in the root layout so it persists across the route change.
 */
export function ZoomProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const reduce = useReducedMotion();
  const [zoom, setZoom] = useState<ZoomState | null>(null);
  const target = useRef<string | null>(null);

  const start = useCallback<StartZoom>(
    (href, rect, accent) => {
      if (reduce) {
        router.push(href);
        return;
      }
      target.current = href;
      setZoom({
        href,
        rect,
        accent,
        vw: window.innerWidth,
        vh: window.innerHeight,
      });
      router.push(href);
    },
    [router, reduce],
  );

  // once we've arrived at the destination, hold a beat then dismiss
  useEffect(() => {
    if (zoom && target.current && pathname === target.current) {
      const t = setTimeout(() => setZoom(null), 460);
      return () => clearTimeout(t);
    }
  }, [pathname, zoom]);

  return (
    <ZoomContext.Provider value={start}>
      {children}
      <AnimatePresence>
        {zoom && (
          <motion.div
            key="zoom"
            className="pointer-events-none fixed inset-0 z-[100]"
            initial={{ opacity: 1 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4, ease: "easeInOut" }}
          >
            {/* warp panel: grows from the model to fullscreen */}
            <motion.div
              className="absolute overflow-hidden rounded-lg"
              initial={{
                left: zoom.rect.left,
                top: zoom.rect.top,
                width: zoom.rect.width,
                height: zoom.rect.height,
                opacity: 0.25,
              }}
              animate={{
                left: 0,
                top: 0,
                width: zoom.vw,
                height: zoom.vh,
                opacity: 1,
              }}
              transition={{ duration: 0.55, ease: [0.65, 0, 0.35, 1] }}
              style={{
                background: `radial-gradient(circle at center, ${zoom.accent}33, #050507 55%)`,
              }}
            />
            {/* shockwave ring */}
            <motion.div
              className="absolute rounded-full border"
              style={{ borderColor: zoom.accent }}
              initial={{
                left: zoom.rect.left + zoom.rect.width / 2,
                top: zoom.rect.top + zoom.rect.height / 2,
                width: 0,
                height: 0,
                x: "-50%",
                y: "-50%",
                opacity: 0.8,
              }}
              animate={{
                left: zoom.vw / 2,
                top: zoom.vh / 2,
                width: zoom.vw * 1.5,
                height: zoom.vw * 1.5,
                opacity: 0,
              }}
              transition={{ duration: 0.6, ease: "easeOut" }}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </ZoomContext.Provider>
  );
}
