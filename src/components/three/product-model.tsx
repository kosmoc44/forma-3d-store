"use client";

import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import { useLoader, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { GLTFLoader, type GLTF } from "three/examples/jsm/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";
import type { ModelKind } from "@/lib/products";

/**
 * Loads the product models from /public/models.
 *
 * The files are Khronos glTF Sample Assets (see CREDITS.md), compressed with
 * glTF-Transform (meshopt geometry, WebP textures). three's own GLTFLoader is
 * used because it reads the newer material extensions these assets rely on:
 * sheen velvet, anisotropic brushed metal, iridescent and see-through glass.
 */

export const modelUrl = (kind: ModelKind) => `/models/${kind}.glb`;

const withMeshopt = (loader: GLTFLoader) => {
  loader.setMeshoptDecoder(MeshoptDecoder);
};

export function useProductGLTF(kind: ModelKind) {
  return useLoader(GLTFLoader, modelUrl(kind), withMeshopt) as GLTF;
}

export function preloadProduct(kind: ModelKind) {
  useLoader.preload(GLTFLoader, modelUrl(kind), withMeshopt);
}

type VariantMapping = { material: number; variants: number[] };

type Prepared = {
  template: THREE.Object3D;
  size: THREE.Vector3;
  center: THREE.Vector3;
  minY: number;
  variantNames: string[];
};

const prepared = new WeakMap<GLTF, Prepared>();

/** Parts of the sample files that are not part of the product: lights, a price label, animated fireflies. */
function isExtra(o: THREE.Object3D) {
  if ((o as THREE.Light).isLight || (o as THREE.Camera).isCamera) return true;
  if (/firefly|pointlight/i.test(o.name)) return true;
  const mesh = o as THREE.Mesh;
  if (mesh.isMesh) {
    const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
    if (mats.some((m) => /label/i.test(m.name))) return true;
  }
  return false;
}

function prepare(gltf: GLTF): Prepared {
  const cached = prepared.get(gltf);
  if (cached) return cached;

  const template = gltf.scene;
  const extras: THREE.Object3D[] = [];
  template.traverse((o) => {
    if (isExtra(o)) extras.push(o);
  });
  extras.forEach((o) => o.removeFromParent());

  template.traverse((o) => {
    const mesh = o as THREE.Mesh;
    if (!mesh.isMesh) return;
    mesh.castShadow = true;
    mesh.receiveShadow = true;
  });

  const box = new THREE.Box3().setFromObject(template, true);
  const size = box.getSize(new THREE.Vector3());
  const center = box.getCenter(new THREE.Vector3());
  const json = gltf.parser.json as { extensions?: { KHR_materials_variants?: { variants: { name: string }[] } } };
  const variantNames = json.extensions?.KHR_materials_variants?.variants.map((v) => v.name) ?? [];

  const result = { template, size, center, minY: box.min.y, variantNames };
  prepared.set(gltf, result);
  return result;
}

/**
 * three's GLTFLoader does not apply KHR_materials_variants by itself, so the
 * variant materials are loaded through the loader's parser and swapped in here.
 */
const variantCache = new WeakMap<GLTF, Map<number, Promise<Map<number, THREE.Material>>>>();

function loadVariant(gltf: GLTF, variantIndex: number) {
  let perGltf = variantCache.get(gltf);
  if (!perGltf) {
    perGltf = new Map();
    variantCache.set(gltf, perGltf);
  }
  let job = perGltf.get(variantIndex);
  if (!job) {
    const wanted = new Set<number>();
    prepare(gltf).template.traverse((o) => {
      const mappings = o.userData.gltfExtensions?.KHR_materials_variants?.mappings as VariantMapping[] | undefined;
      mappings?.forEach((m) => m.variants.includes(variantIndex) && wanted.add(m.material));
    });
    job = Promise.all(
      [...wanted].map(async (index) => [index, (await gltf.parser.getDependency("material", index)) as THREE.Material] as const),
    ).then((pairs) => new Map(pairs));
    perGltf.set(variantIndex, job);
  }
  return job;
}

const defaultMaterials = new WeakMap<THREE.Object3D, Map<THREE.Object3D, THREE.Material | THREE.Material[]>>();

export function ProductModel({
  kind,
  variant,
  fit = 1.6,
  onMaterials,
  repaint,
  ...props
}: {
  kind: ModelKind;
  /** Name of a KHR_materials_variants variant, e.g. "Navy". */
  variant?: string;
  /** The longest side of the model is scaled to this many units, bottom resting on y = 0. */
  fit?: number;
  /** Called after the colour variant's materials are on the model. */
  onMaterials?: () => void;
  /** Change this to put the chosen materials back on (see ProductViewer). */
  repaint?: number;
} & Omit<React.ComponentProps<"group">, "children">) {
  const gltf = useProductGLTF(kind);
  const info = prepare(gltf);
  const clone = useMemo(() => {
    const c = info.template.clone(true);
    // Remembered per clone (not in the template's userData, which clone() copies as JSON).
    const defaults = new Map<THREE.Object3D, THREE.Material | THREE.Material[]>();
    c.traverse((o) => {
      if ((o as THREE.Mesh).isMesh) defaults.set(o, (o as THREE.Mesh).material);
    });
    defaultMaterials.set(c, defaults);
    return c;
  }, [info]);
  const scale = fit / Math.max(info.size.x, info.size.y, info.size.z);
  const chosen = useRef(new Map<THREE.Mesh, THREE.Material | THREE.Material[]>());
  // Canvases here draw only when something changes, so ask for a new frame after a material swap.
  const invalidate = useThree((s) => s.invalidate);

  useEffect(() => {
    const index = variant ? info.variantNames.indexOf(variant) : -1;
    let cancelled = false;
    const apply = (materials?: Map<number, THREE.Material>) => {
      clone.traverse((o) => {
        const mesh = o as THREE.Mesh;
        if (!mesh.isMesh) return;
        const mappings = mesh.userData.gltfExtensions?.KHR_materials_variants?.mappings as VariantMapping[] | undefined;
        const hit = mappings?.find((m) => m.variants.includes(index));
        mesh.material = (hit && materials?.get(hit.material)) || defaultMaterials.get(clone)!.get(mesh)!;
        chosen.current.set(mesh, mesh.material);
      });
      onMaterials?.();
      invalidate();
    };
    if (index < 0) apply();
    else loadVariant(gltf, index).then((m) => !cancelled && apply(m));
    return () => {
      cancelled = true;
    };
  }, [clone, gltf, info, variant, onMaterials, invalidate]);

  useLayoutEffect(() => {
    chosen.current.forEach((material, mesh) => (mesh.material = material));
    invalidate();
  }, [repaint, invalidate]);

  return (
    <group {...props}>
      <group scale={scale}>
        <primitive object={clone} position={[-info.center.x, -info.minY, -info.center.z]} />
      </group>
    </group>
  );
}

/** Height of the model once scaled with the given fit. Useful to aim a camera at its middle. */
export function useModelHeight(kind: ModelKind, fit = 1.6) {
  const info = prepare(useProductGLTF(kind));
  return (info.size.y * fit) / Math.max(info.size.x, info.size.y, info.size.z);
}
