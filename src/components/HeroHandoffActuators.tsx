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
  // short fade (see useHeroHandoff), which avoids overlapping the hero.
  return null;
}
