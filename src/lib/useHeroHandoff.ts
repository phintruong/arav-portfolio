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
 * linear actuators (left + right) extend as you scroll DOWN the hero and shove
 * the assemblies up into their seated position. Once the hero is only ~1/4
 * visible (3/4 scrolled away) the assemblies are seated, the gears engage and
 * the timeline is revealed. The whole phase is scroll-linked, so scrolling back
 * up retracts the actuators and re-parks everything.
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

  // Seat point = scroll distance at which the hero is 1/4 visible (3/4 gone),
  // i.e. 0.75 * hero height. Park distance = one viewport, so the assemblies
  // sit fully below the fold at progress 0. Both measured on mount + resize.
  const [seat, setSeat] = useState(1);
  const [park, setPark] = useState(1000);

  useEffect(() => {
    if (!gated) return;
    const measure = () => {
      const hero = document.getElementById("hero");
      const h = hero ? hero.offsetHeight : window.innerHeight * 0.92;
      setSeat(Math.max(1, h * 0.75));
      setPark(window.innerHeight);
    };
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [gated]);

  // 0 at the top of the page, 1 once the hero is scrolled to the seat point.
  // When not gated, pin to 1 (always seated) so consumers render the resting
  // state with no scroll-linked motion.
  const progress = useTransform(scrollY, [0, seat], gated ? [0, 1] : [1, 1], {
    clamp: true,
  });

  return { gated, progress, seat, park };
}
