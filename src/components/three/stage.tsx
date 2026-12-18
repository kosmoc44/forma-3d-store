"use client";

import { ContactShadows, Environment, Lightformer } from "@react-three/drei";

/**
 * Studio light: a real photographed studio (CC0 HDRI from Poly Haven) gives soft
 * reflections, a warm key light shapes the form, and a contact shadow grounds it.
 */
export function StudioLights({
  shadowOpacity = 0.55,
  shadowScale = 6,
  shadowResolution = 512,
  lightformer = true,
}: {
  shadowOpacity?: number;
  shadowScale?: number;
  shadowResolution?: number;
  /** An extra soft light panel. Small previews skip it, so they share one prepared environment. */
  lightformer?: boolean;
}) {
  return (
    <>
      <ambientLight intensity={0.15} />
      <directionalLight position={[3, 5, 4]} intensity={1.4} color="#fff3e6" />
      <directionalLight position={[-4, 2.5, -3]} intensity={0.9} color="#dfe9ff" />
      {lightformer ? (
        <Environment files="/hdri/studio.exr" environmentIntensity={0.85}>
          <Lightformer form="rect" intensity={1.6} position={[0, 4, 3]} scale={[5, 2, 1]} />
        </Environment>
      ) : (
        <Environment files="/hdri/studio.exr" environmentIntensity={0.95} />
      )}
      <ContactShadows
        position={[0, 0.001, 0]}
        opacity={shadowOpacity}
        scale={shadowScale}
        blur={2.2}
        far={2.5}
        resolution={shadowResolution}
        color="#2a2018"
      />
    </>
  );
}
