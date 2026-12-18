"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { RoundedBox } from "@react-three/drei";
import * as THREE from "three";
import type { ModelKind } from "@/lib/products";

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

function Matte({ color, roughness = 0.6, metalness = 0 }: { color: string; roughness?: number; metalness?: number }) {
  return <meshStandardMaterial color={color} roughness={roughness} metalness={metalness} />;
}

function Metal({ color }: { color: string }) {
  return <meshStandardMaterial color={color} roughness={0.28} metalness={0.85} />;
}

/* ---------- Lighting ---------- */

function Lamp({ color, accent }: ModelProps) {
  return (
    <group>
      <mesh position={[0, 0.05, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.5, 0.55, 0.1, SEG]} />
        <Matte color={color} roughness={0.45} />
      </mesh>
      <mesh position={[0, 0.75, 0]} castShadow>
        <cylinderGeometry args={[0.035, 0.035, 1.3, 24]} />
        <Metal color={accent} />
      </mesh>
      <mesh position={[0, 1.38, 0]} castShadow>
        <sphereGeometry args={[0.62, SEG, 32, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshStandardMaterial color={color} roughness={0.45} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0, 1.42, 0]}>
        <sphereGeometry args={[0.14, 32, 16]} />
        <meshStandardMaterial color="#fff2d6" emissive="#ffd9a0" emissiveIntensity={2.2} toneMapped={false} />
      </mesh>
      <mesh position={[0, 1.38, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.62, 0.012, 12, SEG]} />
        <Metal color={accent} />
      </mesh>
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
        <Matte color={accent} roughness={0.8} />
      </mesh>
      <mesh position={[0, 0.85, 0]} geometry={shade} castShadow>
        <meshStandardMaterial color={color} roughness={0.35} metalness={0.2} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0, 0.9, 0]}>
        <cylinderGeometry args={[0.12, 0.12, 0.1, 32]} />
        <Metal color={accent} />
      </mesh>
      <mesh position={[0, 0.8, 0]}>
        <sphereGeometry args={[0.13, 32, 16]} />
        <meshStandardMaterial color="#fff2d6" emissive="#ffd9a0" emissiveIntensity={2.4} toneMapped={false} />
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
      <meshPhysicalMaterial color={color} roughness={0.35} clearcoat={0.6} clearcoatRoughness={0.25} />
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
  const leaves = useMemo(
    () =>
      Array.from({ length: 9 }, (_, i) => {
        const a = (i / 9) * Math.PI * 2 + (i % 2) * 0.3;
        const tilt = 0.35 + (i % 3) * 0.15;
        return { a, tilt, h: 0.75 + (i % 3) * 0.18 };
      }),
    [],
  );
  return (
    <group>
      <mesh geometry={pot} castShadow receiveShadow>
        <Matte color={color} roughness={0.8} />
      </mesh>
      <mesh position={[0, 0.85, 0]}>
        <cylinderGeometry args={[0.58, 0.58, 0.02, 48]} />
        <Matte color="#4a3a2c" roughness={1} />
      </mesh>
      {leaves.map((l, i) => (
        <group key={i} position={[0, 0.85, 0]} rotation={[0, l.a, 0]}>
          <mesh position={[0, l.h / 2, 0.12]} rotation={[l.tilt, 0, 0]} castShadow scale={[1, 1, 0.35]}>
            <capsuleGeometry args={[0.09, l.h, 6, 12]} />
            <Matte color={accent} roughness={0.55} />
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
        <Matte color={color} roughness={0.4} />
      </mesh>
      <mesh position={[0, 0, 0.112]}>
        <circleGeometry args={[0.7, SEG]} />
        <Matte color="#f7f4ee" roughness={0.7} />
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
        <Metal color="#d0d0d0" />
      </mesh>
      {/* stand */}
      <mesh position={[-0.35, -0.78, -0.05]} rotation={[0, 0, 0.35]} castShadow>
        <cylinderGeometry args={[0.025, 0.025, 0.55, 12]} />
        <Metal color={accent} />
      </mesh>
      <mesh position={[0.35, -0.78, -0.05]} rotation={[0, 0, -0.35]} castShadow>
        <cylinderGeometry args={[0.025, 0.025, 0.55, 12]} />
        <Metal color={accent} />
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
        <meshStandardMaterial color={color} roughness={0.95} />
      </mesh>
      <mesh position={[0, 0.85, 0]} rotation={[0, 0, 0.25]}>
        <torusGeometry args={[0.86, 0.035, 16, 96]} />
        <Metal color={accent} />
      </mesh>
      <mesh position={[0, 1.6, 0]}>
        <cylinderGeometry args={[0.12, 0.12, 0.02, 32]} />
        <meshStandardMaterial color="#ffffff" emissive="#ffffff" emissiveIntensity={0.6} roughness={0.4} />
      </mesh>
    </group>
  );
}

function Headphones({ color, accent }: ModelProps) {
  return (
    <group position={[0, -0.12, 0]} rotation={[0, 0.5, 0]}>
      <mesh position={[0, 0.75, 0]} castShadow>
        <torusGeometry args={[0.62, 0.06, 20, 64, Math.PI]} />
        <Matte color={color} roughness={0.5} />
      </mesh>
      {[-1, 1].map((side) => (
        <group key={side} position={[side * 0.66, 0.55, 0]}>
          <mesh position={[0, 0.2, 0]}>
            <cylinderGeometry args={[0.03, 0.03, 0.3, 12]} />
            <Metal color={accent} />
          </mesh>
          <mesh rotation={[0, 0, Math.PI / 2]} castShadow>
            <capsuleGeometry args={[0.28, 0.08, 12, 32]} />
            <Matte color={color} roughness={0.45} />
          </mesh>
          <mesh position={[-side * 0.1, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
            <torusGeometry args={[0.2, 0.08, 16, 40]} />
            <Matte color="#2a2a2d" roughness={0.9} />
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
          <Matte color={accent} roughness={0.55} />
        </mesh>
      ))}
      <RoundedBox args={[1.45, 0.32, 1.2]} radius={0.14} smoothness={6} position={[0, 0.66, 0.05]} castShadow receiveShadow>
        <meshStandardMaterial color={color} roughness={0.95} />
      </RoundedBox>
      <mesh position={[0, 0.95, -0.15]} rotation={[0.1, 0, 0]} castShadow>
        <torusGeometry args={[0.62, 0.17, 24, 64, Math.PI]} />
        <meshStandardMaterial color={color} roughness={0.95} />
      </mesh>
    </group>
  );
}

function SideTable({ color, accent }: ModelProps) {
  return (
    <group>
      <mesh position={[0, 1.3, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.8, 0.8, 0.08, SEG]} />
        <Matte color={color} roughness={0.5} />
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
          <Matte color={color} roughness={0.7} />
        </mesh>
      ))}
      {[-w / 2 + t / 2, 0, w / 2 - t / 2].map((x) => (
        <mesh key={`v${x}`} position={[x, 0.8, 0]} castShadow>
          <boxGeometry args={[t, 1.6, d]} />
          <Matte color={color} roughness={0.7} />
        </mesh>
      ))}
      {/* small objects on the shelf */}
      <mesh position={[-0.4, 0.2, 0]} castShadow>
        <sphereGeometry args={[0.16, 32, 16]} />
        <Matte color={accent} roughness={0.4} />
      </mesh>
      <mesh position={[0.4, 0.98, 0]} castShadow>
        <cylinderGeometry args={[0.12, 0.15, 0.32, 32]} />
        <Matte color="#2f3a4a" roughness={0.5} />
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
        <meshStandardMaterial color={color} roughness={0.75} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0, 0.95, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.46, 48]} />
        <meshPhysicalMaterial color="#3b2416" roughness={0.15} clearcoat={1} />
      </mesh>
      <mesh position={[0.52, 0.52, 0]} rotation={[0, 0, -Math.PI / 2]} castShadow>
        <torusGeometry args={[0.26, 0.06, 16, 40, Math.PI]} />
        <meshStandardMaterial color={accent === "#f1e8d6" ? color : accent} roughness={0.75} />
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
        <meshPhysicalMaterial color={color} roughness={0.4} clearcoat={0.4} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0, 0.575, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.975, 0.025, 12, 96]} />
        <meshStandardMaterial color={accent} roughness={0.5} />
      </mesh>
      {fruit.map((f, i) => (
        <mesh key={i} position={f.p as unknown as [number, number, number]} castShadow>
          <sphereGeometry args={[f.r, 32, 16]} />
          <meshStandardMaterial color={f.c} roughness={0.35} />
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
