"use client";

import { useEffect, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

/** A soft ring that runs out across the floor each time the colour changes. */
export function ColorRipple({ color }: { color: string }) {
  const mesh = useRef<THREE.Mesh>(null);
  const mat = useRef<THREE.MeshBasicMaterial>(null);
  const t = useRef(1);
  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    t.current = 0;
  }, [color]);
  useFrame((_, dt) => {
    t.current = Math.min(t.current + dt * 0.9, 1);
    const k = t.current;
    if (mesh.current) mesh.current.scale.setScalar(0.6 + k * 3.2);
    if (mat.current) mat.current.opacity = (1 - k) * 0.55;
  });
  return (
    <mesh ref={mesh} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.004, 0]}>
      <ringGeometry args={[0.9, 1, 96]} />
      <meshBasicMaterial ref={mat} color={color} transparent opacity={0} toneMapped={false} depthWrite={false} />
    </mesh>
  );
}

