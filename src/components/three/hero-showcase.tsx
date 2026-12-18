"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useInView } from "@/hooks/use-in-view";
import { ArrowUpRight } from "lucide-react";
import { products, type ModelKind } from "@/lib/products";
import { formatPrice } from "@/lib/utils";
import type { HeroItem } from "./hero-scene";

const HeroScene = dynamic(() => import("./hero-scene"), { ssr: false });

const PICKS: { kind: ModelKind; scale: number }[] = [
  { kind: "lamp", scale: 1 },
  { kind: "chair", scale: 1.05 },
  { kind: "speaker", scale: 1.05 },
  { kind: "vase", scale: 1.05 },
];

export function HeroShowcase() {
  const items = useMemo(
    () =>
      PICKS.map(({ kind, scale }) => {
        const p = products.find((x) => x.model === kind)!;
        return { product: p, item: { kind, scale, color: p.colors[0].hex, accent: p.accent } satisfies HeroItem };
      }),
    [],
  );
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [ready, setReady] = useState(false);
  const [loaded, setLoaded] = useState(0);
  const box = useRef<HTMLDivElement>(null);
  const active = useInView(box, "0px");
  const onReady = useCallback(() => setReady(true), []);

  useEffect(() => {
    if (paused) return;
    const id = setInterval(() => setIndex((i) => (i + 1) % items.length), 6000);
    return () => clearInterval(id);
  }, [paused, items.length]);

  const current = items[index];

  return (
    <div
      ref={box}
      className="relative aspect-[4/5] w-full overflow-hidden rounded-[2rem] bg-[#15120f] text-white shadow-2xl shadow-black/20 sm:aspect-[5/4]"
      onPointerEnter={() => setPaused(true)}
      onPointerLeave={() => setPaused(false)}
    >
      <div className={`absolute inset-0 transition-opacity duration-1000 ${ready ? "opacity-100" : "opacity-0"}`}>
        <HeroScene item={current.item} onReady={onReady} onProgress={setLoaded} active={active || !ready} />
      </div>
      <div
        className={`pointer-events-none absolute inset-0 grid place-items-center transition-opacity duration-700 ${ready ? "opacity-0" : "opacity-100"}`}
        aria-hidden={ready}
      >
        <div className="w-40 text-center">
          <p className="text-sm tracking-[0.3em] text-white/70">FORMA</p>
          <div className="mt-3 h-px w-full overflow-hidden bg-white/15">
            <div className="h-full bg-white/80 transition-[width] duration-300" style={{ width: `${Math.max(loaded, 6)}%` }} />
          </div>
          <p className="mt-2 font-mono text-[11px] text-white/40">Setting the studio lights · {Math.round(loaded)}%</p>
        </div>
      </div>

      <div className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between p-5 sm:p-6">
        <span className="font-mono text-xs tracking-widest text-white/50">
          {String(index + 1).padStart(2, "0")} / {String(items.length).padStart(2, "0")}
        </span>
        <span className="rounded-full border border-white/15 px-3 py-1 text-[11px] uppercase tracking-widest text-white/60">
          Live 3D
        </span>
      </div>

      <div className="absolute inset-x-0 bottom-0 flex flex-col gap-4 bg-gradient-to-t from-black/60 via-black/20 to-transparent p-5 sm:flex-row sm:items-end sm:justify-between sm:p-6">
        <Link href={`/product/${current.product.slug}`} className="group block" key={current.product.slug}>
          <span className="block text-xs uppercase tracking-widest text-white/50 animate-fade-in">{current.product.tagline}</span>
          <span className="mt-1 flex items-center gap-2 text-xl font-medium animate-fade-up sm:text-2xl">
            {current.product.name}
            <ArrowUpRight className="size-5 opacity-60 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100" />
          </span>
          <span className="text-sm text-white/70">{formatPrice(current.product.price)}</span>
        </Link>
        <div className="flex gap-1.5" role="tablist" aria-label="Choose a product to show">
          {items.map(({ product }, i) => (
            <button
              key={product.slug}
              type="button"
              role="tab"
              aria-selected={i === index}
              onClick={() => setIndex(i)}
              className={`rounded-full px-3 py-1.5 text-xs backdrop-blur transition ${
                i === index ? "bg-white text-black" : "bg-white/10 text-white/80 hover:bg-white/20"
              }`}
            >
              {product.name.split(" ")[0]}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
