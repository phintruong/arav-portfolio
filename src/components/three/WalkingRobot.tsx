"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Edges } from "@react-three/drei";
import * as THREE from "three";

/** A representative quadruped, with paired diagonal legs and articulated knees. */
export function WalkingRobot({ accent, motionEnabled }: { accent: string; motionEnabled: boolean }) {
  const body = useRef<THREE.Group>(null);
  const clock = useRef(0);
  useFrame((_, delta) => {
    if (!body.current || !motionEnabled) return;
    clock.current += Math.min(delta, 0.05);
    body.current.position.y = Math.cos(clock.current * 5.2) * 0.025;
    body.current.rotation.z = Math.sin(clock.current * 2.6) * 0.018;
  });
  return (
    <group ref={body} scale={0.9}>
      <Part accent={accent} size={[1.65, 0.43, 0.78]} position={[0, 0.35, 0]} />
      <Part accent={accent} size={[0.5, 0.25, 0.5]} position={[0.95, 0.52, 0]} />
      <Part accent={accent} size={[0.04, 0.08, 0.38]} position={[1.22, 0.54, 0]} />
      <Part accent={accent} size={[1.12, 0.08, 0.52]} position={[-0.12, 0.61, 0]} />
      {[-1, 1].flatMap((side) => [-1, 1].map((end) => (
        <Leg key={`${side}-${end}`} side={side} end={end} accent={accent} motionEnabled={motionEnabled} />
      )))}
    </group>
  );
}

function Part({ accent, size, position }: { accent: string; size: [number, number, number]; position?: [number, number, number] }) {
  return (
    <mesh position={position}>
      <boxGeometry args={size} />
      <meshStandardMaterial color="#123349" emissive={accent} emissiveIntensity={0.7} transparent opacity={0.62} depthWrite={false} />
      <Edges color={accent} threshold={25} />
    </mesh>
  );
}

function Leg({ side, end, accent, motionEnabled }: { side: number; end: number; accent: string; motionEnabled: boolean }) {
  const hip = useRef<THREE.Group>(null);
  const knee = useRef<THREE.Group>(null);
  const clock = useRef(0);
  useFrame((_, delta) => {
    if (!hip.current || !knee.current || !motionEnabled) return;
    clock.current += Math.min(delta, 0.05);
    const phase = clock.current * 2.6 + (side * end > 0 ? 0 : Math.PI);
    hip.current.rotation.z = Math.sin(phase) * 0.42 + 0.18;
    knee.current.rotation.z = -0.35 - Math.max(0, Math.cos(phase)) * 0.65;
  });
  return (
    <group position={[end * 0.63, 0.3, side * 0.47]}>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.14, 0.14, 0.18, 18]} />
        <meshBasicMaterial color={accent} transparent opacity={0.65} />
      </mesh>
      <group ref={hip} rotation={[0, 0, 0.18]}>
        <Part accent={accent} size={[0.16, 0.57, 0.15]} position={[0, -0.28, 0]} />
        <group ref={knee} position={[0, -0.55, 0]} rotation={[0, 0, -0.35]}>
          <Part accent={accent} size={[0.12, 0.53, 0.12]} position={[0, -0.25, 0]} />
          <Part accent={accent} size={[0.27, 0.09, 0.22]} position={[0.07, -0.53, 0]} />
        </group>
      </group>
    </group>
  );
}
