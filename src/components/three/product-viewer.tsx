"use client";

import { Suspense, useRef, useState } from "react";
import { Canvas } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import { Pause, Play, RotateCcw, Hand } from "lucide-react";
import type { ModelKind } from "@/lib/products";
import { ProductModel } from "./models";
import { StudioLights } from "./stage";

const START: [number, number, number] = [3, 1.9, 4.4];

export default function ProductViewer({ kind, color, accent }: { kind: ModelKind; color: string; accent: string }) {
  const [auto, setAuto] = useState(true);
  const [touched, setTouched] = useState(false);
  const controls = useRef<React.ComponentRef<typeof OrbitControls>>(null);

  const reset = () => {
    const c = controls.current;
    if (!c) return;
    c.object.position.set(...START);
    c.target.set(0, 0.9, 0);
    c.update();
  };

  return (
    <div className="relative h-full w-full">
      <Canvas
        shadows={false}
        dpr={[1, 2]}
        camera={{ position: START, fov: 32 }}
        gl={{ antialias: true, preserveDrawingBuffer: false }}
        onPointerDown={() => setTouched(true)}
        aria-label="Interactive 3D view of the product"
        role="img"
      >
        <Suspense fallback={null}>
          <ProductModel kind={kind} color={color} accent={accent} />
          <StudioLights />
        </Suspense>
        <OrbitControls
          ref={controls}
          makeDefault
          target={[0, 0.9, 0]}
          enablePan={false}
          minDistance={3}
          maxDistance={8}
          minPolarAngle={0.2}
          maxPolarAngle={Math.PI / 2 - 0.05}
          autoRotate={auto}
          autoRotateSpeed={1.4}
          enableDamping
        />
      </Canvas>

      <div className="pointer-events-none absolute inset-x-0 bottom-4 flex items-center justify-between px-4">
        <span
          className={`pointer-events-none inline-flex items-center gap-2 rounded-full bg-card/85 px-3 py-1.5 text-xs text-muted-foreground backdrop-blur transition-opacity duration-500 ${touched ? "opacity-0" : "opacity-100"}`}
        >
          <Hand className="size-3.5" /> Drag to rotate · Scroll or pinch to zoom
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
