"use client";

import { usePathname } from "next/navigation";
import {
  useReducedMotion,
  useScroll,
  useTransform,
  type MotionValue,
} from "framer-motion";
import { useEffect, useState } from "react";

/**
 * Shared "hero handoff" state for the home page only.
 *
 * On `/`, the tall hero owns the first screen. The left timeline rail and the
 * right rack-and-pinion mechanism are parked off-screen below it; a pair of
 * linear actuators (left + right) extend and shove the assemblies up into their
 * seated position. The handoff only begins ONCE THE HERO HAS SCROLLED PAST the
 * top of the viewport (so the rack never overlaps the hero - Arav: "we dont
 * want that"); it then completes over the next ~0.6 viewport. The whole phase is
 * scroll-linked, so scrolling back up retracts the actuators and re-parks
 * everything.
 *
 * `progress` runs 0 (fully parked, actuators retracted) -> 1 (seated, gears
 * engaged). Consumers derive lift / opacity / gear-engage from it.
 *
 * Off the home page, or under reduced motion, `gated` is false: the mechanism
 * and timeline behave as before (always seated, no actuators, no gating).
 */
export function useHeroHandoff(): {
  gated: boolean;
  progress: MotionValue<number>;
  seat: number;
  park: number;
} {
  const pathname = usePathname();
  const reduce = useReducedMotion();
  const gated = pathname === "/" && !reduce;

  const { scrollY } = useScroll();

  // The handoff runs over a scroll window that only OPENS once the hero has
  // fully scrolled past the top of the viewport (start = hero height), so
  // nothing overlaps the hero. It completes ~0.6 viewport later (seat), where
  // the assemblies are seated and the gears engage. Park distance = one
  // viewport, so the assemblies sit fully below the fold at progress 0.
  const [start, setStart] = useState(1);
  const [seat, setSeat] = useState(1);
  const [park, setPark] = useState(1000);

  useEffect(() => {
    if (!gated) return;
    const measure = () => {
      const hero = document.getElementById("hero");
      const h = hero ? hero.offsetHeight : window.innerHeight * 0.92;
      const heroGone = Math.max(1, h);
      setStart(heroGone);
      setSeat(heroGone + window.innerHeight * 0.6);
      setPark(window.innerHeight);
    };
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [gated]);

  // 0 until the hero is gone (start), 1 once the assemblies seat. When not
  // gated, pin to 1 (always seated) so consumers render the resting state with
  // no scroll-linked motion.
  const progress = useTransform(scrollY, [start, seat], gated ? [0, 1] : [1, 1], {
    clamp: true,
  });

  return { gated, progress, seat, park };
}
