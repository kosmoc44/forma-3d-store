"use client";

/*
 * Product viewer staging is based on the pmndrs example "baking-soft-shadows"
 * (AccumulativeShadows + RandomizedLight + Center + OrbitControls).
 * Source: https://github.com/pmndrs/examples/tree/main/examples/baking-soft-shadows
 * MIT License, Copyright (c) 2024 Poimandres. Adapted for Forma: real product
 * models, colour variants, a studio HDRI, auto-rotate and touch-friendly controls.
 */

import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import { Canvas } from "@react-three/fiber";
import { AccumulativeShadows, Environment, Lightformer, OrbitControls, RandomizedLight } from "@react-three/drei";
import { Pause, Play, RotateCcw, Hand } from "lucide-react";
import type { ModelKind } from "@/lib/products";
import { ProductModel, useModelHeight } from "./product-model";

const FIT = 2;

function isSmallScreen() {
  return typeof window !== "undefined" && window.matchMedia("(max-width: 640px), (pointer: coarse)").matches;
}

type Controls = React.ComponentRef<typeof OrbitControls>;

function Stage({
  kind,
  variant,
  auto,
  small,
  controls,
  onReady,
}: {
  kind: ModelKind;
  variant?: string;
  auto: boolean;
  small: boolean;
  controls: React.RefObject<Controls | null>;
  onReady: () => void;
}) {
  const mid = useModelHeight(kind, FIT) / 2;
  // AccumulativeShadows remembers the materials it saw when it last rendered and puts them back
  // on every frame. After a colour change Stage renders again: the model puts the new materials
  // back first (its layout effect runs before the shadows' one), then the shadows start over.
  const [paint, setPaint] = useState(0);
  const onMaterials = useCallback(() => setPaint((n) => n + 1), []);
  useEffect(() => {
    const t = setTimeout(onReady, 120);
    return () => clearTimeout(t);
  }, [onReady]);
  return (
    <>
      <ProductModel kind={kind} variant={variant} fit={FIT} rotation={[0, -0.5, 0]} onMaterials={onMaterials} repaint={paint} />
      <AccumulativeShadows
        key={kind}
        temporal
        frames={small ? 60 : 100}
        color="#6b4a2f"
        colorBlend={2}
        toneMapped
        alphaTest={0.75}
        opacity={1.6}
        scale={8}
        position={[0, 0.001, 0]}
      >
        <RandomizedLight intensity={Math.PI} amount={8} radius={4} ambient={0.5} position={[5, 5, -10]} bias={0.001} />
      </AccumulativeShadows>
      <Environment files="/hdri/studio.exr" environmentIntensity={0.9}>
        <Lightformer form="rect" intensity={2} position={[0, 4, 3]} scale={[5, 2, 1]} />
        <Lightformer form="rect" intensity={1} position={[-4, 2, -2]} scale={[3, 2, 1]} />
      </Environment>
      <OrbitControls
        ref={controls}
        makeDefault
        target={[0, mid, 0]}
        enablePan={false}
        minDistance={2.6}
        maxDistance={9}
        minPolarAngle={0.15}
        maxPolarAngle={Math.PI / 2 - 0.04}
        autoRotate={auto}
        autoRotateSpeed={1.2}
        enableDamping
      />
    </>
  );
}

export default function ProductViewer({ kind, variant }: { kind: ModelKind; variant?: string }) {
  const [small] = useState(isSmallScreen);
  const [ready, setReady] = useState(false);
  const [auto, setAuto] = useState(true);
  const [touched, setTouched] = useState(false);
  const controls = useRef<Controls | null>(null);
  const onReady = useCallback(() => setReady(true), []);

  const reset = () => {
    const c = controls.current;
    if (!c) return;
    c.object.position.set(...START);
    c.update();
  };

  return (
    <div className="relative h-full w-full" data-lenis-prevent>
      {!ready && (
        <div className="absolute inset-0 grid place-items-center">
          <div className="size-10 animate-spin rounded-full border-2 border-muted-foreground/30 border-t-accent" />
        </div>
      )}
      <Canvas
        shadows
        className={`transition-opacity duration-700 ${ready ? "opacity-100" : "opacity-0"}`}
        dpr={small ? [1, 1.5] : [1, 1.5]}
        camera={{ position: START, fov: 32 }}
        gl={{ antialias: true, powerPreference: "high-performance" }}
        onPointerDown={() => setTouched(true)}
        aria-label="Interactive 3D view of the product"
        role="img"
      >
        <Suspense fallback={null}>
          <Stage kind={kind} variant={variant} auto={auto} small={small} controls={controls} onReady={onReady} />
        </Suspense>
      </Canvas>

      <div className="pointer-events-none absolute inset-x-0 bottom-4 flex items-center justify-between px-4">
        <span
          className={`pointer-events-none inline-flex items-center gap-2 rounded-full bg-card/85 px-3 py-1.5 text-xs text-muted-foreground backdrop-blur transition-opacity duration-500 ${touched ? "opacity-0" : "opacity-100"}`}
        >
          <Hand className="size-3.5" /> Drag to rotate<span className="hidden sm:inline"> · Scroll or pinch to zoom</span>
        </span>
        <div className="pointer-events-auto flex gap-2">
          <button
            type="button"
            onClick={() => setAuto((a) => !a)}
            className="grid size-9 place-items-center rounded-full bg-card/90 shadow-sm backdrop-blur transition hover:bg-card"
            aria-label={auto ? "Stop rotation" : "Start rotation"}
            title={auto ? "Stop rotation" : "Start rotation"}
          >
            {auto ? <Pause className="size-4" /> : <Play className="size-4" />}
          </button>
          <button
            type="button"
            onClick={reset}
            className="grid size-9 place-items-center rounded-full bg-card/90 shadow-sm backdrop-blur transition hover:bg-card"
            aria-label="Reset view"
            title="Reset view"
          >
            <RotateCcw className="size-4" />
          </button>
        </div>
      </div>
    </div>
  );
}

const START: [number, number, number] = [2.7, 1.8, 3.8];
