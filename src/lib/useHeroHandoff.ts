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
 * right rack-and-pinion mechanism stay hidden while the hero is up (so they
 * never overlap it - Arav: "we dont want that") and then settle into place with
 * a short fade + rise as the hero scrolls off the top of the viewport, so the
 * sidebar + mechanism are present as soon as the feed begins (Arav: the feed
 * "theres no side bar"). Scroll-linked, so scrolling back up re-hides them.
 *
 * `progress` runs 0 (hidden, hero up) -> 1 (seated + faded in, gears engaged).
 * Consumers derive fade / small settle / gear-engage from it.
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

  // Scroll-linked (NOT time based): the fade begins a bit BEFORE the hero has
  // fully scrolled off (start), so the sidebar + mechanism aren't late, and
  // finishes just as the feed arrives (seat). `park` is a small settle distance
  // (a subtle rise into place), NOT a full-viewport lift - the big lift is what
  // made it overlap the hero.
  const [start, setStart] = useState(1);
  const [seat, setSeat] = useState(1);
  const [park, setPark] = useState(120);

  useEffect(() => {
    if (!gated) return;
    const measure = () => {
      const hero = document.getElementById("hero");
      const h = hero ? hero.offsetHeight : window.innerHeight * 0.92;
      const heroGone = Math.max(1, h);
      const vh = window.innerHeight;
      setStart(Math.max(1, heroGone - vh * 0.2));
      setSeat(heroGone + vh * 0.04);
      setPark(120);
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
