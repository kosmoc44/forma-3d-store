"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { PerspectiveCamera, View } from "@react-three/drei";
import * as THREE from "three";
import type { ModelKind } from "@/lib/products";
import { ProductModel, useModelHeight } from "./product-model";
import { StudioLights } from "./stage";
import { useMounted } from "@/lib/use-mounted";

const FIT = 1.6;
const DIST = 5.4;
const LIFT = 1.1;

/** Stands still until the card is hovered, then spins, and slows to a stop when the pointer leaves. */
function Spinner({ hovered, children }: { hovered: boolean; children: React.ReactNode }) {
  const ref = useRef<THREE.Group>(null);
  const speed = useRef(0);
  const invalidate = useThree((s) => s.invalidate);
  useEffect(() => {
    if (hovered) invalidate();
  }, [hovered, invalidate]);
  useFrame((_, dt) => {
    if (!ref.current) return;
    const target = hovered ? 1.4 : 0;
    speed.current += (target - speed.current) * Math.min(dt * 4, 1);
    if (!hovered && speed.current < 0.01) {
      speed.current = 0;
      return;
    }
    ref.current.rotation.y += Math.min(dt, 0.05) * speed.current;
    invalidate();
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
  const box = useRef<HTMLDivElement>(null);
  const near = useNear(box);
  if (!mounted) return null;
  return (
    <div ref={box} className="absolute inset-0">
      {/* The model is fetched only when the card comes close to the screen, so it does not slow the first screen. */}
      {near && (
        <View className="absolute inset-0">
          <Suspense fallback={null}>
            <Framing kind={kind} />
            <Spinner hovered={hovered}>
              <ProductModel kind={kind} variant={variant} fit={FIT} />
            </Spinner>
          </Suspense>
          <StudioLights shadowOpacity={0.4} shadowScale={4} shadowResolution={256} lightformer={false} />
        </View>
      )}
    </div>
  );
}

/** Becomes true once the element is within about one screen of the viewport, and stays true. */
function useNear(ref: React.RefObject<HTMLElement | null>) {
  const [near, setNear] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || near) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setNear(true);
          io.disconnect();
        }
      },
      { rootMargin: "100% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [ref, near]);
  return near;
}
