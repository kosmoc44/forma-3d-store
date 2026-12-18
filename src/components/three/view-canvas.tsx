"use client";

import { Canvas } from "@react-three/fiber";
import { View } from "@react-three/drei";
import { useMounted } from "@/lib/use-mounted";

/**
 * One shared WebGL canvas for every small 3D preview on the page.
 * Each card registers a <View>, and this canvas draws it inside the card's box.
 * Browsers allow only a few WebGL contexts, so one canvas keeps a grid of
 * twelve live 3D products fast and stable.
 */
export function ViewCanvas() {
  const mounted = useMounted();
  if (!mounted) return null;
  return (
    <Canvas
      eventSource={document.body}
      className="!fixed inset-0 !pointer-events-none"
      style={{ position: "fixed", inset: 0, zIndex: 30, pointerEvents: "none" }}
      dpr={[1, 1.75]}
      gl={{ antialias: true, alpha: true }}
    >
      <View.Port />
    </Canvas>
  );
}
