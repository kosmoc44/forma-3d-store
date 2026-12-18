"use client";

import { ContactShadows, Environment, Lightformer } from "@react-three/drei";

/** Studio lighting built from light panels, so nothing is downloaded at runtime. */
export function StudioLights({ shadowOpacity = 0.45, shadowScale = 6 }: { shadowOpacity?: number; shadowScale?: number }) {
  return (
    <>
      <ambientLight intensity={0.35} />
      <directionalLight position={[3, 5, 4]} intensity={1.6} />
      <directionalLight position={[-4, 3, -2]} intensity={0.5} color="#ffe8d6" />
      <Environment resolution={128} frames={1}>
        <Lightformer form="rect" intensity={2.5} position={[0, 4, 2]} scale={[6, 3, 1]} />
        <Lightformer form="rect" intensity={1.2} position={[-4, 1, 1]} rotation-y={Math.PI / 2} scale={[4, 2, 1]} />
        <Lightformer form="rect" intensity={1} position={[4, 1, -1]} rotation-y={-Math.PI / 2} scale={[4, 2, 1]} color="#ffe2c4" />
        <Lightformer form="ring" intensity={0.8} position={[0, 2, -5]} scale={3} />
      </Environment>
      <ContactShadows position={[0, 0, 0]} opacity={shadowOpacity} scale={shadowScale} blur={2.4} far={3} resolution={512} />
    </>
  );
}
