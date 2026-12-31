/**
 * Normalized geometry for the right-gutter rack-and-pinion mechanism.
 *
 * Values are ratios, not rendered pixels. The 168 x 700 viewBox is only the
 * authored coordinate system; ScrollMechanism scales that coordinate system to
 * the available gutter and viewport, then converts scroll travel through the
 * same scale so the rack and pinions continue to roll without slipping.
 */

export const SCROLL_MECHANISM_VIEWBOX = {
  width: 168,
  height: 700,
} as const;

const TUNED_RATIOS = {
  rack: {
    barXToWidth: -0.047619047619047616,
    barWidthToWidth: 0.07142857142857142,
    toothDepthToWidth: 0.05357142857142857,
    toothHeightToPitch: 0.62,
    phaseToPitch: 2.031765230960366,
    rootInsetToPitch: 0.16254121847682926,
    shoulderToToothDepth: 0.4,
    tipInsetToPitch: 0.19640397232616869,
  },
  pinion: {
    teeth: 10,
    // Original pinion size (R = 34 in the 168-wide viewBox). A prior "scale
    // proportionally" pass shrank this to ~23.5, which read as undersized; the
    // rack pitch and every tooth ratio derive from the radius, so the mesh stays
    // valid at the larger size.
    radiusToWidth: 0.20238095238095238,
    toothDepthToRadius: 0.3404255319148936,
    meshOffsetToRadius: 0.05319148936170213,
    topYToHeight: 0.060714285714285714,
    bottomYToHeight: 0.9392857142857143,
    phaseTurns: 0.001388888888888889,
    rootInsetToRadius: 0.19148936170212766,
    tipHalfWidthToPitch: 0.2302667261755081,
    rootHalfWidthToPitch: 0.41989814773180895,
  },
} as const;

export function resolveScrollMechanismGeometry(
  width = SCROLL_MECHANISM_VIEWBOX.width,
  height = SCROLL_MECHANISM_VIEWBOX.height,
) {
  const pinionRadius = width * TUNED_RATIOS.pinion.radiusToWidth;
  const rackPitch =
    (2 * Math.PI * pinionRadius) / TUNED_RATIOS.pinion.teeth;

  return {
    assembly: { width, height },
    rack: {
      barX: width * TUNED_RATIOS.rack.barXToWidth,
      barWidth: width * TUNED_RATIOS.rack.barWidthToWidth,
      toothDepth: width * TUNED_RATIOS.rack.toothDepthToWidth,
      toothHeight: rackPitch * TUNED_RATIOS.rack.toothHeightToPitch,
      pitch: rackPitch,
      phase: rackPitch * TUNED_RATIOS.rack.phaseToPitch,
      rootInsetY: rackPitch * TUNED_RATIOS.rack.rootInsetToPitch,
      shoulderX:
        width *
        TUNED_RATIOS.rack.toothDepthToWidth *
        TUNED_RATIOS.rack.shoulderToToothDepth,
      tipInsetY: rackPitch * TUNED_RATIOS.rack.tipInsetToPitch,
    },
    pinion: {
      teeth: TUNED_RATIOS.pinion.teeth,
      radius: pinionRadius,
      toothDepth: pinionRadius * TUNED_RATIOS.pinion.toothDepthToRadius,
      meshOffset: pinionRadius * TUNED_RATIOS.pinion.meshOffsetToRadius,
      topY: height * TUNED_RATIOS.pinion.topYToHeight,
      bottomY: height * TUNED_RATIOS.pinion.bottomYToHeight,
      phaseDeg: TUNED_RATIOS.pinion.phaseTurns * 360,
      rootInset: pinionRadius * TUNED_RATIOS.pinion.rootInsetToRadius,
      tipHalfWidth: rackPitch * TUNED_RATIOS.pinion.tipHalfWidthToPitch,
      rootHalfWidth: rackPitch * TUNED_RATIOS.pinion.rootHalfWidthToPitch,
    },
  };
}
