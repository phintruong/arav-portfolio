"use client";

import { Suspense, useEffect, useMemo } from "react";
import * as THREE from "three";
import { Canvas } from "@react-three/fiber";
import { OrbitControls, ContactShadows, Edges, useGLTF } from "@react-three/drei";
import type { PlaceholderShape } from "@/lib/types";

/**
 * The interactive turntable scene (code-split, mounted only when in view).
 * The object is rendered as a holographic projection - translucent + emissive
 * with bright edges - rising from a projector base. Camera auto-orbits; drag to
 * spin. Procedural shapes stand in until real .glb models are dropped in.
 */
export default function TurntableScene({
  shape,
  src,
  modelScale = 1,
  accent = "#4cc2ff",
  interactive = true,
}: {
  shape?: PlaceholderShape;
  src?: string;
  modelScale?: number;
  accent?: string;
  interactive?: boolean;
}) {
  return (
    <Canvas
      dpr={[1, 2]}
      camera={{ position: [0.4, 0.7, 4.4], fov: 42 }}
      gl={{ antialias: true, alpha: true }}
      className="!absolute inset-0"
    >
      <ambientLight intensity={0.35} />
      <directionalLight position={[5, 8, 5]} intensity={0.9} />
      <pointLight position={[-4, 1.5, 3]} intensity={22} color={accent} distance={22} />

      <Suspense fallback={null}>
        <group position={[0, 0.26, 0]} rotation={[0.12, 0.4, 0]} scale={1.16}>
          {src ? (
            <GLB src={src} accent={accent} scale={modelScale} />
          ) : (
            <Shape shape={shape ?? "icosahedron"} accent={accent} />
          )}
        </group>
        <Projector accent={accent} />
        <ContactShadows
          position={[0, -1.35, 0]}
          opacity={0.28}
          scale={9}
          blur={3}
          far={3.5}
          resolution={512}
          color={accent}
        />
      </Suspense>

      <OrbitControls
        makeDefault
        autoRotate
        autoRotateSpeed={0.95}
        enableRotate={interactive}
        enableZoom={false}
        enablePan={false}
        minPolarAngle={Math.PI / 2.7}
        maxPolarAngle={Math.PI / 1.75}
      />
    </Canvas>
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
      {/* projected light cone */}
      <mesh position={[0, 1.15, 0]} rotation={[Math.PI, 0, 0]}>
        <coneGeometry args={[0.92, 2.2, 56, 1, true]} />
        <meshBasicMaterial
          color={accent}
          transparent
          opacity={0.08}
          side={2}
          depthWrite={false}
        />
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
}: {
  src: string;
  accent: string;
  scale?: number;
}) {
  const { scene } = useGLTF(src);

  const { root, offset, norm, disposables } = useMemo(() => {
    // Clone so we never mutate drei's cached scene (HMR / multiple mounts).
    // The clone shares the cached geometries, so we must NOT dispose those -
    // only the materials and edge geometries we create here.
    const root = scene.clone(true);
    const disposables: { dispose: () => void }[] = [];

    root.traverse((obj) => {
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
      // bright edge wireframe; threshold keeps only sharp creases so dense CAD
      // meshes stay readable rather than turning into solid line soup.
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
      disposables.push(holo, edgeGeo, edgeMat);
    });

    // center at origin + normalize the largest dimension to a fixed size
    const box = new THREE.Box3().setFromObject(root);
    const size = box.getSize(new THREE.Vector3());
    const center = box.getCenter(new THREE.Vector3());
    const maxDim = Math.max(size.x, size.y, size.z) || 1;
    return { root, offset: center, norm: 2.6 / maxDim, disposables };
  }, [scene, accent]);

  // Free the GPU resources we created when this mount goes away (the turntable
  // unmounts on scroll-out / navigation), so contexts don't leak toward loss.
  useEffect(() => () => disposables.forEach((d) => d.dispose()), [disposables]);

  return (
    <group scale={norm * scale}>
      <primitive object={root} position={[-offset.x, -offset.y, -offset.z]} />
    </group>
  );
}
