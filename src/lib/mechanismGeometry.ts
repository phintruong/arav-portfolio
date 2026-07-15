export type MechanismGeometry = {
  version: 1;
  assembly: {
    width: number;
    height: number;
  };
  rack: {
    barX: number;
    barWidth: number;
    toothDepth: number;
    toothHeightRatio: number;
    phasePx: number;
    rootInsetY: number;
    shoulderX: number;
    tipInsetY: number;
  };
  pinion: {
    teeth: number;
    radius: number;
    toothDepth: number;
    meshOffset: number;
    topY: number;
    bottomY: number;
    phaseDeg: number;
    rootInset: number;
    tipHalfWidth: number;
    rootHalfWidth: number;
  };
};

/**
 * Production rack-and-pinion geometry. The mechanism CMS uses this same object
 * as its baseline so exported values map directly back to ScrollMechanism.
 */
export const DEFAULT_MECHANISM_GEOMETRY: MechanismGeometry = {
  version: 1,
  assembly: {
    width: 168,
    height: 700,
  },
  rack: {
    barX: -8,
    barWidth: 12,
    toothDepth: 9,
    toothHeightRatio: 0.62,
    phasePx: 0,
    rootInsetY: 2.4,
    shoulderX: 3.6,
    tipInsetY: 2.9,
  },
  pinion: {
    teeth: 11,
    radius: 34,
    toothDepth: 8,
    meshOffset: 1,
    topY: 42,
    bottomY: 658,
    phaseDeg: 0,
    rootInset: 4.5,
    tipHalfWidth: 3.4,
    rootHalfWidth: 6.2,
  },
};

export function cloneMechanismGeometry(
  source: MechanismGeometry = DEFAULT_MECHANISM_GEOMETRY,
): MechanismGeometry {
  return {
    version: 1,
    assembly: { ...source.assembly },
    rack: { ...source.rack },
    pinion: { ...source.pinion },
  };
}

function record(value: unknown): Record<string, unknown> {
  return value !== null && typeof value === "object"
    ? (value as Record<string, unknown>)
    : {};
}

function bounded(
  value: unknown,
  fallback: number,
  min: number,
  max: number,
): number {
  const number = typeof value === "number" ? value : Number(value);
  return Number.isFinite(number) ? Math.min(max, Math.max(min, number)) : fallback;
}

/** Validate imported CMS JSON and clamp it to renderer-safe limits. */
export function parseMechanismGeometry(value: unknown): MechanismGeometry {
  const source = record(value);
  const assembly = record(source.assembly);
  const rack = record(source.rack);
  const pinion = record(source.pinion);
  const fallback = DEFAULT_MECHANISM_GEOMETRY;

  const width = bounded(assembly.width, fallback.assembly.width, 120, 260);
  const height = bounded(assembly.height, fallback.assembly.height, 420, 900);
  const radius = bounded(pinion.radius, fallback.pinion.radius, 20, 56);
  const toothDepth = bounded(pinion.toothDepth, fallback.pinion.toothDepth, 3, 16);

  return {
    version: 1,
    assembly: { width, height },
    rack: {
      barX: bounded(rack.barX, fallback.rack.barX, -30, 30),
      barWidth: bounded(rack.barWidth, fallback.rack.barWidth, 6, 24),
      toothDepth: bounded(rack.toothDepth, fallback.rack.toothDepth, 3, 18),
      toothHeightRatio: bounded(
        rack.toothHeightRatio,
        fallback.rack.toothHeightRatio,
        0.25,
        0.86,
      ),
      phasePx: bounded(rack.phasePx, fallback.rack.phasePx, -30, 30),
      rootInsetY: bounded(rack.rootInsetY, fallback.rack.rootInsetY, 0.5, 6),
      shoulderX: bounded(rack.shoulderX, fallback.rack.shoulderX, 1, 8),
      tipInsetY: bounded(rack.tipInsetY, fallback.rack.tipInsetY, 0.5, 7),
    },
    pinion: {
      teeth: Math.round(bounded(pinion.teeth, fallback.pinion.teeth, 7, 24)),
      radius,
      toothDepth,
      meshOffset: bounded(pinion.meshOffset, fallback.pinion.meshOffset, -8, 10),
      topY: bounded(pinion.topY, radius + toothDepth, radius + toothDepth, height / 2 - 45),
      bottomY: bounded(
        pinion.bottomY,
        height - radius - toothDepth,
        height / 2 + 45,
        height - radius - toothDepth,
      ),
      phaseDeg: bounded(pinion.phaseDeg, fallback.pinion.phaseDeg, -45, 45),
      rootInset: bounded(pinion.rootInset, fallback.pinion.rootInset, 1, 10),
      tipHalfWidth: bounded(pinion.tipHalfWidth, fallback.pinion.tipHalfWidth, 1, 8),
      rootHalfWidth: bounded(pinion.rootHalfWidth, fallback.pinion.rootHalfWidth, 2, 12),
    },
  };
}
