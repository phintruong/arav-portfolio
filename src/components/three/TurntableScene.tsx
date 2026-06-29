"use client";

import { Suspense } from "react";
import { Canvas } from "@react-three/fiber";
import { OrbitControls, ContactShadows, Edges, useGLTF } from "@react-three/drei";
import type { PlaceholderShape } from "@/lib/types";

/**
 * The interactive turntable scene (code-split, mounted only when in view).
 * A showroom pedestal: object centered, camera auto-orbits slowly, drag to
 * spin. Procedural shapes stand in until real .glb models are dropped in.
 */
export default function TurntableScene({
  shape,
  src,
  accent = "#4cc2ff",
  interactive = true,
}: {
  shape?: PlaceholderShape;
  src?: string;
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
      <ambientLight intensity={0.7} />
      <directionalLight position={[5, 8, 5]} intensity={2.4} />
      <directionalLight position={[-6, 2, -4]} intensity={0.6} color={accent} />
      <pointLight position={[-4, 1.5, 3]} intensity={28} color={accent} distance={22} />

      <Suspense fallback={null}>
        <group position={[0, 0.15, 0]} rotation={[0.12, 0.4, 0]}>
          {src ? <GLB src={src} /> : <Shape shape={shape ?? "icosahedron"} accent={accent} />}
        </group>
        <ContactShadows
          position={[0, -1.35, 0]}
          opacity={0.55}
          scale={9}
          blur={2.8}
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

/** Dark metal mesh with an accent edge wireframe - the house look. */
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
      <meshStandardMaterial color="#10161f" metalness={0.6} roughness={0.3} />
      <Edges threshold={16} color={accent} />
    </mesh>
  );
}

function Satellite({ accent }: { accent: string }) {
  return (
    <group scale={1.05}>
      {/* bus */}
      <Solid accent={accent}>
        <boxGeometry args={[0.95, 0.95, 1.25]} />
      </Solid>
      {/* solar arrays */}
      {[1, -1].map((dir) => (
        <group key={dir}>
          <mesh position={[dir * 0.85, 0, 0]}>
            <boxGeometry args={[0.45, 0.03, 0.18]} />
            <meshStandardMaterial color="#10161f" metalness={0.6} roughness={0.3} />
          </mesh>
          <mesh position={[dir * 1.9, 0, 0]}>
            <boxGeometry args={[1.7, 0.04, 0.95]} />
            <meshStandardMaterial
              color="#0a2a44"
              metalness={0.4}
              roughness={0.45}
              emissive={accent}
              emissiveIntensity={0.12}
            />
            <Edges threshold={1} color={accent} />
          </mesh>
        </group>
      ))}
      {/* dish */}
      <mesh position={[0, 0.72, 0.2]} rotation={[-0.5, 0, 0]}>
        <coneGeometry args={[0.34, 0.18, 24, 1, true]} />
        <meshStandardMaterial
          color="#0d1620"
          metalness={0.5}
          roughness={0.4}
          side={2}
        />
        <Edges color={accent} />
      </mesh>
    </group>
  );
}

function Turbine({ accent }: { accent: string }) {
  const blades = Array.from({ length: 7 });
  return (
    <group rotation={[0.5, 0, 0.2]} scale={1.05}>
      {/* hub */}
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
            <meshStandardMaterial color="#10161f" metalness={0.62} roughness={0.28} />
            <Edges threshold={1} color={accent} />
          </mesh>
        );
      })}
    </group>
  );
}

function GLB({ src }: { src: string }) {
  const { scene } = useGLTF(src);
  return <primitive object={scene} />;
}
