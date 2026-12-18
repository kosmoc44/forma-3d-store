"use client";

import { useMemo } from "react";
import * as THREE from "three";

/**
 * Procedural textures, drawn once on a canvas in the browser.
 * They give fabric its weave, wood its grain and metal its brushed lines
 * without downloading a single image.
 */

const cache = new Map<string, THREE.Texture>();

function canvasTexture(key: string, size: number, draw: (ctx: CanvasRenderingContext2D, s: number) => void, srgb = false) {
  const hit = cache.get(key);
  if (hit) return hit;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  draw(ctx, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = 8;
  if (srgb) tex.colorSpace = THREE.SRGBColorSpace;
  cache.set(key, tex);
  return tex;
}

/** Small deterministic random so textures look the same on every visit. */
function rng(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

/** Turns a grey height map into a tangent-space normal map. */
function heightToNormal(ctx: CanvasRenderingContext2D, s: number, strength: number) {
  const src = ctx.getImageData(0, 0, s, s);
  const out = ctx.createImageData(s, s);
  const h = (x: number, y: number) => src.data[(((y + s) % s) * s + ((x + s) % s)) * 4] / 255;
  for (let y = 0; y < s; y++) {
    for (let x = 0; x < s; x++) {
      const dx = (h(x + 1, y) - h(x - 1, y)) * strength;
      const dy = (h(x, y + 1) - h(x, y - 1)) * strength;
      const len = Math.hypot(dx, dy, 1);
      const i = (y * s + x) * 4;
      out.data[i] = ((-dx / len) * 0.5 + 0.5) * 255;
      out.data[i + 1] = ((dy / len) * 0.5 + 0.5) * 255;
      out.data[i + 2] = ((1 / len) * 0.5 + 0.5) * 255;
      out.data[i + 3] = 255;
    }
  }
  ctx.putImageData(out, 0, 0);
}

/** Bouclé / linen weave. */
export function fabricNormal() {
  return canvasTexture("fabric", 256, (ctx, s) => {
    const r = rng(7);
    ctx.fillStyle = "#808080";
    ctx.fillRect(0, 0, s, s);
    const cell = 8;
    for (let y = 0; y < s; y += cell) {
      for (let x = 0; x < s; x += cell) {
        const over = ((x + y) / cell) % 2 === 0;
        const g = ctx.createLinearGradient(x, y, over ? x + cell : x, over ? y : y + cell);
        const v = 120 + r() * 40;
        g.addColorStop(0, `rgb(${v - 50},${v - 50},${v - 50})`);
        g.addColorStop(0.5, `rgb(${v + 40},${v + 40},${v + 40})`);
        g.addColorStop(1, `rgb(${v - 50},${v - 50},${v - 50})`);
        ctx.fillStyle = g;
        ctx.fillRect(x + 0.5, y + 0.5, cell - 1, cell - 1);
      }
    }
    // little loops of the bouclé yarn
    for (let i = 0; i < 900; i++) {
      ctx.fillStyle = `rgba(255,255,255,${0.15 + r() * 0.25})`;
      ctx.beginPath();
      ctx.arc(r() * s, r() * s, 0.8 + r() * 1.6, 0, Math.PI * 2);
      ctx.fill();
    }
    heightToNormal(ctx, s, 3);
  });
}

/** Speaker grille: knitted acoustic fabric. */
export function knitNormal() {
  return canvasTexture("knit", 256, (ctx, s) => {
    ctx.fillStyle = "#808080";
    ctx.fillRect(0, 0, s, s);
    const step = 4;
    for (let y = 0; y < s; y += step) {
      for (let x = 0; x < s; x += step) {
        const g = ctx.createRadialGradient(x + 2, y + 2, 0, x + 2, y + 2, 2.4);
        g.addColorStop(0, "#e0e0e0");
        g.addColorStop(1, "#404040");
        ctx.fillStyle = g;
        ctx.fillRect(x, y, step, step);
      }
    }
    heightToNormal(ctx, s, 2.2);
  });
}

/** Oak-like grain, used as a colour map multiplied by the product colour. */
export function woodMap() {
  return canvasTexture(
    "wood",
    512,
    (ctx, s) => {
      const r = rng(11);
      ctx.fillStyle = "#f2ece3";
      ctx.fillRect(0, 0, s, s);
      for (let i = 0; i < 140; i++) {
        const x = r() * s;
        const w = 1 + r() * 4;
        ctx.strokeStyle = `rgba(70,45,25,${0.05 + r() * 0.16})`;
        ctx.lineWidth = w;
        ctx.beginPath();
        ctx.moveTo(x, 0);
        for (let y = 0; y <= s; y += 16) ctx.lineTo(x + Math.sin(y * 0.02 + i) * 6 + (r() - 0.5) * 2, y);
        ctx.stroke();
      }
      ctx.fillStyle = "rgba(255,255,255,0.12)";
      ctx.fillRect(0, 0, s, s);
    },
    true,
  );
}

/** Brushed metal: long fine streaks in the roughness. */
export function brushedRoughness() {
  return canvasTexture("brushed", 256, (ctx, s) => {
    const r = rng(3);
    ctx.fillStyle = "#d6d6d6";
    ctx.fillRect(0, 0, s, s);
    for (let i = 0; i < 700; i++) {
      const v = 170 + r() * 85;
      ctx.fillStyle = `rgba(${v},${v},${v},0.5)`;
      ctx.fillRect(0, r() * s, s, 0.6 + r());
    }
  });
}

/** Very soft speckle for glazed ceramic and powder coat. */
export function speckleRoughness() {
  return canvasTexture("speckle", 256, (ctx, s) => {
    const r = rng(5);
    ctx.fillStyle = "#e8e8e8";
    ctx.fillRect(0, 0, s, s);
    for (let i = 0; i < 2500; i++) {
      const v = 185 + r() * 70;
      ctx.fillStyle = `rgba(${v},${v},${v},0.35)`;
      ctx.fillRect(r() * s, r() * s, 1.2, 1.2);
    }
  });
}

function repeat(tex: THREE.Texture, x: number, y = x) {
  const t = tex.clone();
  t.anisotropy = 8;
  t.needsUpdate = true;
  t.repeat.set(x, y);
  return t;
}

/* ---------- Material components ---------- */

function tint(color: string, amount: number) {
  return "#" + new THREE.Color(color).lerp(new THREE.Color("#ffffff"), amount).getHexString();
}

export function Fabric({ color, repeatBy = 4, side }: { color: string; repeatBy?: number; side?: THREE.Side }) {
  const normal = useMemo(() => repeat(fabricNormal(), repeatBy), [repeatBy]);
  const sheenColor = useMemo(() => tint(color, 0.2), [color]);
  return (
    <meshPhysicalMaterial
      color={color}
      roughness={0.92}
      sheen={0.7}
      sheenRoughness={0.6}
      sheenColor={sheenColor}
      normalMap={normal}
      normalScale={[0.55, 0.55]}
      side={side}
    />
  );
}

export function Knit({ color, repeatBy = 10 }: { color: string; repeatBy?: number }) {
  const normal = useMemo(() => repeat(knitNormal(), repeatBy, repeatBy / 2), [repeatBy]);
  const sheenColor = useMemo(() => tint(color, 0.15), [color]);
  return (
    <meshPhysicalMaterial
      color={color}
      roughness={0.9}
      sheen={0.15}
      sheenRoughness={0.9}
      sheenColor={sheenColor}
      normalMap={normal}
      normalScale={[0.35, 0.35]}
      envMapIntensity={0.5}
    />
  );
}

export function Wood({ color, repeatBy = 1 }: { color: string; repeatBy?: number }) {
  const map = useMemo(() => repeat(woodMap(), repeatBy), [repeatBy]);
  return <meshPhysicalMaterial color={color} map={map} roughness={0.55} clearcoat={0.25} clearcoatRoughness={0.4} />;
}

export function Metal({ color, polished = false }: { color: string; polished?: boolean }) {
  const rough = useMemo(() => repeat(brushedRoughness(), 1, 2), []);
  return (
    <meshPhysicalMaterial
      color={color}
      metalness={1}
      roughness={polished ? 0.12 : 0.32}
      roughnessMap={polished ? null : rough}
      clearcoat={polished ? 0.4 : 0}
      envMapIntensity={1.2}
    />
  );
}

/** Glazed ceramic: soft gloss with a hint of speckle. */
export function Glaze({ color, side, gloss = 0.7 }: { color: string; side?: THREE.Side; gloss?: number }) {
  const rough = useMemo(() => repeat(speckleRoughness(), 3), []);
  return (
    <meshPhysicalMaterial
      color={color}
      roughness={0.45}
      roughnessMap={rough}
      clearcoat={gloss}
      clearcoatRoughness={0.12}
      side={side}
    />
  );
}

/** Matte stoneware or powder coat. */
export function Matte({ color, roughness = 0.7, side }: { color: string; roughness?: number; side?: THREE.Side }) {
  const rough = useMemo(() => repeat(speckleRoughness(), 4), []);
  return <meshStandardMaterial color={color} roughness={roughness} roughnessMap={rough} side={side} />;
}

/** Soft-touch plastic or rubber. */
export function Soft({ color, roughness = 0.55 }: { color: string; roughness?: number }) {
  return <meshPhysicalMaterial color={color} roughness={roughness} sheen={0.25} sheenRoughness={0.5} />;
}

/** A warm glowing bulb; bloom in the bigger scenes makes it shine. */
export function Glow({ intensity = 3 }: { intensity?: number }) {
  return <meshStandardMaterial color="#fff4e0" emissive="#ffcf8a" emissiveIntensity={intensity} toneMapped={false} />;
}
