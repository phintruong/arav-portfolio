"use client";

import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { ContactShadows, Edges, useGLTF } from "@react-three/drei";
import type { DisplayObject, PlaceholderShape } from "@/lib/types";
import { usePageVisibility } from "@/lib/usePageVisibility";
import { rigRover, animateRover } from "./roverRig";
import { rigWalker, animateWalker } from "./walkerRig";

type Disposable = { dispose: () => void };
type ModelAnimation = Extract<DisplayObject, { type: "model" }>["animation"];

function scheduleIdleTask(
  task: (deadline?: IdleDeadline) => void,
  timeout = 700,
) {
  if (typeof window === "undefined") return () => {};
  const win = window as Window & {
    requestIdleCallback?: (
      callback: IdleRequestCallback,
      options?: IdleRequestOptions,
    ) => number;
    cancelIdleCallback?: (handle: number) => void;
  };

  if (win.requestIdleCallback) {
    const handle = win.requestIdleCallback(task, { timeout });
    return () => win.cancelIdleCallback?.(handle);
  }

  const handle = window.setTimeout(() => task(), 16);
  return () => window.clearTimeout(handle);
}

/** Idle spin of the projection, radians/second. */
const AUTO_SPIN = 0.17;
/** Resting tilt limits when the projection is dragged vertically. */
const PITCH_LIMIT = 0.42;

type SpinState = {
  yaw: number;
  pitch: number;
  velocity: number;
  dragging: boolean;
};

const clamp = (v: number, min: number, max: number) =>
  Math.min(max, Math.max(min, v));

/**
 * The interactive turntable scene (code-split, mounted only when in view).
 * The object is rendered as a holographic projection - translucent + emissive
 * with bright edges - rising from a projector base. The camera is fixed: idle
 * spin and drag rotate the projection itself, so the emitter device stays
 * bolted in place while only the light above it turns. Procedural shapes stand
 * in until real .glb models are dropped in.
 */
export default function TurntableScene({
  shape,
  src,
  modelScale = 1,
  modelRotation,
  accent = "#4cc2ff",
  interactive = true,
  motionEnabled = true,
  modelAnimation,
  onReady,
}: {
  shape?: PlaceholderShape;
  src?: string;
  modelScale?: number;
  modelRotation?: [number, number, number];
  accent?: string;
  interactive?: boolean;
  motionEnabled?: boolean;
  modelAnimation?: ModelAnimation;
  onReady?: () => void;
}) {
  const pageVisible = usePageVisibility();
  const [contextLost, setContextLost] = useState(false);
  // Models can set their own resting tilt; shapes keep the default framing.
  const groupRotation: [number, number, number] =
    src && modelRotation ? modelRotation : [0.12, 0.4, 0];

  const spin = useRef<SpinState>({
    yaw: 0,
    pitch: 0,
    velocity: 0,
    dragging: false,
  });
  const releaseDrag = useRef<(() => void) | null>(null);
  const invalidate = useRef<(() => void) | null>(null);

  // Drag turns the projection, never the camera - the projector base must stay
  // put. Listeners go on the window so a drag survives leaving the bay.
  const startDrag = (event: React.PointerEvent) => {
    if (!interactive || event.button !== 0) return;
    releaseDrag.current?.();

    const state = spin.current;
    state.dragging = true;
    state.velocity = 0;

    let lastX = event.clientX;
    let lastY = event.clientY;
    let lastAt = performance.now();

    const onMove = (e: PointerEvent) => {
      const now = performance.now();
      const dt = Math.max(now - lastAt, 8) / 1000;
      const dYaw = (e.clientX - lastX) * 0.009;
      state.yaw += dYaw;
      state.pitch = clamp(
        state.pitch + (e.clientY - lastY) * 0.005,
        -PITCH_LIMIT,
        PITCH_LIMIT,
      );
      state.velocity = clamp(dYaw / dt, -7, 7);
      lastX = e.clientX;
      lastY = e.clientY;
      lastAt = now;
      invalidate.current?.();
    };

    const end = () => {
      state.dragging = false;
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", end);
      window.removeEventListener("pointercancel", end);
      releaseDrag.current = null;
    };

    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", end);
    window.addEventListener("pointercancel", end);
    releaseDrag.current = end;
  };

  useEffect(() => () => releaseDrag.current?.(), []);

  // The unboxed DisplayBay sizes the canvas via a percentage-height chain, which
  // R3F's ResizeObserver can miss on mount and leave at its 300x150 default
  // (blank hologram). A one-shot resize after mount forces a re-measure to fill
  // the container. Cheap, fires once, and doesn't touch the scene itself.
  useEffect(() => {
    const nudge = () => window.dispatchEvent(new Event("resize"));
    const r = requestAnimationFrame(() => requestAnimationFrame(nudge));
    const t = setTimeout(nudge, 140);
    return () => {
      cancelAnimationFrame(r);
      clearTimeout(t);
    };
  }, []);

  if (contextLost) return null;

  return (
    <Canvas
      frameloop={!pageVisible ? "never" : motionEnabled ? "always" : "demand"}
      dpr={[1, 1.5]}
      camera={{ position: [0.3, 0.8, 5.5], fov: 42 }}
      gl={{ antialias: false, alpha: true, powerPreference: "high-performance" }}
      onCreated={({ gl, invalidate: requestFrame }) => {
        invalidate.current = requestFrame;
        gl.domElement.addEventListener(
          "webglcontextlost",
          (event) => {
            event.preventDefault();
            setContextLost(true);
          },
          { once: true },
        );
      }}
      onPointerDown={startDrag}
      tabIndex={interactive ? 0 : undefined}
      aria-label={interactive ? "3D model. Use arrow keys or drag to rotate." : undefined}
      onKeyDown={(event) => {
        if (!interactive || !["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(event.key)) return;
        event.preventDefault();
        const state = spin.current;
        if (event.key === "ArrowLeft") state.yaw -= 0.15;
        if (event.key === "ArrowRight") state.yaw += 0.15;
        if (event.key === "ArrowUp") state.pitch = clamp(state.pitch - 0.1, -PITCH_LIMIT, PITCH_LIMIT);
        if (event.key === "ArrowDown") state.pitch = clamp(state.pitch + 0.1, -PITCH_LIMIT, PITCH_LIMIT);
        invalidate.current?.();
      }}
      style={interactive ? { cursor: "grab", touchAction: "pan-y" } : undefined}
      className="!absolute inset-0"
    >
      <FitCamera />
      <ambientLight intensity={0.35} />
      <directionalLight position={[5, 8, 5]} intensity={0.9} />
      <pointLight position={[-4, 1.5, 3]} intensity={22} color={accent} distance={22} />

      <Suspense fallback={null}>
        <SceneReady onReady={onReady} />
        <SpinRig spinRef={spin} rest={groupRotation} motionEnabled={motionEnabled}>
          {src ? (
            <GLB src={src} accent={accent} scale={modelScale} motionEnabled={motionEnabled} animation={modelAnimation} />
          ) : (
            <Shape shape={shape ?? "icosahedron"} accent={accent} />
          )}
        </SpinRig>
        <Projector accent={accent} />
        <ContactShadows
          position={[0, -1.35, 0]}
          opacity={0.28}
          scale={9}
          blur={3}
          far={3.5}
          resolution={256}
          color={accent}
          frames={1}
        />
      </Suspense>

    </Canvas>
  );
}

function SceneReady({ onReady }: { onReady?: () => void }) {
  const invalidate = useThree((state) => state.invalidate);
  useEffect(() => {
    onReady?.();
    invalidate();
  }, [onReady, invalidate]);
  return null;
}

function FitCamera() {
  const { camera, size, invalidate } = useThree();
  useEffect(() => {
    camera.position.set(0.3, 0.8, 5.5 / Math.min(size.width / size.height, 1));
    camera.lookAt(0, 0, 0);
    camera.updateProjectionMatrix();
    invalidate();
  }, [camera, size.width, size.height, invalidate]);
  return null;
}

/**
 * Carries the projection's idle spin, drag offset, and post-fling inertia. Only
 * this group turns: the projector, shadow, and camera are all fixed.
 */
function SpinRig({
  spinRef,
  rest,
  children,
  motionEnabled,
}: {
  spinRef: React.RefObject<SpinState>;
  rest: [number, number, number];
  children: React.ReactNode;
  motionEnabled: boolean;
}) {
  const ref = useRef<THREE.Group>(null);

  useFrame((_, delta) => {
    const group = ref.current;
    const state = spinRef.current;
    if (!group || !state) return;

    const dt = Math.min(delta, 0.05);
    if (!state.dragging && motionEnabled) {
      state.yaw += (AUTO_SPIN + state.velocity) * dt;
      // exponential decay, so a fling coasts back down to the idle rate
      state.velocity *= Math.exp(-delta * 3);
      if (Math.abs(state.velocity) < 0.001) state.velocity = 0;
    }

    group.rotation.set(state.pitch, state.yaw, 0);
  });

  return (
    <group ref={ref} position={[0, 0.26, 0]} scale={1.16}>
      <group rotation={rest}>{children}</group>
    </group>
  );
}

/** Holographic projection material: translucent, emissive, no depth write. */
function HoloMaterial({ accent }: { accent: string }) {
  return (
    <meshStandardMaterial
      color="#0e3a55"
      emissive={accent}
      emissiveIntensity={0.95}
      transparent
      opacity={0.52}
      metalness={0}
      roughness={0.6}
      depthWrite={false}
    />
  );
}

/** Holographic projector: a machined emitter device with a glowing lens and the
 *  light cone the hologram is projected up through. */
function Projector({ accent }: { accent: string }) {
  return (
    <group position={[0, -1.32, 0]}>
      {/* machined device housing */}
      <mesh position={[0, -0.16, 0]}>
        <cylinderGeometry args={[0.66, 0.82, 0.24, 56]} />
        <meshStandardMaterial color="#0c1015" metalness={0.75} roughness={0.42} />
      </mesh>
      <mesh position={[0, -0.02, 0]}>
        <cylinderGeometry args={[0.52, 0.66, 0.08, 56]} />
        <meshStandardMaterial color="#1b2433" metalness={0.85} roughness={0.35} />
      </mesh>
      {/* glowing emitter lens */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, 0]}>
        <ringGeometry args={[0.34, 0.5, 56]} />
        <meshBasicMaterial color={accent} transparent opacity={0.95} side={2} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.026, 0]}>
        <circleGeometry args={[0.34, 56]} />
        <meshBasicMaterial color={accent} transparent opacity={0.3} side={2} />
      </mesh>
    </group>
  );
}

/* ── shapes ─────────────────────────────────────────────────── */

function Shape({ shape, accent }: { shape: PlaceholderShape; accent: string }) {
  switch (shape) {
    case "satellite":
      return <Satellite accent={accent} />;
    case "turbine":
      return <Turbine accent={accent} />;
    case "capsule":
      return (
        <Solid accent={accent}>
          <capsuleGeometry args={[0.62, 1.25, 14, 28]} />
        </Solid>
      );
    case "octahedron":
      return (
        <Solid accent={accent}>
          <octahedronGeometry args={[1.5, 0]} />
        </Solid>
      );
    case "dodecahedron":
      return (
        <Solid accent={accent}>
          <dodecahedronGeometry args={[1.35, 0]} />
        </Solid>
      );
    case "torusknot":
      return (
        <Solid accent={accent}>
          <torusKnotGeometry args={[0.85, 0.28, 160, 24]} />
        </Solid>
      );
    case "icosahedron":
    default:
      return (
        <Solid accent={accent}>
          <icosahedronGeometry args={[1.4, 0]} />
        </Solid>
      );
  }
}

function Solid({
  children,
  accent,
  scale = 1,
}: {
  children: React.ReactNode;
  accent: string;
  scale?: number;
}) {
  return (
    <mesh scale={scale}>
      {children}
      <HoloMaterial accent={accent} />
      <Edges threshold={16} color={accent} />
    </mesh>
  );
}

function Satellite({ accent }: { accent: string }) {
  return (
    <group scale={1.05}>
      <Solid accent={accent}>
        <boxGeometry args={[0.95, 0.95, 1.25]} />
      </Solid>
      {[1, -1].map((dir) => (
        <group key={dir}>
          <mesh position={[dir * 0.85, 0, 0]}>
            <boxGeometry args={[0.45, 0.03, 0.18]} />
            <HoloMaterial accent={accent} />
          </mesh>
          <mesh position={[dir * 1.9, 0, 0]}>
            <boxGeometry args={[1.7, 0.04, 0.95]} />
            <HoloMaterial accent={accent} />
            <Edges threshold={1} color={accent} />
          </mesh>
        </group>
      ))}
      <mesh position={[0, 0.72, 0.2]} rotation={[-0.5, 0, 0]}>
        <coneGeometry args={[0.34, 0.18, 24, 1, true]} />
        <HoloMaterial accent={accent} />
        <Edges color={accent} />
      </mesh>
    </group>
  );
}

function Turbine({ accent }: { accent: string }) {
  const blades = Array.from({ length: 7 });
  return (
    <group rotation={[0.5, 0, 0.2]} scale={1.05}>
      <Solid accent={accent}>
        <cylinderGeometry args={[0.34, 0.34, 0.55, 28]} />
      </Solid>
      {blades.map((_, i) => {
        const a = (i / blades.length) * Math.PI * 2;
        return (
          <mesh
            key={i}
            position={[Math.cos(a) * 0.95, 0, Math.sin(a) * 0.95]}
            rotation={[0, -a, 0.55]}
          >
            <boxGeometry args={[1.0, 0.05, 0.36]} />
            <HoloMaterial accent={accent} />
            <Edges threshold={1} color={accent} />
          </mesh>
        );
      })}
    </group>
  );
}

/**
 * Real .glb model rendered to match the procedural shapes: raw CAD materials are
 * swapped for the holographic look (translucent emissive + bright edge wireframe),
 * and the model is auto-centered and auto-fit to a consistent display size so any
 * export (mm or m, off-origin) frames the same. `scale` fine-tunes per entry.
 */
function GLB({
  src,
  accent,
  scale = 1,
  motionEnabled,
  animation,
}: {
  src: string;
  accent: string;
  scale?: number;
  motionEnabled: boolean;
  animation?: ModelAnimation;
}) {
  const { scene } = useGLTF(src, "/draco/");

  const { root, offset, norm, disposables, edgeMeshes, rotors, rover, walker } = useMemo(() => {
    // Clone so we never mutate drei's cached scene (HMR / multiple mounts).
    // The clone shares the cached geometries, so we must NOT dispose those -
    // only the materials and edge geometries we create here.
    const root = scene.clone(true);
    const disposables: Disposable[] = [];
    const edgeMeshes: THREE.Mesh[] = [];
    const propellerBlades: THREE.Object3D[] = [];
    const rover = animation === "rover" ? rigRover(root, disposables) : null;
    const walker = animation === "walker" ? rigWalker(root) : null;

    root.traverse((obj) => {
      if (/^Propeller[_\s]Blade-/i.test(obj.name)) {
        propellerBlades.push(obj);
      }

      const mesh = obj as THREE.Mesh;
      if (!mesh.isMesh || !mesh.geometry) return;
      mesh.castShadow = false;
      mesh.receiveShadow = false;
      // holographic projection material (mirrors <HoloMaterial>)
      const holo = new THREE.MeshStandardMaterial({
        color: "#0e3a55",
        emissive: new THREE.Color(accent),
        emissiveIntensity: 0.9,
        transparent: true,
        opacity: 0.5,
        metalness: 0,
        roughness: 0.6,
        depthWrite: false,
      });
      mesh.material = holo;
      edgeMeshes.push(mesh);
      disposables.push(holo);
    });

    const rotors = buildRotorPivots(propellerBlades);

    // center at origin + normalize the largest dimension to a fixed size
    const box = new THREE.Box3().setFromObject(root);
    const center = box.getCenter(new THREE.Vector3());
    const sphere = box.getBoundingSphere(new THREE.Sphere());
    const diameter = Math.max(sphere.radius * 2, 0.000001);
    return {
      root,
      offset: center,
      // Rotation-safe bounding-sphere fit, but sized up: the previous 2.35
      // target left the holograms reading far too small. The sphere basis keeps
      // every extremity inside the bay through a full turn; edges dissolve into
      // the mask, so a slightly fuller frame is on-brand.
      norm: 2.85 / diameter,
      disposables,
      edgeMeshes,
      rotors,
      rover,
      walker,
    };
  }, [scene, accent, animation]);

  const elapsed = useRef(0);

  useFrame((_, delta) => {
    if (!motionEnabled) return;
    const dt = Math.min(delta, 0.05);
    elapsed.current += dt;
    if (rover) animateRover(rover, elapsed.current, dt);
    if (walker) animateWalker(walker, dt);
    // Slow, stately idle spin (was 34 deg/s, which read as buzzing).
    const spin = dt * 16;
    rotors.forEach(({ pivot, direction }) => {
      pivot.rotation.y += spin * direction;
    });
  });

  // Free the GPU resources we created when this mount goes away (the turntable
  // unmounts on scroll-out / navigation), so contexts don't leak toward loss.
  useEffect(() => () => disposables.forEach((d) => d.dispose()), [disposables]);

  useEffect(() => {
    let cancelled = false;
    let cancelTask: (() => void) | null = null;
    let delayHandle: number | null = null;
    let index = 0;

    const buildEdges = (deadline?: IdleDeadline) => {
      if (cancelled) return;
      const startedAt = performance.now();

      while (index < edgeMeshes.length) {
        const mesh = edgeMeshes[index];
        index += 1;

        if (mesh.geometry) {
          // Build CAD edge overlays in short idle slices so a newly loaded
          // hologram does not pause the scroll-driven gear animation.
          const edgeGeo = new THREE.EdgesGeometry(
            mesh.geometry as THREE.BufferGeometry,
            30,
          );
          const edgeMat = new THREE.LineBasicMaterial({
            color: accent,
            transparent: true,
            opacity: 0.85,
          });
          mesh.add(new THREE.LineSegments(edgeGeo, edgeMat));
          disposables.push(edgeGeo, edgeMat);
        }

        const elapsed = performance.now() - startedAt;
        const hasBudget = deadline
          ? deadline.timeRemaining() > 4 || elapsed < 5
          : elapsed < 6;
        if (!hasBudget) break;
      }

      if (index < edgeMeshes.length) {
        cancelTask = scheduleIdleTask(buildEdges, 700);
      }
    };

    delayHandle = window.setTimeout(() => {
      if (!cancelled) {
        cancelTask = scheduleIdleTask(buildEdges, 1600);
      }
    }, 900);

    return () => {
      cancelled = true;
      if (delayHandle !== null) window.clearTimeout(delayHandle);
      cancelTask?.();
    };
  }, [accent, disposables, edgeMeshes]);

  return (
    <group scale={norm * scale}>
      <primitive object={root} position={[-offset.x, -offset.y, -offset.z]} />
      <DroneRotorOverlays rotors={rotors} offset={offset} accent={accent} motionEnabled={motionEnabled} />
    </group>
  );
}

function DroneRotorOverlays({
  rotors,
  offset,
  accent,
  motionEnabled,
}: {
  rotors: { direction: number; center: THREE.Vector3 }[];
  offset: THREE.Vector3;
  accent: string;
  motionEnabled: boolean;
}) {
  if (rotors.length === 0) return null;

  return (
    <>
      {rotors.map((rotor, i) => (
        <RotorOverlay
          key={i}
          center={rotor.center}
          offset={offset}
          direction={rotor.direction}
          accent={accent}
          motionEnabled={motionEnabled}
        />
      ))}
    </>
  );
}

function RotorOverlay({
  center,
  offset,
  direction,
  accent,
  motionEnabled,
}: {
  center: THREE.Vector3;
  offset: THREE.Vector3;
  direction: number;
  accent: string;
  motionEnabled: boolean;
}) {
  const ref = useRef<THREE.Group>(null);

  useFrame((_, delta) => {
    if (!ref.current || !motionEnabled) return;
    // Keep the blur-disc overlay in step with the slowed rotor spin (was 42).
    ref.current.rotation.y += delta * 20 * direction;
  });

  return (
    <group
      ref={ref}
      renderOrder={20}
      position={[
        center.x - offset.x,
        center.y - offset.y + 0.006,
        center.z - offset.z,
      ]}
    >
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.105, 0.118, 48]} />
        <meshBasicMaterial
          color={accent}
          transparent
          opacity={0.2}
          depthWrite={false}
          depthTest={false}
        />
      </mesh>
      {[
        { angle: 0, length: 0.24, width: 0.019, opacity: 0.7 },
        { angle: Math.PI * 0.86, length: 0.18, width: 0.014, opacity: 0.36 },
        { angle: Math.PI * 1.52, length: 0.14, width: 0.011, opacity: 0.22 },
      ].map(({ angle, length, width, opacity }) => (
        <mesh key={angle} rotation={[0, angle, 0]}>
          <boxGeometry args={[length, 0.004, width]} />
          <meshBasicMaterial
            color={accent}
            transparent
            opacity={opacity}
            depthWrite={false}
            depthTest={false}
          />
        </mesh>
      ))}
    </group>
  );
}

function buildRotorPivots(blades: THREE.Object3D[]) {
  const groups = new Map<string, THREE.Object3D[]>();

  blades.forEach((blade) => {
    // The drone model has two blade meshes per motor. Group by quadrant so each
    // pair spins around a shared hub instead of each blade spinning in place.
    const x = blade.position.x >= 0 ? "r" : "l";
    const z = blade.position.z >= 0 ? "f" : "b";
    const key = `${x}-${z}`;
    groups.set(key, [...(groups.get(key) ?? []), blade]);
  });

  return [...groups.values()]
    .map((rotorBlades) => {
      const parent = rotorBlades[0]?.parent;
      if (!parent) return null;

      const center = rotorBlades.reduce(
        (sum, blade) => sum.add(blade.position),
        new THREE.Vector3(),
      ).multiplyScalar(1 / rotorBlades.length);

      const pivot = new THREE.Group();
      pivot.name = "animated-propeller-pivot";
      pivot.position.copy(center);
      parent.add(pivot);

      rotorBlades.forEach((blade) => {
        blade.position.sub(center);
        pivot.add(blade);
      });

      const direction = center.x * center.z >= 0 ? 1 : -1;
      return { pivot, direction, center };
    })
    .filter(
      (rotor): rotor is { pivot: THREE.Group; direction: number; center: THREE.Vector3 } =>
        rotor !== null,
    );
}
