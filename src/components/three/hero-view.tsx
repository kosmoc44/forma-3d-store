"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { PerspectiveCamera, View } from "@react-three/drei";
import * as THREE from "three";
import { ProductModel } from "./models";
import { StudioLights } from "./stage";
import { useMounted } from "@/lib/use-mounted";

function Composition() {
  const group = useRef<THREE.Group>(null);
  useFrame((state, dt) => {
    const g = group.current;
    if (!g) return;
    g.rotation.y += dt * 0.12;
    // gentle tilt toward the pointer
    const tx = state.pointer.y * 0.06;
    g.rotation.x += (tx - g.rotation.x) * Math.min(dt * 2, 1);
  });
  return (
    <group ref={group}>
      <mesh position={[0, -0.06, 0]} receiveShadow>
        <cylinderGeometry args={[2.6, 2.7, 0.12, 96]} />
        <meshStandardMaterial color="#efe6d8" roughness={0.85} />
      </mesh>
      <group position={[-1.2, 0, 0.45]} rotation={[0, 0.7, 0]} scale={0.8}>
        <ProductModel kind="chair" color="#d8ccb6" accent="#a0784f" />
      </group>
      <group position={[1.15, 0, -0.35]} scale={0.95}>
        <ProductModel kind="lamp" color="#d9825b" accent="#c9a46a" />
      </group>
      <group position={[0.75, 0, 1.25]} scale={0.55}>
        <ProductModel kind="vase" color="#2f3a4a" accent="#ffffff" />
      </group>
      <group position={[0.05, 0, -1.65]} scale={0.6}>
        <ProductModel kind="planter" color="#bdb6aa" accent="#5f8f52" />
      </group>
    </group>
  );
}

export function HeroView() {
  const mounted = useMounted();
  if (!mounted) return null;
  return (
    <View className="absolute inset-0">
      <PerspectiveCamera makeDefault fov={30} position={[0, 3.6, 9]} rotation={[-0.32, 0, 0]} />
      <Composition />
      <StudioLights shadowOpacity={0.4} shadowScale={8} />
    </View>
  );
}
