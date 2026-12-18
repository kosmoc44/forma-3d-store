"use client";

import { Suspense, useEffect, useMemo, useRef, type MutableRefObject } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { EffectComposer, N8AO, ToneMapping, Vignette } from "@react-three/postprocessing";
import { ToneMappingMode } from "postprocessing";
import * as THREE from "three";
import { ProductModel } from "./product-model";
import { StudioLights } from "./stage";

const BG = "#15120f";
const FIT = 2.4;

const smooth = (a: number, b: number, t: number) => THREE.MathUtils.smoothstep(t, a, b);

/** Moves `p` towards `target`; asks for another frame while it is still on its way. */
function follow(p: { current: number }, target: number, lambda: number, dt: number, invalidate: () => void) {
  p.current = THREE.MathUtils.damp(p.current, target, lambda, dt);
  if (Math.abs(p.current - target) < 1e-4) p.current = target;
  else invalidate();
}

/** The sofa turns a full circle in the first third of the scroll, then holds still. */
function Turntable({ progress, variant }: { progress: MutableRefObject<number>; variant: string }) {
  const root = useRef<THREE.Group>(null);
  const p = useRef(0);
  const first = useRef(true);
  const invalidate = useThree((s) => s.invalidate);
  useFrame((_, dt) => {
    const d = first.current ? 100 : Math.min(dt, 0.05);
    first.current = false;
    follow(p, progress.current, 6, d, invalidate);
    const turn = smooth(0, 0.36, p.current) * Math.PI * 2 - 0.5;
    if (root.current) root.current.rotation.y = turn;
  });
  return (
    <group ref={root}>
      <ProductModel kind="velvet-sofa" variant={variant} fit={FIT} />
    </group>
  );
}

/** Camera: a wide view while it turns and changes colour, then a slow move in close to the velvet. */
function Rig({ progress }: { progress: MutableRefObject<number> }) {
  const { camera, pointer, size, invalidate } = useThree();
  const look = useMemo(() => new THREE.Vector3(), []);
  const p = useRef(0);
  const first = useRef(true);
  useFrame((_, dt) => {
    // On the first frame jump straight to the right spot, so the camera never flies in from the default.
    const d = first.current ? 100 : Math.min(dt, 0.05);
    first.current = false;
    follow(p, progress.current, 4, d, invalidate);
    const t = p.current;
    const narrow = size.width < size.height;
    const close = smooth(0.66, 0.95, t);
    const side = narrow ? 0 : -0.85;
    const dist = THREE.MathUtils.lerp(narrow ? 10 : 6, narrow ? 4.2 : 3, close);
    const height = THREE.MathUtils.lerp(1.7, 1.05, close) + pointer.y * 0.15;
    const x = THREE.MathUtils.lerp(side, narrow ? 0.5 : -1.1, close) + pointer.x * 0.35;
    const before = camera.position.clone();
    camera.position.x = THREE.MathUtils.damp(camera.position.x, x, 3, d);
    camera.position.y = THREE.MathUtils.damp(camera.position.y, height, 3, d);
    camera.position.z = THREE.MathUtils.damp(camera.position.z, dist, 3, d);
    if (before.distanceToSquared(camera.position) > 1e-8) invalidate();
    look.set(THREE.MathUtils.lerp(side, narrow ? 0.45 : -0.75, close), THREE.MathUtils.lerp(narrow ? 0.1 : 0.45, 0.45, close), 0);
    camera.lookAt(look);
  });
  return null;
}

/** Scrolling and mouse moves change the picture, so they ask for a new frame. */
function RedrawOnInput() {
  const invalidate = useThree((s) => s.invalidate);
  useEffect(() => {
    const on = () => invalidate();
    window.addEventListener("scroll", on, { passive: true });
    window.addEventListener("pointermove", on, { passive: true });
    window.addEventListener("resize", on);
    return () => {
      window.removeEventListener("scroll", on);
      window.removeEventListener("pointermove", on);
      window.removeEventListener("resize", on);
    };
  }, [invalidate]);
  return null;
}

export default function StoryScene({
  progress,
  variant,
  active,
}: {
  progress: MutableRefObject<number>;
  variant: string;
  active: boolean;
}) {
  const small = useMemo(
    () => typeof window !== "undefined" && window.matchMedia("(max-width: 640px), (pointer: coarse)").matches,
    [],
  );
  return (
    <Canvas
      frameloop={active ? "demand" : "never"}
      dpr={small ? [1, 1.5] : [1, 1.25]}
      camera={{ position: [0, 1.7, 5.2], fov: 32 }}
      gl={{ antialias: false, powerPreference: "high-performance" }}
      aria-hidden
    >
      <color attach="background" args={[BG]} />
      <RedrawOnInput />
      <Suspense fallback={null}>
        <Rig progress={progress} />
        <spotLight position={[2.5, 6, 3]} angle={0.45} penumbra={1} intensity={28} color="#ffe6cc" decay={2} />
        <spotLight position={[-4, 3, -3]} angle={0.5} penumbra={1} intensity={14} color="#cfe0ff" decay={2} />
        <Turntable progress={progress} variant={variant} />
        <StudioLights shadowOpacity={0.8} shadowScale={7} shadowResolution={small ? 256 : 512} />
        <EffectComposer multisampling={small ? 0 : 4} enableNormalPass={false}>
          <N8AO aoRadius={0.4} intensity={small ? 1.2 : 1.8} halfRes quality={small ? "performance" : "medium"} />
          <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
          <Vignette offset={0.25} darkness={0.55} />
        </EffectComposer>
      </Suspense>
    </Canvas>
  );
}
