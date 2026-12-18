"use client";

import { Suspense, useMemo, useRef, type MutableRefObject } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { RoundedBox } from "@react-three/drei";
import { Bloom, EffectComposer, N8AO, ToneMapping, Vignette } from "@react-three/postprocessing";
import { ToneMappingMode } from "postprocessing";
import * as THREE from "three";
import { Fabric, Wood } from "./materials";
import { StudioLights } from "./stage";
import { ColorRipple } from "./color-ripple";

const BG = "#15120f";
const LEGS: [number, number][] = [
  [-0.55, 0.45],
  [0.55, 0.45],
  [-0.55, -0.45],
  [0.55, -0.45],
];

const smooth = (a: number, b: number, t: number) => THREE.MathUtils.smoothstep(t, a, b);

/**
 * The Arc chair, built from separate parts so scroll can pull it apart
 * into an exploded view and put it back together.
 */
function ExplodedChair({ progress, color }: { progress: MutableRefObject<number>; color: string }) {
  const root = useRef<THREE.Group>(null);
  const seat = useRef<THREE.Group>(null);
  const cushion = useRef<THREE.Group>(null);
  const back = useRef<THREE.Group>(null);
  const legs = useRef<THREE.Group>(null);
  const p = useRef(0);

  useFrame((state, dt) => {
    const d = Math.min(dt, 0.05);
    p.current = THREE.MathUtils.damp(p.current, progress.current, 6, d);
    const t = p.current;
    // 0 → 0.33: a full turn; 0.33 → 0.66: hold for the colours; 0.66 → 1: pull apart
    const turn = smooth(0, 0.36, t) * Math.PI * 2 + 0.55 + Math.sin(state.clock.elapsedTime * 0.4) * 0.05;
    const ex = smooth(0.68, 0.92, t);
    if (root.current) root.current.rotation.y = turn - ex * 0.35;
    if (back.current) {
      back.current.position.set(0, 0.95 + ex * 0.85, -0.15 - ex * 0.55);
    }
    if (cushion.current) cushion.current.position.y = 0.86 + ex * 0.55;
    if (seat.current) seat.current.position.y = 0.66 + ex * 0.15;
    if (legs.current) {
      legs.current.position.y = -ex * 0.35;
      legs.current.scale.setScalar(1 + ex * 0.02);
    }
  });

  return (
    <group ref={root}>
      <group ref={legs}>
        {LEGS.map(([x, z], i) => (
          <mesh key={i} position={[x, 0.25, z]} rotation={[z > 0 ? 0.15 : -0.15, 0, x > 0 ? -0.12 : 0.12]} castShadow>
            <cylinderGeometry args={[0.04, 0.028, 0.55, 16]} />
            <Wood color="#a0784f" />
          </mesh>
        ))}
      </group>
      <group ref={seat} position={[0, 0.66, 0.05]}>
        <RoundedBox args={[1.45, 0.32, 1.2]} radius={0.14} smoothness={6} castShadow receiveShadow>
          <Fabric color={color} repeatBy={3} />
        </RoundedBox>
      </group>
      <group ref={cushion} position={[0, 0.86, 0.08]}>
        <RoundedBox args={[1.15, 0.12, 0.95]} radius={0.06} smoothness={4} castShadow receiveShadow>
          <Fabric color={color} repeatBy={3} />
        </RoundedBox>
      </group>
      <group ref={back}>
        <mesh rotation={[0.1, 0, 0]} castShadow receiveShadow>
          <torusGeometry args={[0.62, 0.17, 32, 96, Math.PI]} />
          <Fabric color={color} repeatBy={6} />
        </mesh>
      </group>
    </group>
  );
}

/** Camera moves in a slow arc with the scroll, and a little with the pointer. */
function Rig({ progress }: { progress: MutableRefObject<number> }) {
  const { camera, pointer, size } = useThree();
  const look = useMemo(() => new THREE.Vector3(), []);
  const p = useRef(0);
  useFrame((_, dt) => {
    const d = Math.min(dt, 0.05);
    p.current = THREE.MathUtils.damp(p.current, progress.current, 4, d);
    const t = p.current;
    const narrow = size.width < size.height;
    const dist = (narrow ? 8.4 : 5.6) + smooth(0.66, 0.95, t) * (narrow ? 2.4 : 1.6) - smooth(0.33, 0.6, t) * 0.6;
    const height = 1.6 + smooth(0.66, 0.95, t) * 0.6 + pointer.y * 0.2;
    const side = narrow ? 0 : -1.15;
    camera.position.x = THREE.MathUtils.damp(camera.position.x, side + pointer.x * 0.5, 3, d);
    camera.position.y = THREE.MathUtils.damp(camera.position.y, height, 3, d);
    camera.position.z = THREE.MathUtils.damp(camera.position.z, dist, 3, d);
    look.set(side, (narrow ? 0.05 : 0.75) + smooth(0.66, 0.95, t) * 0.35, 0);
    camera.lookAt(look);
  });
  return null;
}

export default function StoryScene({
  progress,
  color,
  active,
}: {
  progress: MutableRefObject<number>;
  color: string;
  active: boolean;
}) {
  const small = useMemo(
    () => typeof window !== "undefined" && window.matchMedia("(max-width: 640px), (pointer: coarse)").matches,
    [],
  );
  return (
    <Canvas
      frameloop={active ? "always" : "never"}
      dpr={small ? [1, 1.5] : [1, 1.75]}
      camera={{ position: [0, 1.6, 5.6], fov: 32 }}
      gl={{ antialias: false, powerPreference: "high-performance" }}
      aria-hidden
    >
      <color attach="background" args={[BG]} />
      <Suspense fallback={null}>
        <Rig progress={progress} />
        <spotLight position={[2.5, 6, 3]} angle={0.4} penumbra={1} intensity={30} color="#ffe6cc" decay={2} />
        <ExplodedChair progress={progress} color={color} />
        <ColorRipple color={color} />
        <StudioLights shadowOpacity={0.75} shadowScale={7} shadowResolution={small ? 256 : 512} />
        <EffectComposer multisampling={small ? 0 : 4} enableNormalPass={false}>
          <N8AO aoRadius={0.5} intensity={small ? 1.2 : 2} halfRes={small} quality={small ? "performance" : "medium"} />
          <Bloom mipmapBlur luminanceThreshold={2.5} intensity={0.4} />
          <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
          <Vignette offset={0.25} darkness={0.55} />
        </EffectComposer>
      </Suspense>
    </Canvas>
  );
}
