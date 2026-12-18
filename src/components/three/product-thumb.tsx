"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { PerspectiveCamera, View } from "@react-three/drei";
import * as THREE from "three";
import type { ModelKind } from "@/lib/products";
import { ProductModel } from "./models";
import { StudioLights } from "./stage";
import { useMounted } from "@/lib/use-mounted";

function Spinner({ hovered, children }: { hovered: boolean; children: React.ReactNode }) {
  const ref = useRef<THREE.Group>(null);
  const speed = useRef(0.25);
  useFrame((_, dt) => {
    if (!ref.current) return;
    const target = hovered ? 1.6 : 0.25;
    speed.current += (target - speed.current) * Math.min(dt * 4, 1);
    ref.current.rotation.y += dt * speed.current;
  });
  return (
    <group ref={ref} rotation={[0, -0.5, 0]}>
      {children}
    </group>
  );
}

const CAM_Y = 2.05;
const CAM_Z = 5.9;
const TARGET_Y = 0.92;

export function ProductThumb({
  kind,
  color,
  accent,
  hovered = false,
  distance = CAM_Z,
}: {
  kind: ModelKind;
  color: string;
  accent: string;
  hovered?: boolean;
  distance?: number;
}) {
  const mounted = useMounted();
  if (!mounted) return null;
  return (
    <View className="absolute inset-0">
      <PerspectiveCamera
        makeDefault
        fov={30}
        position={[0, CAM_Y, distance]}
        rotation={[-Math.atan((CAM_Y - TARGET_Y) / distance), 0, 0]}
      />
      <Spinner hovered={hovered}>
        <ProductModel kind={kind} color={color} accent={accent} />
      </Spinner>
      <StudioLights shadowOpacity={0.35} />
    </View>
  );
}
