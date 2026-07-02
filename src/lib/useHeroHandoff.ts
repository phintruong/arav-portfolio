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
 * On `/`, the left timeline rail and right rack-and-pinion mechanism are treated
 * like hardware mounted below the hero. At the top of the page they sit one
 * hero-height beneath their fixed resting positions; as you scroll down, they
 * translate upward 1:1 until the feed begins. No opacity fade: the viewport
 * simply arrives at them, as if they were always installed below the hero.
 *
 * Consumers use `entryY` for the physical below-hero translation and `seat` for
 * effects that should start after the hardware reaches its resting position.
 *
 * Off the home page, or under reduced motion, `gated` is false: the mechanism
 * and timeline behave as before (always seated, no actuators, no gating).
 */
export function useHeroHandoff(): {
  gated: boolean;
  seat: number;
  entryY: MotionValue<number>;
} {
  const pathname = usePathname();
  const reduce = useReducedMotion();
  const gated = pathname === "/" && !reduce;

  const { scrollY } = useScroll();

  const [seat, setSeat] = useState(1000);

  useEffect(() => {
    if (!gated) return;
    const measure = () => {
      const hero = document.getElementById("hero");
      const h = hero ? hero.offsetHeight : window.innerHeight * 0.92;
      setSeat(Math.max(1, h));
    };
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [gated]);

  // At the top of the page this equals the hero height; as scrollY approaches
  // the feed it falls to 0, leaving the hardware in its fixed resting position.
  const entryY = useTransform(scrollY, [0, seat], gated ? [seat, 0] : [0, 0], {
    clamp: true,
  });

  return { gated, seat, entryY };
}
