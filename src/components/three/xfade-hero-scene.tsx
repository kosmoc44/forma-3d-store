"use client";

/*
 * Cross-fading hero scene, ported from the pmndrs example "dbismut-furniture"
 * by dbismut (Scene.tsx and XFadeMaterial.tsx).
 * Source: https://github.com/pmndrs/examples/tree/main/examples/dbismut-furniture
 * MIT License, Copyright (c) 2024 Poimandres.
 *
 * How it works (same idea as the original): two off-screen scenes each hold one
 * product and render into their own texture. A full-screen quad mixes the two
 * textures, so switching products is a soft cross-fade while the old one turns
 * away and the new one turns in. The whole object tilts a little with the mouse.
 *
 * Changes for Forma: react-spring replaced by frame-rate independent damping,
 * the products are the store's real models, each scene has a studio environment
 * and a contact shadow, and the quad applies tone mapping and sRGB output.
 *
 * Speed: the canvas draws only while something moves (frameloop "demand"). Each
 * moving part asks for the next frame itself, and the hidden scene is skipped once
 * the cross-fade has finished. The pixel ratio is capped, because this scene covers
 * the whole screen and renders it three times (two scenes and the mix).
 */

import { Suspense, useCallback, useEffect, useMemo, useRef, useState, type RefObject } from "react";
import { Canvas, createPortal, useFrame, useThree } from "@react-three/fiber";
import { ContactShadows, Environment, Lightformer, PerspectiveCamera, ScreenQuad, useFBO } from "@react-three/drei";
import * as THREE from "three";
import type { ModelKind } from "@/lib/products";
import { ProductModel, preloadProduct } from "./product-model";

const FIT = 1.7;
const ENTER = { rot: 0, scale: 1 };
const LEAVE = { rot: Math.PI / 10, scale: 0.8 };
const FROM = { rot: -Math.PI / 10, scale: 0.8 };

const fadeVertex = /* glsl */ `
  void main() {
    gl_Position = vec4(position, 1.0);
  }
`;

const fadeFragment = /* glsl */ `
  uniform vec2 resolution;
  uniform sampler2D texture1;
  uniform sampler2D texture2;
  uniform float shownTxt;

  void main() {
    vec2 uv = gl_FragCoord.xy / resolution;
    vec4 a = texture2D(texture1, uv);
    vec4 b = texture2D(texture2, uv);
    float opacity = shownTxt < 0. ? 1. + shownTxt : 1.;
    vec4 c = mix(a, b, max(shownTxt, 0.));
    // The render targets hold linear, premultiplied colour: un-premultiply,
    // tone map and convert to sRGB, then premultiply again for the canvas.
    vec3 rgb = c.a > 0.0001 ? c.rgb / c.a : vec3(0.);
    gl_FragColor = vec4(rgb, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    float alpha = c.a * opacity;
    gl_FragColor = vec4(gl_FragColor.rgb * alpha, alpha);
  }
`;

/** Moves `value` towards `target`; returns true while it is still moving. */
function settle(ref: { value: number }, target: number, lambda: number, dt: number, eps = 1e-3) {
  ref.value = THREE.MathUtils.damp(ref.value, target, lambda, dt);
  if (Math.abs(ref.value - target) < eps) {
    ref.value = target;
    return false;
  }
  return true;
}

function CrossFadeMaterial({
  t0,
  t1,
  shown,
  fading,
}: {
  t0: THREE.Texture;
  t1: THREE.Texture;
  shown: number;
  fading: RefObject<boolean>;
}) {
  const { size, gl, invalidate } = useThree();
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: {
          texture1: { value: null },
          texture2: { value: null },
          shownTxt: { value: -1 },
          resolution: { value: new THREE.Vector2() },
        },
        vertexShader: fadeVertex,
        fragmentShader: fadeFragment,
        depthTest: false,
        depthWrite: false,
      }),
    [],
  );
  useEffect(() => () => material.dispose(), [material]);
  useFrame((_, dt) => {
    const u = material.uniforms;
    u.texture1.value = t0;
    u.texture2.value = t1;
    const dpr = gl.getPixelRatio();
    u.resolution.value.set(size.width * dpr, size.height * dpr);
    fading.current = settle(u.shownTxt, shown, 9, Math.min(dt, 0.05));
    if (fading.current) invalidate();
  });
  return <primitive object={material} attach="material" />;
}

function Model({ kind, entering }: { kind: ModelKind; entering: boolean }) {
  const ref = useRef<THREE.Group>(null);
  const turn = useRef<THREE.Group>(null);
  const state = useRef({ ...(entering ? FROM : ENTER) });
  const [euler, quat] = useMemo(() => [new THREE.Euler(), new THREE.Quaternion()], []);

  // A model that becomes the shown one starts from the "from" pose.
  useEffect(() => {
    if (entering) Object.assign(state.current, FROM);
  }, [entering, kind]);

  const invalidate = useThree((s) => s.invalidate);
  const rot = useRef({ value: state.current.rot });
  const scale = useRef({ value: state.current.scale });
  useEffect(() => {
    rot.current.value = state.current.rot;
    scale.current.value = state.current.scale;
    invalidate();
  }, [entering, kind, invalidate]);

  useFrame(({ pointer }, delta) => {
    const dt = Math.min(delta, 0.05);
    const target = entering ? ENTER : LEAVE;
    let moving = settle(rot.current, target.rot, 7, dt);
    moving = settle(scale.current, target.scale, 7, dt) || moving;
    state.current.rot = rot.current.value;
    state.current.scale = scale.current.value;
    if (turn.current) {
      turn.current.rotation.y = rot.current.value;
      turn.current.scale.setScalar(scale.current.value);
    }
    if (ref.current) {
      euler.set(0, (pointer.x * Math.PI) / 40, (-pointer.y * Math.PI) / 80);
      quat.setFromEuler(euler);
      if (ref.current.quaternion.angleTo(quat) > 1e-3) {
        ref.current.quaternion.slerp(quat, 1 - Math.pow(0.002, dt));
        moving = true;
      } else ref.current.quaternion.copy(quat);
    }
    if (moving) invalidate();
  });

  return (
    <group ref={ref}>
      <spotLight intensity={0.7 * Math.PI} decay={0} position={[8, 6, -4]} penumbra={0} />
      <group ref={turn}>
        <ProductModel kind={kind} fit={FIT} />
      </group>
    </group>
  );
}

/** Tells the parent that everything above it inside the same Suspense has loaded. */
function Mounted({ onMount }: { onMount: () => void }) {
  useEffect(() => onMount(), [onMount]);
  return null;
}

function RenderScene({
  target,
  kind,
  entering,
  camRef,
  onLoaded,
  fading,
}: {
  target: THREE.WebGLRenderTarget;
  kind: ModelKind;
  entering: boolean;
  camRef: RefObject<THREE.PerspectiveCamera | null>;
  onLoaded: () => void;
  fading: RefObject<boolean>;
}) {
  const scene = useMemo(() => new THREE.Scene(), []);
  useFrame(({ gl }) => {
    if (!camRef.current) return;
    // Once the cross-fade is over, the hidden product is not on screen: skip it.
    if (!entering && !fading.current) return;
    gl.setRenderTarget(target);
    gl.setClearColor(0x000000, 0);
    gl.clear();
    gl.render(scene, camRef.current);
  }, 0);
  return createPortal(
    <>
      <ambientLight intensity={0.25} />
      <directionalLight position={[3, 5, 4]} intensity={1.2} color="#fff3e6" />
      <Environment files="/hdri/studio.exr" environmentIntensity={0.85}>
        <Lightformer form="rect" intensity={1.6} position={[0, 4, 3]} scale={[5, 2, 1]} />
      </Environment>
      <Suspense fallback={null}>
        <Model kind={kind} entering={entering} />
        <Mounted onMount={onLoaded} />
      </Suspense>
      <ContactShadows position={[0, 0.001, 0]} opacity={0.55} scale={5} blur={2.4} far={2} resolution={256} color="#3a2c20" />
    </>,
    scene,
  );
}

function Models({ shownIndex, kinds, onReady }: { shownIndex: number; kinds: ModelKind[]; onReady?: () => void }) {
  // Which product each of the two scenes holds, and which one is shown (same bookkeeping as the original).
  const [idxesInScenes] = useState(() => [shownIndex, (shownIndex + 1) % kinds.length]);
  const hiddenTxt = useRef(1);
  const shownTxt = useMemo(() => {
    if (idxesInScenes.indexOf(shownIndex) < 0) idxesInScenes[hiddenTxt.current] = shownIndex;
    const idx = idxesInScenes.indexOf(shownIndex);
    hiddenTxt.current = idx ? 0 : 1;
    return idx;
  }, [shownIndex, idxesInScenes]);

  const fading = useRef(true);
  const invalidate = useThree((s) => s.invalidate);
  useEffect(() => {
    fading.current = true;
    invalidate();
  }, [shownTxt, invalidate]);

  const fbo = { stencilBuffer: false, samples: 4, type: THREE.HalfFloatType };
  const t0 = useFBO(fbo);
  const t1 = useFBO(fbo);
  const targets = [t0, t1];
  const camRef = useRef<THREE.PerspectiveCamera>(null);

  // Fetch the rest only once the first product is on screen, so it is not slowed down by the others.
  const [loaded, setLoaded] = useState(false);
  const loadedAt = useRef(-1);
  const markLoaded = useCallback(() => {
    setLoaded(true);
    invalidate();
  }, [invalidate]);
  useEffect(() => {
    if (loaded) kinds.forEach(preloadProduct);
  }, [kinds, loaded]);

  const ready = useRef(false);
  useFrame((state) => {
    state.gl.setRenderTarget(null);
    state.gl.render(state.scene, state.camera);
    // Fade the canvas in a moment after the first product has actually loaded.
    if (loaded && loadedAt.current < 0) loadedAt.current = state.clock.elapsedTime;
    if (!ready.current && loadedAt.current >= 0 && state.clock.elapsedTime - loadedAt.current > 0.15) {
      ready.current = true;
      onReady?.();
    }
    // Keep drawing until the first product is up and the canvas has been shown.
    if (!ready.current) invalidate();
  }, 1);

  return (
    <>
      <PerspectiveCamera ref={camRef} position={[2.9, 1.55, 3.6]} fov={30} near={0.1} far={30} onUpdate={(c) => c.lookAt(0, 0.62, 0)} />
      <ScreenQuad>
        <CrossFadeMaterial t0={t0.texture} t1={t1.texture} shown={shownTxt} fading={fading} />
      </ScreenQuad>
      {targets.map((target, i) => (
        <RenderScene key={i} target={target} kind={kinds[idxesInScenes[i]]} entering={i === shownTxt} camRef={camRef} onLoaded={markLoaded} fading={fading} />
      ))}
    </>
  );
}

/** The product tilts with the mouse, so a mouse move asks for a new frame. */
function RedrawOnPointer({ target }: { target: RefObject<HTMLElement | null> }) {
  const invalidate = useThree((s) => s.invalidate);
  useEffect(() => {
    const el = target.current;
    if (!el) return;
    const on = () => invalidate();
    el.addEventListener("pointermove", on, { passive: true });
    return () => el.removeEventListener("pointermove", on);
  }, [target, invalidate]);
  return null;
}

export default function XFadeHeroScene({
  kinds,
  shownIndex,
  eventSource,
  active,
  onReady,
}: {
  kinds: ModelKind[];
  shownIndex: number;
  eventSource: RefObject<HTMLElement | null>;
  active: boolean;
  onReady?: () => void;
}) {
  return (
    <Canvas
      orthographic
      frameloop={active ? "demand" : "never"}
      dpr={[1, 1.25]}
      gl={{ antialias: false, alpha: true, premultipliedAlpha: true }}
      eventSource={eventSource as RefObject<HTMLElement>}
      eventPrefix="client"
      style={{ pointerEvents: "none" }}
    >
      <Models shownIndex={shownIndex} kinds={kinds} onReady={onReady} />
      <RedrawOnPointer target={eventSource} />
    </Canvas>
  );
}
