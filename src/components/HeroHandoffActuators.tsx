"use client";

import { motion, useTransform, type MotionValue } from "framer-motion";

/**
 * The linear-actuator pair for the home-page hero handoff (see useHeroHandoff).
 * Two hydraulic cylinders, one under the left timeline column and one under the
 * right mechanism column. Their rods extend as you scroll down the hero,
 * visibly shoving each assembly up from off-screen; they fade out exactly as
 * the assemblies seat and the gears engage. Fully scroll-linked (reversible)
 * and gated to the home page only - renders nothing elsewhere or under reduced
 * motion.
 *
 * Left actuator shows at lg+ (with the timeline); right at 2xl+ (with the
 * mechanism gutter), so each only appears when the thing it pushes does.
 */
export function HeroHandoffActuators() {
  // Disabled for now. Arav is drawing a specific actuator arrangement; until
  // then the hero handoff settles the timeline + mechanism into place with a
  // short fade (see useHeroHandoff) rather than an actuator-driven lift, which
  // is what was overlapping the hero. The Actuator component below is kept ready
  // to re-wire once the new layout is finalised.
  return null;
}

/** A single vertical hydraulic actuator: cylinder body anchored off the bottom
 *  edge, chrome rod extending upward with `progress`, a clevis cap on top that
 *  meets the rising assembly. */
function Actuator({ progress }: { progress: MotionValue<number> }) {
  // rod visible length grows as the actuator extends
  const rod = useTransform(progress, [0, 1], [12, 168]);
  // fade in as it starts pushing, fade out as the gears take over
  const opacity = useTransform(progress, [0, 0.08, 0.82, 1], [0, 1, 1, 0]);

  return (
    <motion.div style={{ opacity }} className="flex flex-col items-center">
      {/* clevis cap - the pad that presses the assembly up */}
      <div
        className="h-2.5 w-8 rounded-[2px] border border-[#03050a]"
        style={{
          backgroundImage: "linear-gradient(180deg, #8ea0bd, #4b586e)",
          boxShadow: "0 -1px 6px rgba(76,194,255,0.25)",
        }}
      />
      {/* piston rod (chrome) - the extending part */}
      <motion.div
        style={{ height: rod }}
        className="relative w-2.5 overflow-hidden rounded-[1px]"
      >
        <div
          className="absolute inset-0"
          style={{
            backgroundImage:
              "linear-gradient(90deg, #2b3647 0%, #b9c6dc 45%, #eef3fb 52%, #b9c6dc 60%, #2b3647 100%)",
          }}
        />
        {/* accent hydraulic seam */}
        <div className="absolute inset-y-0 left-1/2 w-px -translate-x-1/2 bg-[color:var(--color-accent,#4cc2ff)]/40" />
      </motion.div>
      {/* gland / cylinder head */}
      <div
        className="h-3 w-9 rounded-[2px] border border-[#03050a]"
        style={{
          backgroundImage:
            "linear-gradient(180deg, #3a4a60, var(--color-carbide, #0d1116))",
        }}
      />
      {/* cylinder body - runs off the bottom edge, so it reads as fixed to the
          floor while the rod does the extending */}
      <div
        className="carbide h-44 w-10 rounded-t-[3px] border border-[#03050a]"
        style={{ boxShadow: "inset 0 0 0 1px rgba(140,168,215,0.10)" }}
      >
        <div className="hazard mx-auto mt-2 h-4 w-6 rounded-[1px] opacity-70" />
        {/* feed port glow */}
        <div className="mx-auto mt-3 h-1.5 w-1.5 rounded-full bg-[color:var(--color-accent,#4cc2ff)]/70 shadow-[0_0_6px_var(--color-accent,#4cc2ff)]" />
      </div>
    </motion.div>
  );
}
