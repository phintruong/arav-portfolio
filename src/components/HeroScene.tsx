"use client";

import { useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Edges, Stars } from "@react-three/drei";
import type { Group } from "three";
import { usePageVisibility } from "@/lib/usePageVisibility";

/**
 * Hero centerpiece - a slowly rotating faceted core inside thin orbital rings,
 * over a drifting star field. Abstract + futuristic (not a rocket). Non-
 * interactive so it never competes with the page scroll.
 */
export default function HeroScene({ accent = "#4cc2ff" }: { accent?: string }) {
  const pageVisible = usePageVisibility();
  const [contextLost, setContextLost] = useState(false);

  if (contextLost) return <HeroSceneFallback />;

  return (
    <Canvas
      frameloop={pageVisible ? "always" : "never"}
      dpr={[1, 1.5]}
      camera={{ position: [0, 0, 6.5], fov: 45 }}
      gl={{ alpha: true, antialias: false, powerPreference: "high-performance" }}
      onCreated={({ gl }) => {
        gl.domElement.addEventListener(
          "webglcontextlost",
          (event) => {
            event.preventDefault();
            setContextLost(true);
          },
          { once: true },
        );
      }}
      className="!absolute inset-0"
    >
      <ambientLight intensity={0.6} />
      <directionalLight position={[5, 5, 5]} intensity={2} />
      <pointLight position={[-5, -2, -3]} intensity={24} color={accent} distance={32} />
      <Stars radius={60} depth={36} count={1200} factor={4.5} saturation={0} fade speed={0.45} />
      <Core accent={accent} />
    </Canvas>
  );
}

function HeroSceneFallback() {
  return (
    <div className="grid h-full w-full place-items-center" aria-hidden="true">
      <div className="h-72 w-72 rotate-45 border border-accent/35 shadow-[0_0_80px_rgba(76,194,255,0.12)]" />
    </div>
  );
}

function Core({ accent }: { accent: string }) {
  const ref = useRef<Group>(null);
  useFrame((_, delta) => {
    if (!ref.current) return;
    ref.current.rotation.y += delta * 0.16;
    ref.current.rotation.x += delta * 0.045;
  });

  return (
    <group ref={ref}>
      {/* solid faceted core */}
      <mesh>
        <icosahedronGeometry args={[1.7, 0]} />
        <meshStandardMaterial color="#0c1219" metalness={0.7} roughness={0.22} />
        <Edges threshold={8} color={accent} />
      </mesh>
      {/* glowing wireframe cage */}
      <mesh>
        <icosahedronGeometry args={[1.95, 1]} />
        <meshBasicMaterial color={accent} wireframe transparent opacity={0.16} />
      </mesh>

      {/* orbital rings */}
      <mesh rotation={[Math.PI / 2.3, 0, 0]}>
        <torusGeometry args={[2.75, 0.02, 8, 96]} />
        <meshBasicMaterial color={accent} />
      </mesh>
      <mesh rotation={[Math.PI / 2.75, 0.6, 0.3]}>
        <torusGeometry args={[3.15, 0.016, 8, 96]} />
        <meshBasicMaterial color={accent} transparent opacity={0.6} />
      </mesh>
      <mesh rotation={[Math.PI / 2.1, -0.5, -0.4]}>
        <torusGeometry args={[3.55, 0.01, 8, 96]} />
        <meshBasicMaterial color="#9bd9ff" transparent opacity={0.4} />
      </mesh>
    </group>
  );
}
