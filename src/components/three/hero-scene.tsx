"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { ContactShadows, Environment, Lightformer, MeshReflectorMaterial, Sparkles } from "@react-three/drei";
import { Bloom, EffectComposer, N8AO, ToneMapping, Vignette } from "@react-three/postprocessing";
import { ToneMappingMode } from "postprocessing";
import * as THREE from "three";
import type { ModelKind } from "@/lib/products";
import { ProductModel } from "./models";
import { Matte } from "./materials";

export type HeroItem = { kind: ModelKind; color: string; accent: string; scale: number };

const BG = "#15120f";

/**
 * Swaps the product on the plinth with a soft spin-and-scale, so the change
 * reads as one smooth motion instead of a cut.
 */
function Showpiece({ item }: { item: HeroItem }) {
  const group = useRef<THREE.Group>(null);
  const [shown, setShown] = useState(item);
  const phase = useRef<"in" | "out">("in");
  const s = useRef(0);

  useEffect(() => {
    if (item.kind !== shown.kind || item.color !== shown.color) phase.current = "out";
  }, [item, shown]);

  useFrame((state, dt) => {
    const g = group.current;
    if (!g) return;
    const d = Math.min(dt, 0.05);
    const target = phase.current === "out" ? 0 : 1;
    s.current = THREE.MathUtils.damp(s.current, target, phase.current === "out" ? 9 : 4.5, d);
    if (phase.current === "out" && s.current < 0.03) {
      phase.current = "in";
      setShown(item);
    }
    const eased = s.current;
    g.scale.setScalar(Math.max(eased, 0.0001) * shown.scale);
    g.position.y = 0.12 + (1 - eased) * -0.35 + Math.sin(state.clock.elapsedTime * 0.8) * 0.02;
    g.rotation.y += d * (0.25 + (1 - eased) * 6);
  });

  return (
    <group ref={group}>
      <ProductModel kind={shown.kind} color={shown.color} accent={shown.accent} />
    </group>
  );
}

/** The camera drifts toward the pointer for a touch of depth. */
function Rig() {
  const { camera, pointer } = useThree();
  const look = useRef(new THREE.Vector3(0, 0.62, 0));
  useFrame((_, dt) => {
    const d = Math.min(dt, 0.05);
    camera.position.x = THREE.MathUtils.damp(camera.position.x, pointer.x * 0.9, 2.5, d);
    camera.position.y = THREE.MathUtils.damp(camera.position.y, 1.35 + pointer.y * 0.3, 2.5, d);
    camera.lookAt(look.current);
  });
  return null;
}

function Floor({ small }: { small: boolean }) {
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
      <planeGeometry args={[40, 40]} />
      <MeshReflectorMaterial
        blur={[300, 80]}
        resolution={small ? 256 : 512}
        mixBlur={1}
        mixStrength={small ? 6 : 12}
        roughness={0.85}
        depthScale={1.1}
        minDepthThreshold={0.4}
        maxDepthThreshold={1.4}
        color="#0f0d0b"
        metalness={0.2}
        envMapIntensity={0.15}
        mirror={0.6}
      />
    </mesh>
  );
}

export default function HeroScene({ item, onReady }: { item: HeroItem; onReady?: () => void }) {
  const [small] = useState(
    () => typeof window !== "undefined" && window.matchMedia("(max-width: 640px), (pointer: coarse)").matches,
  );
  return (
    <Canvas
      dpr={small ? [1, 1.5] : [1, 2]}
      camera={{ position: [0, 1.35, 5.6], fov: 34 }}
      gl={{ antialias: false, powerPreference: "high-performance" }}
      onCreated={() => onReady?.()}
      aria-hidden
    >
      <color attach="background" args={[BG]} />
      <fog attach="fog" args={[BG, 7, 16]} />
      <Suspense fallback={null}>
        <Rig />
        <ambientLight intensity={0.08} />
        <spotLight position={[2.5, 6, 3]} angle={0.35} penumbra={1} intensity={110} color="#ffe6cc" decay={2} />
        <spotLight position={[-4, 3, -3]} angle={0.5} penumbra={1} intensity={60} color="#9fb8ff" decay={2} />
        <Environment files="/hdri/studio.exr" environmentIntensity={0.45}>
          <Lightformer form="rect" intensity={2} position={[0, 3, 4]} scale={[4, 1.5, 1]} />
          <Lightformer form="rect" intensity={1.5} color="#ffd6a8" position={[-4, 2, 0]} rotation-y={Math.PI / 2} scale={[3, 2, 1]} />
        </Environment>

        {/* plinth */}
        <mesh position={[0, 0.06, 0]} receiveShadow>
          <cylinderGeometry args={[1.35, 1.4, 0.12, 96]} />
          <Matte color="#221d19" roughness={0.55} />
        </mesh>
        <mesh position={[0, 0.121, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[1.3, 1.34, 96]} />
          <meshStandardMaterial color="#ffd9a8" emissive="#ffb870" emissiveIntensity={1.6} toneMapped={false} />
        </mesh>

        <Showpiece item={item} />
        <ContactShadows position={[0, 0.125, 0]} opacity={0.7} scale={4} blur={2.4} far={2.2} resolution={small ? 256 : 512} color="#000" />
        <Floor small={small} />
        <Sparkles count={small ? 18 : 40} scale={[6, 3, 4]} position={[0, 1.6, -1]} size={1.6} speed={0.25} opacity={0.35} color="#ffd9a8" />

        <EffectComposer multisampling={small ? 0 : 4} enableNormalPass={false}>
          <N8AO aoRadius={0.5} intensity={small ? 1.2 : 2} halfRes={small} quality={small ? "performance" : "medium"} />
          <Bloom mipmapBlur luminanceThreshold={1.6} intensity={1} radius={0.75} />
          <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
          <Vignette offset={0.25} darkness={0.6} />
        </EffectComposer>
      </Suspense>
    </Canvas>
  );
}
