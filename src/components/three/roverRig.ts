import * as THREE from "three";
import map from "./rover-rig.json";

type RoverRig = { wheels: THREE.Group[]; arm: THREE.Group | null };

/** Triangle ranges recovered from the disconnected CAD parts in rover.glb.
 * The map records the source hash; regenerate it when replacing that asset.
 * Bake the export transform once so all joint axes use its native Z-up frame.
 */
export function rigRover(root: THREE.Object3D, disposables: { dispose(): void }[]): RoverRig | null {
  let source: THREE.Mesh | undefined;
  root.traverse((object) => {
    if ((object as THREE.Mesh).isMesh) source = object as THREE.Mesh;
  });
  if (!source?.geometry.index ||
      source.geometry.index.count !== map.indexCount ||
      source.geometry.attributes.position.count !== map.vertexCount) return null;

  root.updateMatrixWorld(true);
  const geometry = source.geometry.clone().applyMatrix4(source.matrixWorld);
  disposables.push(geometry);
  const index = geometry.index!;
  const assigned = new Uint8Array(index.count);
  const rig: RoverRig = { wheels: [], arm: null };

  const makePart = (indices: number[], name: string, pivot: number[]) => {
    const part = new THREE.BufferGeometry();
    // Share immutable vertex data; each part has its own triangle index.
    for (const [key, attribute] of Object.entries(geometry.attributes)) part.setAttribute(key, attribute);
    part.setIndex(indices);
    part.computeBoundingBox();
    part.computeBoundingSphere();
    disposables.push(part);
    const mesh = new THREE.Mesh(part, source!.material);
    mesh.name = name;
    mesh.position.set(-pivot[0], -pivot[1], -pivot[2]);
    const joint = new THREE.Group();
    joint.name = `${name}-pivot`;
    joint.position.set(pivot[0], pivot[1], pivot[2]);
    joint.add(mesh);
    root.add(joint);
    return joint;
  };

  for (const part of map.parts) {
    const indices: number[] = [];
    for (const [start, count] of part.ranges) {
      for (let i = start; i < start + count; i++) {
        assigned[i] = 1;
        indices.push(index.getX(i));
      }
    }
    const pivot = makePart(indices, part.name, part.pivot);
    if (part.name === "arm") rig.arm = pivot;
    else rig.wheels.push(pivot);
  }
  const body: number[] = [];
  for (let i = 0; i < index.count; i++) if (!assigned[i]) body.push(index.getX(i));
  makePart(body, "rover-body", [0, 0, 0]);
  source.removeFromParent();
  return rig;
}

/** A slow traverse, then a short arm inspection, repeating without a reset. */
export function animateRover(rig: RoverRig, time: number, delta: number) {
  const cycle = (time % 14) / 14;
  const drive = cycle < 0.5 ? Math.sin(cycle * Math.PI * 2) : 0;
  for (const wheel of rig.wheels) wheel.rotation.y += delta * drive * 1.25;
  if (rig.arm) {
    const inspect = cycle >= 0.5 ? Math.sin((cycle - 0.5) * Math.PI * 2) ** 2 : 0;
    rig.arm.rotation.y = -0.24 * inspect;
    rig.arm.rotation.z = 0.12 * inspect;
  }
}
