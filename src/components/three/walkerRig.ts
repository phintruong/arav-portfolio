import * as THREE from "three";

/**
 * Kinematic rig for walking-robot.glb: four Klann legs (two per side) driven by
 * one shaft. There is no physics engine here, and none is needed: a Klann leg is
 * a planar six-bar with one degree of freedom, so every joint follows from the
 * crank angle by two circle-circle intersections. Turning the main shaft is the
 * only input, exactly like the real robot.
 *
 * Pivot locations are the hole centres of the CAD parts, in each part's own mesh
 * coordinates (cm). Link lengths and the assembled branch are read from the rest
 * pose at rig time, so the solve always agrees with the exported assembly.
 */
type P3 = [number, number, number];
const HOLES = {
  crank: { axis: [0, 0, -1.2], pin: [0, 0, 1.2] },
  lowerRocker: { fixed: [0, 0, -1.436], moving: [0, 0, 1.436] },
  upperRocker: { fixed: [0, 0, 2.316], moving: [0, 0, -2.316] },
  coupler: { pin: [-0.029, -2.389, 0], rocker: [-0.332, 2.882, 0], leg: [-2.18, 7.173, 0] },
  leg: { coupler: [-8.225, 7.783, 0], rocker: [-2.948, 1.728, 0], foot: [-15.899, 11.139, 0] },
} satisfies Record<string, Record<string, P3>>;

/** Shaft speed, radians/second. */
const SHAFT_SPEED = 2.1;

/** Mechanism-plane point. Links turn about the linkage X axis, so the plane is
 *  (y, z) and a positive angle here is a positive rotation about +X. */
type P2 = { y: number; z: number };

type Part = { obj: THREE.Object3D; base: THREE.Matrix4 };

type Leg = {
  lowerPivot: P2;
  upperPivot: P2;
  couplerSpan: number;
  lowerLength: number;
  legSpan: number;
  upperLength: number;
  lowerBranch: number;
  upperBranch: number;
  rest: { pin: P2; knee: P2; hip: P2; ankle: P2; foot: P2 };
  lower: Part;
  upper: Part;
  coupler: Part;
  leg: Part;
};

type Side = { axis: P2; radius: number; restAngle: number; direction: number; crank: Part; legs: Leg[] };

export type WalkerRig = {
  sides: Side[];
  shaft: { parts: Part[]; pivot: THREE.Vector3 };
  carriage: THREE.Group;
  ground: number;
  angle: number;
};

const originalName = (obj: THREE.Object3D) => (obj.userData?.name as string | undefined) ?? obj.name;
const sub = (a: P2, b: P2): P2 => ({ y: a.y - b.y, z: a.z - b.z });
const span = (a: P2, b: P2) => Math.hypot(a.y - b.y, a.z - b.z);
const heading = (from: P2, to: P2) => Math.atan2(to.z - from.z, to.y - from.y);
const cross = (a: P2, b: P2) => a.y * b.z - a.z * b.y;

function makePart(obj: THREE.Object3D): Part {
  obj.updateMatrix();
  obj.matrixAutoUpdate = false;
  return { obj, base: obj.matrix.clone() };
}

/** A hole centre, carried from mesh coordinates into the link's parent frame. */
function holeIn(link: THREE.Object3D, hole: P3): P2 {
  const point = new THREE.Vector3(...hole);
  const solid = link.children[0];
  if (solid) {
    solid.updateMatrix();
    point.applyMatrix4(solid.matrix);
  }
  link.updateMatrix();
  point.applyMatrix4(link.matrix);
  return { y: point.y, z: point.z };
}

/** Joint at `r1` from `c1` and `r2` from `c2`, on the requested side of c1->c2. */
function joint(c1: P2, r1: number, c2: P2, r2: number, branch: number): P2 | null {
  const d = span(c1, c2);
  if (d < 1e-9) return null;
  const a = (r1 * r1 - r2 * r2 + d * d) / (2 * d);
  const h2 = r1 * r1 - a * a;
  if (h2 < 0) return null;
  const h = Math.sqrt(h2) * branch;
  const ey = (c2.y - c1.y) / d;
  const ez = (c2.z - c1.z) / d;
  return { y: c1.y + a * ey - h * ez, z: c1.z + a * ez + h * ey };
}

const branchOf = (c1: P2, c2: P2, at: P2) => (cross(sub(c2, c1), sub(at, c1)) >= 0 ? 1 : -1);

const m1 = new THREE.Matrix4();
const m2 = new THREE.Matrix4();

/** Rigid planar move: carry the rest point `from` to `to`, turned by `angle`. */
function place(part: Part, from: P2, to: P2, angle: number) {
  part.obj.matrix
    .makeTranslation(0, to.y, to.z)
    .multiply(m1.makeRotationX(angle))
    .multiply(m2.makeTranslation(0, -from.y, -from.z))
    .multiply(part.base);
  part.obj.matrixWorldNeedsUpdate = true;
}

function solveLeg(leg: Leg, pin: P2) {
  const knee = joint(pin, leg.couplerSpan, leg.lowerPivot, leg.lowerLength, leg.lowerBranch);
  if (!knee) return null;
  const couplerTurn = heading(pin, knee) - heading(leg.rest.pin, leg.rest.knee);
  const c = Math.cos(couplerTurn);
  const s = Math.sin(couplerTurn);
  const arm = sub(leg.rest.hip, leg.rest.pin);
  const hip = { y: pin.y + arm.y * c - arm.z * s, z: pin.z + arm.y * s + arm.z * c };
  const ankle = joint(hip, leg.legSpan, leg.upperPivot, leg.upperLength, leg.upperBranch);
  if (!ankle) return null;
  const legTurn = heading(hip, ankle) - heading(leg.rest.hip, leg.rest.ankle);
  return { knee, couplerTurn, hip, ankle, legTurn };
}

function footHeight(leg: Leg, hip: P2, legTurn: number) {
  const toe = sub(leg.rest.foot, leg.rest.hip);
  return hip.y + toe.y * Math.cos(legTurn) - toe.z * Math.sin(legTurn);
}

const pinAt = (side: Side, shaft: number): P2 => {
  const a = side.restAngle + side.direction * shaft;
  return { y: side.axis.y + side.radius * Math.cos(a), z: side.axis.z + side.radius * Math.sin(a) };
};

/** Height of the lowest foot at a shaft angle (what the robot stands on). */
function lowestFoot(sides: Side[], shaft: number) {
  let lowest = Infinity;
  for (const side of sides) {
    const pin = pinAt(side, shaft);
    for (const leg of side.legs) {
      const pose = solveLeg(leg, pin);
      if (pose) lowest = Math.min(lowest, footHeight(leg, pose.hip, pose.legTurn));
    }
  }
  return lowest;
}

export function rigWalker(root: THREE.Object3D): WalkerRig | null {
  let shaftGroup: THREE.Object3D | undefined;
  const linkages: THREE.Object3D[] = [];
  root.traverse((obj) => {
    const name = originalName(obj);
    if (/^LINKAGE/.test(name)) linkages.push(obj);
    else if (obj.children.some((child) => /^Drive Axle/i.test(originalName(child)))) shaftGroup = obj;
  });
  if (!shaftGroup || linkages.length === 0) return null;

  const axle = shaftGroup.children.find((child) => /^Drive Axle/i.test(originalName(child)));
  if (!axle) return null;
  root.updateMatrixWorld(true);
  const shaftAxis = new THREE.Vector3().setFromMatrixColumn(shaftGroup.matrixWorld, 2).normalize();

  const sides: Side[] = [];
  for (const linkage of linkages) {
    const find = (pattern: RegExp) => linkage.children.find((child) => pattern.test(originalName(child)));
    const crankLink = find(/^Linkage B0/);
    if (!crankLink) return null;
    const axis = holeIn(crankLink, HOLES.crank.axis);
    const restPin = holeIn(crankLink, HOLES.crank.pin);

    const legs: Leg[] = [];
    for (const [rockers, mirrored] of [[1, false], [2, true]] as const) {
      const lower = find(new RegExp(`^Linkage B3:${rockers}`));
      const upper = find(new RegExp(`^Linkage B6:${rockers}`));
      const coupler = find(mirrored ? /^Linkage B2-4 MIR/ : /^Linkage B2-4:/);
      const legLink = find(mirrored ? /^Linkage B5-7 MIR/ : /^Linkage B5-7:/);
      if (!lower || !upper || !coupler || !legLink) return null;

      const lowerPivot = holeIn(lower, HOLES.lowerRocker.fixed);
      const upperPivot = holeIn(upper, HOLES.upperRocker.fixed);
      const rest = {
        pin: holeIn(coupler, HOLES.coupler.pin),
        knee: holeIn(coupler, HOLES.coupler.rocker),
        hip: holeIn(coupler, HOLES.coupler.leg),
        ankle: holeIn(legLink, HOLES.leg.rocker),
        foot: holeIn(legLink, HOLES.leg.foot),
      };
      legs.push({
        lowerPivot,
        upperPivot,
        couplerSpan: span(rest.pin, rest.knee),
        lowerLength: span(lowerPivot, rest.knee),
        legSpan: span(rest.hip, rest.ankle),
        upperLength: span(upperPivot, rest.ankle),
        lowerBranch: branchOf(rest.pin, lowerPivot, rest.knee),
        upperBranch: branchOf(rest.hip, upperPivot, rest.ankle),
        rest,
        lower: makePart(lower),
        upper: makePart(upper),
        coupler: makePart(coupler),
        leg: makePart(legLink),
      });
    }

    // The two linkages face opposite ways, so the one shaft turns each crank in
    // the opposite sense within its own frame.
    const linkageAxis = new THREE.Vector3().setFromMatrixColumn(linkage.matrixWorld, 0);
    sides.push({
      axis,
      radius: span(axis, restPin),
      restAngle: heading(axis, restPin),
      direction: Math.sign(shaftAxis.dot(linkageAxis)) || 1,
      crank: makePart(crankLink),
      legs,
    });
  }

  // Everything rides in a carriage so the chassis can settle onto whichever
  // feet are planted while the floor stays put.
  const carriage = new THREE.Group();
  carriage.name = "walker-carriage";
  for (const child of [...root.children]) carriage.add(child);
  root.add(carriage);

  let ground = Infinity;
  for (let i = 0; i < 90; i++) ground = Math.min(ground, lowestFoot(sides, (i / 90) * Math.PI * 2));

  return {
    sides,
    shaft: {
      parts: shaftGroup.children.map(makePart),
      pivot: axle.position.clone(),
    },
    carriage,
    ground,
    angle: 0,
  };
}

export function animateWalker(rig: WalkerRig, delta: number) {
  rig.angle = (rig.angle + delta * SHAFT_SPEED) % (Math.PI * 2);
  const shaft = rig.angle;

  const { pivot } = rig.shaft;
  for (const part of rig.shaft.parts) {
    part.obj.matrix
      .makeTranslation(pivot.x, pivot.y, 0)
      .multiply(m1.makeRotationZ(shaft))
      .multiply(m2.makeTranslation(-pivot.x, -pivot.y, 0))
      .multiply(part.base);
    part.obj.matrixWorldNeedsUpdate = true;
  }

  let lowest = Infinity;
  for (const side of rig.sides) {
    place(side.crank, side.axis, side.axis, side.direction * shaft);
    const pin = pinAt(side, shaft);
    for (const leg of side.legs) {
      const pose = solveLeg(leg, pin);
      if (!pose) continue;
      place(leg.lower, leg.lowerPivot, leg.lowerPivot, heading(leg.lowerPivot, pose.knee) - heading(leg.lowerPivot, leg.rest.knee));
      place(leg.upper, leg.upperPivot, leg.upperPivot, heading(leg.upperPivot, pose.ankle) - heading(leg.upperPivot, leg.rest.ankle));
      place(leg.coupler, leg.rest.pin, pin, pose.couplerTurn);
      place(leg.leg, leg.rest.hip, pose.hip, pose.legTurn);
      lowest = Math.min(lowest, footHeight(leg, pose.hip, pose.legTurn));
    }
  }

  if (Number.isFinite(lowest)) rig.carriage.position.y = rig.ground - lowest;
}
