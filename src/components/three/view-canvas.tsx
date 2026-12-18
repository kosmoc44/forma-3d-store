"use client";

import { useEffect } from "react";
import { Canvas, useThree } from "@react-three/fiber";
import { View } from "@react-three/drei";
import { useMounted } from "@/lib/use-mounted";

/** The previews follow their cards on the page, so scrolling or resizing asks for a new frame. */
function RedrawOnScroll() {
  const invalidate = useThree((s) => s.invalidate);
  useEffect(() => {
    const on = () => invalidate();
    window.addEventListener("scroll", on, { passive: true });
    window.addEventListener("resize", on);
    return () => {
      window.removeEventListener("scroll", on);
      window.removeEventListener("resize", on);
    };
  }, [invalidate]);
  return null;
}

/**
 * One shared WebGL canvas for every small 3D preview on the page.
 * Each card registers a <View>, and this canvas draws it inside the card's box.
 * Browsers allow only a few WebGL contexts, so one canvas keeps a grid of
 * live 3D products stable. It draws only when something changes (scroll,
 * a hovered card spinning, a new colour), not sixty times a second.
 */
export function ViewCanvas() {
  const mounted = useMounted();
  if (!mounted) return null;
  return (
    <Canvas
      eventSource={document.body}
      className="!fixed inset-0 !pointer-events-none"
      style={{ position: "fixed", inset: 0, zIndex: 30, pointerEvents: "none" }}
      frameloop="demand"
      dpr={[1, 1.5]}
      gl={{ antialias: true, alpha: true }}
    >
      <View.Port />
      <RedrawOnScroll />
    </Canvas>
  );
}
