"use client";

import { Suspense, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { PerspectiveCamera, View } from "@react-three/drei";
import * as THREE from "three";
import type { ModelKind } from "@/lib/products";
import { ProductModel, useModelHeight } from "./product-model";
import { StudioLights } from "./stage";
import { useMounted } from "@/lib/use-mounted";

const FIT = 1.6;
const DIST = 5.4;
const LIFT = 1.1;

function Spinner({ hovered, children }: { hovered: boolean; children: React.ReactNode }) {
  const ref = useRef<THREE.Group>(null);
  const speed = useRef(0.25);
  useFrame((_, dt) => {
    if (!ref.current) return;
    const target = hovered ? 1.4 : 0.22;
    speed.current += (target - speed.current) * Math.min(dt * 4, 1);
    ref.current.rotation.y += dt * speed.current;
  });
  return (
    <group ref={ref} rotation={[0, -0.6, 0]}>
      {children}
    </group>
  );
}

/** Aims the card's camera at the middle of the model, so short and tall products sit the same way. */
function Framing({ kind }: { kind: ModelKind }) {
  const mid = useModelHeight(kind, FIT) / 2;
  return (
    <PerspectiveCamera
      makeDefault
      fov={30}
      position={[0, mid + LIFT, DIST]}
      rotation={[-Math.atan(LIFT / DIST), 0, 0]}
    />
  );
}

export function ProductThumb({
  kind,
  variant,
  hovered = false,
}: {
  kind: ModelKind;
  variant?: string;
  hovered?: boolean;
}) {
  const mounted = useMounted();
  if (!mounted) return null;
  return (
    <View className="absolute inset-0">
      <Suspense fallback={null}>
        <Framing kind={kind} />
        <Spinner hovered={hovered}>
          <ProductModel kind={kind} variant={variant} fit={FIT} />
        </Spinner>
      </Suspense>
      <StudioLights shadowOpacity={0.4} shadowScale={4} />
    </View>
  );
}
