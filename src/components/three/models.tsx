"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { RoundedBox } from "@react-three/drei";
import * as THREE from "three";
import type { ModelKind } from "@/lib/products";
import { Fabric, Glaze, Glow, Knit, Matte, Metal, Soft, Wood } from "./materials";

/**
 * Every product is modelled in code from simple shapes,
 * so the store needs no downloaded 3D files. Models stand on y = 0
 * and are roughly 1.6–2 units tall.
 */

type ModelProps = { color: string; accent: string };

const SEG = 64;

function useLathe(profile: [number, number][], segments = SEG) {
  return useMemo(() => {
    const pts = profile.map(([x, y]) => new THREE.Vector2(x, y));
    const geo = new THREE.LatheGeometry(pts, segments);
    geo.computeVertexNormals();
    return geo;
  }, [profile, segments]);
}

/** A leaf: a flat outline, gently curled along its length. */
function useLeaf() {
  return useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(0, 0);
    shape.quadraticCurveTo(0.16, 0.25, 0.02, 0.62);
    shape.lineTo(0, 0.66);
    shape.lineTo(-0.02, 0.62);
    shape.quadraticCurveTo(-0.16, 0.25, 0, 0);
    const geo = new THREE.ShapeGeometry(shape, 16);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      // curl forward along the length and cup slightly across the width
      pos.setZ(i, y * y * 0.55 - Math.abs(x) * 0.35);
    }
    geo.computeVertexNormals();
    return geo;
  }, []);
}

/* ---------- Lighting ---------- */

function Lamp({ color, accent }: ModelProps) {
  return (
    <group>
      <mesh position={[0, 0.05, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.5, 0.55, 0.1, SEG]} />
        <Glaze color={color} />
      </mesh>
      <mesh position={[0, 0.75, 0]} castShadow>
        <cylinderGeometry args={[0.035, 0.035, 1.3, 24]} />
        <Metal color={accent} polished />
      </mesh>
      <mesh position={[0, 1.38, 0]} castShadow>
        <sphereGeometry args={[0.62, SEG, 32, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <Glaze color={color} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0, 1.42, 0]}>
        <sphereGeometry args={[0.14, 32, 16]} />
        <Glow intensity={4} />
      </mesh>
      <mesh position={[0, 1.38, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.62, 0.014, 12, SEG]} />
        <Metal color={accent} polished />
      </mesh>
      <mesh position={[0, 0.11, 0]}>
        <cylinderGeometry args={[0.07, 0.08, 0.04, 24]} />
        <Metal color={accent} polished />
      </mesh>
      <pointLight position={[0, 1.3, 0]} color="#ffcf8a" intensity={1.2} distance={2.5} decay={2} />
    </group>
  );
}

function Pendant({ color, accent }: ModelProps) {
  const shade = useLathe(
    useMemo<[number, number][]>(
      () => [
        [0.7, 0],
        [0.68, 0.02],
        [0.12, 0.62],
        [0.1, 0.66],
        [0, 0.67],
      ],
      [],
    ),
  );
  return (
    <group position={[0, 0.15, 0]}>
      <mesh position={[0, 2.5, 0]}>
        <cylinderGeometry args={[0.012, 0.012, 3.2, 8]} />
        <Soft color={accent} roughness={0.8} />
      </mesh>
      <mesh position={[0, 0.85, 0]} geometry={shade} castShadow>
        <Matte color={color} roughness={0.55} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0, 0.9, 0]}>
        <cylinderGeometry args={[0.12, 0.12, 0.1, 32]} />
        <Metal color={accent} polished />
      </mesh>
      <mesh position={[0, 0.8, 0]}>
        <sphereGeometry args={[0.13, 32, 16]} />
        <Glow intensity={4} />
      </mesh>
    </group>
  );
}

/* ---------- Decor ---------- */

function Vase({ color }: ModelProps) {
  const profile = useMemo<[number, number][]>(() => {
    const pts: [number, number][] = [[0, 0]];
    const steps = 120;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const y = t * 1.75;
      const body = 0.32 + 0.22 * Math.sin(Math.PI * Math.min(t * 1.15, 1)) - 0.08 * t;
      const ripple = t < 0.88 ? 0.012 * Math.sin(t * 90) : 0;
      pts.push([Math.max(body + ripple, 0.16), y]);
    }
    // lip and inner wall
    pts.push([0.2, 1.77], [0.17, 1.74], [0.17, 1.2], [0, 1.2]);
    return pts;
  }, []);
  const geo = useLathe(profile, 96);
  return (
    <mesh geometry={geo} castShadow receiveShadow>
      <Glaze color={color} gloss={0.9} />
    </mesh>
  );
}

function Planter({ color, accent }: ModelProps) {
  const pot = useLathe(
    useMemo<[number, number][]>(() => {
      const pts: [number, number][] = [[0, 0]];
      for (let i = 0; i <= 40; i++) {
        const a = (i / 40) * Math.PI * 0.62;
        pts.push([0.35 + 0.42 * Math.sin(a + 0.35), 0.06 + 0.8 * (1 - Math.cos(a)) * 0.9]);
      }
      pts.push([0.66, 0.9], [0.6, 0.86], [0, 0.86]);
      return pts;
    }, []),
  );
  const leaf = useLeaf();
  const leaves = useMemo(
    () =>
      Array.from({ length: 11 }, (_, i) => {
        const a = (i / 11) * Math.PI * 2 + (i % 2) * 0.3;
        const tilt = 0.35 + (i % 3) * 0.15;
        return { a, tilt, h: 0.75 + (i % 3) * 0.18 };
      }),
    [],
  );
  return (
    <group>
      <mesh geometry={pot} castShadow receiveShadow>
        <Matte color={color} roughness={0.85} />
      </mesh>
      <mesh position={[0, 0.85, 0]}>
        <cylinderGeometry args={[0.6, 0.6, 0.02, 48]} />
        <Fabric color="#3d3026" repeatBy={6} />
      </mesh>
      {leaves.map((l, i) => (
        <group key={i} position={[0, 0.84, 0]} rotation={[0, l.a, 0]}>
          <mesh geometry={leaf} rotation={[l.tilt, 0, 0]} scale={l.h * 1.45} castShadow>
            <meshPhysicalMaterial
              color={i % 2 ? accent : "#4d7a43"}
              roughness={0.45}
              sheen={0.4}
              sheenColor="#d9f2c6"
              clearcoat={0.3}
              side={THREE.DoubleSide}
            />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function Clock({ color, accent }: ModelProps) {
  const hour = useRef<THREE.Group>(null);
  const minute = useRef<THREE.Group>(null);
  const second = useRef<THREE.Group>(null);
  useFrame(() => {
    const now = new Date();
    const s = now.getSeconds() + now.getMilliseconds() / 1000;
    const m = now.getMinutes() + s / 60;
    const h = (now.getHours() % 12) + m / 60;
    if (second.current) second.current.rotation.z = -(s / 60) * Math.PI * 2;
    if (minute.current) minute.current.rotation.z = -(m / 60) * Math.PI * 2;
    if (hour.current) hour.current.rotation.z = -(h / 12) * Math.PI * 2;
  });
  const ticks = useMemo(() => Array.from({ length: 12 }, (_, i) => (i / 12) * Math.PI * 2), []);
  return (
    <group position={[0, 1, 0]}>
      <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
        <cylinderGeometry args={[0.8, 0.8, 0.22, SEG]} />
        <Glaze color={color} />
      </mesh>
      <mesh position={[0, 0, 0.112]}>
        <circleGeometry args={[0.7, SEG]} />
        <Matte color="#f7f4ee" roughness={0.8} />
      </mesh>
      {ticks.map((a, i) => (
        <mesh key={i} position={[Math.sin(a) * 0.6, Math.cos(a) * 0.6, 0.12]} rotation={[0, 0, -a]}>
          <boxGeometry args={[i % 3 === 0 ? 0.035 : 0.02, i % 3 === 0 ? 0.12 : 0.07, 0.01]} />
          <Matte color={accent} />
        </mesh>
      ))}
      {/* Hands pivot from the centre: offset geometry inside a rotating group */}
      <HandPivot refObj={hour} length={0.36} width={0.045} z={0.13} color={accent} />
      <HandPivot refObj={minute} length={0.55} width={0.03} z={0.145} color={accent} />
      <HandPivot refObj={second} length={0.6} width={0.012} z={0.16} color="#e0533d" />
      <mesh position={[0, 0, 0.17]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.035, 0.035, 0.03, 24]} />
        <Metal color="#d0d0d0" polished />
      </mesh>
      <mesh position={[0, 0, 0.11]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.72, 0.02, 12, SEG]} />
        <Metal color="#d8d2c6" polished />
      </mesh>
      {/* stand */}
      <mesh position={[-0.35, -0.78, -0.05]} rotation={[0, 0, 0.35]} castShadow>
        <cylinderGeometry args={[0.025, 0.025, 0.55, 12]} />
        <Metal color="#cfc8bb" polished />
      </mesh>
      <mesh position={[0.35, -0.78, -0.05]} rotation={[0, 0, -0.35]} castShadow>
        <cylinderGeometry args={[0.025, 0.025, 0.55, 12]} />
        <Metal color="#cfc8bb" polished />
      </mesh>
    </group>
  );
}

function HandPivot({
  refObj,
  length,
  width,
  z,
  color,
}: {
  refObj: React.RefObject<THREE.Group | null>;
  length: number;
  width: number;
  z: number;
  color: string;
}) {
  // The group is the pivot at the clock centre; the hand is shifted up by half its length.
  return (
    <group ref={refObj} position={[0, 0, z]}>
      <mesh position={[0, length / 2 - 0.06, 0]}>
        <boxGeometry args={[width, length, 0.012]} />
        <Matte color={color} roughness={0.5} />
      </mesh>
    </group>
  );
}

/* ---------- Audio ---------- */

function Speaker({ color, accent }: ModelProps) {
  return (
    <group>
      <mesh position={[0, 0.06, 0]} receiveShadow castShadow>
        <cylinderGeometry args={[0.28, 0.34, 0.12, 48]} />
        <Metal color={accent} />
      </mesh>
      <mesh position={[0, 0.85, 0]} castShadow>
        <sphereGeometry args={[0.75, SEG, SEG]} />
        <Knit color={color} repeatBy={14} />
      </mesh>
      <mesh position={[0, 0.85, 0]} rotation={[0, 0, 0.25]} castShadow>
        <torusGeometry args={[0.86, 0.035, 16, 96]} />
        <Metal color={accent} polished />
      </mesh>
      <mesh position={[0, 1.59, 0]}>
        <cylinderGeometry args={[0.16, 0.16, 0.03, 32]} />
        <Soft color="#1f2023" roughness={0.4} />
      </mesh>
      <mesh position={[0, 1.607, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.1, 0.12, 48]} />
        <meshStandardMaterial color="#ffffff" emissive="#bfe6ff" emissiveIntensity={2.5} toneMapped={false} />
      </mesh>
    </group>
  );
}

function Headphones({ color, accent }: ModelProps) {
  return (
    <group position={[0, -0.12, 0]} rotation={[0, 0.5, 0]}>
      <mesh position={[0, 0.75, 0]} castShadow>
        <torusGeometry args={[0.62, 0.06, 20, 64, Math.PI]} />
        <Soft color={color} />
      </mesh>
      <mesh position={[0, 0.75, 0]}>
        <torusGeometry args={[0.62, 0.065, 20, 64, Math.PI * 0.5]} />
        <Fabric color="#2a2a2d" repeatBy={8} />
      </mesh>
      {[-1, 1].map((side) => (
        <group key={side} position={[side * 0.66, 0.55, 0]}>
          <mesh position={[0, 0.2, 0]}>
            <cylinderGeometry args={[0.03, 0.03, 0.3, 12]} />
            <Metal color={accent} polished />
          </mesh>
          <mesh rotation={[0, 0, Math.PI / 2]} castShadow>
            <capsuleGeometry args={[0.28, 0.08, 12, 32]} />
            <Soft color={color} />
          </mesh>
          <mesh position={[-side * 0.1, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
            <torusGeometry args={[0.2, 0.08, 16, 40]} />
            <Fabric color="#2a2a2d" repeatBy={3} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

/* ---------- Furniture ---------- */

function Chair({ color, accent }: ModelProps) {
  const legs: [number, number, number][] = [
    [-0.55, 0, 0.45],
    [0.55, 0, 0.45],
    [-0.55, 0, -0.45],
    [0.55, 0, -0.45],
  ];
  return (
    <group>
      {legs.map(([x, , z], i) => (
        <mesh key={i} position={[x, 0.25, z]} rotation={[z > 0 ? 0.15 : -0.15, 0, x > 0 ? -0.12 : 0.12]} castShadow>
          <cylinderGeometry args={[0.04, 0.028, 0.55, 16]} />
          <Wood color={accent} />
        </mesh>
      ))}
      <RoundedBox args={[1.45, 0.32, 1.2]} radius={0.14} smoothness={6} position={[0, 0.66, 0.05]} castShadow receiveShadow>
        <Fabric color={color} repeatBy={3} />
      </RoundedBox>
      <mesh position={[0, 0.95, -0.15]} rotation={[0.1, 0, 0]} castShadow receiveShadow>
        <torusGeometry args={[0.62, 0.17, 32, 96, Math.PI]} />
        <Fabric color={color} repeatBy={6} />
      </mesh>
      <RoundedBox args={[1.15, 0.12, 0.95]} radius={0.06} smoothness={4} position={[0, 0.86, 0.08]} castShadow receiveShadow>
        <Fabric color={color} repeatBy={3} />
      </RoundedBox>
    </group>
  );
}

function SideTable({ color, accent }: ModelProps) {
  return (
    <group>
      <mesh position={[0, 1.3, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.8, 0.8, 0.08, SEG]} />
        <Wood color={color} />
      </mesh>
      {[0, 1, 2].map((i) => {
        const a = (i / 3) * Math.PI * 2;
        return (
          <mesh
            key={i}
            position={[Math.sin(a) * 0.45, 0.63, Math.cos(a) * 0.45]}
            rotation={[Math.cos(a) * 0.2, 0, -Math.sin(a) * 0.2]}
            castShadow
          >
            <cylinderGeometry args={[0.03, 0.03, 1.3, 16]} />
            <Metal color={accent} />
          </mesh>
        );
      })}
      <mesh position={[0, 0.55, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.47, 0.015, 8, 48]} />
        <Metal color={accent} />
      </mesh>
    </group>
  );
}

function Shelf({ color, accent }: ModelProps) {
  const t = 0.06;
  const w = 1.6;
  const d = 0.5;
  const y0 = 0.1;
  return (
    <group position={[0, y0, 0]}>
      {[0, 0.8, 1.6].map((y) => (
        <mesh key={`h${y}`} position={[0, y, 0]} castShadow receiveShadow>
          <boxGeometry args={[w, t, d]} />
          <Wood color={color} repeatBy={1} />
        </mesh>
      ))}
      {[-w / 2 + t / 2, 0, w / 2 - t / 2].map((x) => (
        <mesh key={`v${x}`} position={[x, 0.8, 0]} castShadow>
          <boxGeometry args={[t, 1.6, d]} />
          <Wood color={color} />
        </mesh>
      ))}
      {/* small objects on the shelf */}
      <mesh position={[-0.4, 0.2, 0]} castShadow>
        <sphereGeometry args={[0.16, 32, 16]} />
        <Glaze color={accent} />
      </mesh>
      <mesh position={[0.4, 0.98, 0]} castShadow>
        <cylinderGeometry args={[0.12, 0.15, 0.32, 32]} />
        <Glaze color="#2f3a4a" />
      </mesh>
      {[0, 1, 2, 3].map((i) => (
        <mesh key={i} position={[0.22 + i * 0.09, 0.22 + (i % 2) * 0.01, 0]} rotation={[0, 0, i === 3 ? -0.2 : 0]}>
          <boxGeometry args={[0.07, 0.28 + (i % 2) * 0.04, 0.3]} />
          <Matte color={["#e6dccb", "#6f7d5c", "#c0643f", "#2c3e63"][i]} roughness={0.8} />
        </mesh>
      ))}
    </group>
  );
}

/* ---------- Kitchen ---------- */

function Mug({ color, accent }: ModelProps) {
  const body = useLathe(
    useMemo<[number, number][]>(
      () => [
        [0, 0],
        [0.48, 0],
        [0.52, 0.04],
        [0.52, 1.0],
        [0.5, 1.03],
        [0.46, 1.03],
        [0.46, 0.1],
        [0, 0.1],
      ],
      [],
    ),
  );
  return (
    <group scale={1.2}>
      <mesh geometry={body} castShadow receiveShadow>
        <Glaze color={color} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0, 0.95, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.46, 48]} />
        <meshPhysicalMaterial color="#3b2416" roughness={0.15} clearcoat={1} />
      </mesh>
      <mesh position={[0.52, 0.52, 0]} rotation={[0, 0, -Math.PI / 2]} castShadow>
        <torusGeometry args={[0.26, 0.06, 16, 40, Math.PI]} />
        <Glaze color={accent === "#f1e8d6" ? color : accent} />
      </mesh>
    </group>
  );
}

function Bowl({ color, accent }: ModelProps) {
  const outer = useLathe(
    useMemo<[number, number][]>(() => {
      const pts: [number, number][] = [[0, 0.02]];
      for (let i = 0; i <= 40; i++) {
        const a = (i / 40) * (Math.PI / 2);
        pts.push([0.35 + Math.sin(a) * 0.65, 0.02 + (1 - Math.cos(a)) * 0.55]);
      }
      // rim and inner wall
      for (let i = 40; i >= 0; i--) {
        const a = (i / 40) * (Math.PI / 2);
        pts.push([Math.max(0.33 + Math.sin(a) * 0.6, 0), 0.08 + (1 - Math.cos(a)) * 0.5]);
      }
      pts.push([0, 0.08]);
      return pts;
    }, []),
    96,
  );
  const fruit = useMemo(
    () => [
      { p: [0.18, 0.32, 0.05] as const, r: 0.18, c: "#e0533d" },
      { p: [-0.2, 0.32, 0.12] as const, r: 0.17, c: "#e8a33d" },
      { p: [0.0, 0.34, -0.22] as const, r: 0.16, c: "#9bbf4a" },
      { p: [0.02, 0.55, 0.0] as const, r: 0.15, c: "#e8a33d" },
    ],
    [],
  );
  return (
    <group scale={1.4}>
      <mesh geometry={outer} castShadow receiveShadow>
        <Glaze color={color} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0, 0.575, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.975, 0.025, 12, 96]} />
        <meshStandardMaterial color={accent} roughness={0.5} />
      </mesh>
      {fruit.map((f, i) => (
        <mesh key={i} position={f.p as unknown as [number, number, number]} castShadow>
          <sphereGeometry args={[f.r, 32, 16]} />
          <meshPhysicalMaterial color={f.c} roughness={0.35} clearcoat={0.5} clearcoatRoughness={0.3} />
        </mesh>
      ))}
    </group>
  );
}

const registry: Record<ModelKind, (p: ModelProps) => React.JSX.Element> = {
  lamp: Lamp,
  pendant: Pendant,
  vase: Vase,
  planter: Planter,
  clock: Clock,
  speaker: Speaker,
  headphones: Headphones,
  chair: Chair,
  sideTable: SideTable,
  shelf: Shelf,
  mug: Mug,
  bowl: Bowl,
};

export function ProductModel({ kind, color, accent }: { kind: ModelKind } & ModelProps) {
  const Model = registry[kind];
  return <Model color={color} accent={accent} />;
}
