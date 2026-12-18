"use client";

/*
 * Hero layout follows the pmndrs example "dbismut-furniture" by dbismut
 * (App.tsx and styles.css): a paragraph of object names over a full-bleed scene;
 * names that exist in 3D are clickable, the rest are dimmed, and the shown one
 * is underlined. Source: https://github.com/pmndrs/examples/tree/main/examples/dbismut-furniture
 * MIT License, Copyright (c) 2024 Poimandres.
 * Added for Forma: real store products, price and link for the shown product,
 * keyboard and touch support, and an automatic slow tour when nobody interacts.
 */

import dynamic from "next/dynamic";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowRight } from "lucide-react";
import { getProduct, type Product } from "@/lib/products";
import { formatPrice, cn } from "@/lib/utils";
import { useInView } from "@/hooks/use-in-view";

const XFadeHeroScene = dynamic(() => import("./three/xfade-hero-scene"), { ssr: false });

/** Words of the paragraph. A slug means the word opens a real product in 3D. */
const WORDS: { text: string; slug?: string }[] = [
  { text: "Sofa", slug: "halden-velvet-sofa" },
  { text: "Rug" },
  { text: "Lounge chair", slug: "sol-lounge-chair" },
  { text: "Mirror" },
  { text: "Table lamp", slug: "prism-table-lamp" },
  { text: "Pouf", slug: "lune-silk-pouf" },
  { text: "Shelf" },
  { text: "Tufted chair", slug: "regent-tufted-chair" },
  { text: "Candle" },
  { text: "Planter", slug: "fern-terracotta-planter" },
  { text: "Wall lamp", slug: "ember-wall-lamp" },
  { text: "Throw" },
  { text: "Teacup", slug: "willow-teacup-set" },
  { text: "Vase" },
  { text: "Glass dish", slug: "aurora-glass-dish" },
];

const ITEMS = WORDS.filter((w) => w.slug).map((w) => getProduct(w.slug!)!) as Product[];
const KINDS = ITEMS.map((p) => p.model);

export function FurnitureHero() {
  const section = useRef<HTMLElement>(null);
  const [shown, setShown] = useState(0);
  const [ready, setReady] = useState(false);
  const lastTouch = useRef(0);
  const active = useInView(section, "0px");
  const onReady = useCallback(() => setReady(true), []);

  const pick = (i: number) => {
    lastTouch.current = Date.now();
    setShown(i);
  };

  // A slow tour through the products while nobody is pointing at a word.
  useEffect(() => {
    if (!active || !ready) return;
    const id = setInterval(() => {
      if (Date.now() - lastTouch.current < 7000) return;
      setShown((i) => (i + 1) % ITEMS.length);
    }, 3800);
    return () => clearInterval(id);
  }, [active, ready]);

  const product = ITEMS[shown];

  return (
    <section
      ref={section}
      className="relative -mt-px flex min-h-[calc(100svh-4rem)] flex-col overflow-hidden bg-[#d6d5cf] text-[#1c1b19]"
      aria-label="Forma products in 3D"
    >
      <div
        className={cn(
          "relative h-[46svh] w-full shrink-0 transition-opacity duration-1000 md:absolute md:inset-0 md:h-auto",
          ready ? "opacity-100" : "opacity-0",
        )}
      >
        <XFadeHeroScene kinds={KINDS} shownIndex={shown} eventSource={section} active={active} onReady={onReady} />
      </div>
      {!ready && (
        <div className="pointer-events-none absolute inset-x-0 top-[23svh] grid place-items-center md:top-1/2" aria-hidden>
          <div className="size-8 animate-spin rounded-full border-2 border-black/15 border-t-black/60" />
        </div>
      )}

      <div className="relative z-10 mx-auto flex w-[90%] max-w-7xl flex-1 flex-col justify-center gap-8 pb-10 md:py-16">
        <p className="text-xs font-medium uppercase tracking-[0.2em] text-black/55 animate-fade-up">
          Forma · <span className="md:hidden">tap</span>
          <span className="hidden md:inline">hover</span> a name to see it in 3D
        </p>
        <p className="text-[clamp(1.55rem,4.2vw,3.6rem)] font-semibold leading-[1.12] tracking-tight">
          {WORDS.map((w, i) => {
            const index = w.slug ? ITEMS.findIndex((p) => p.slug === w.slug) : -1;
            const isShown = index === shown;
            return (
              <span key={w.text} className="animate-fade-up" style={{ animationDelay: `${80 + i * 35}ms` }}>
                {index < 0 ? (
                  <span className="mr-[0.15em] opacity-20">{w.text}.</span>
                ) : (
                  <button
                    type="button"
                    className={cn(
                      "mr-[0.15em] cursor-pointer rounded-sm text-left decoration-[0.06em] underline-offset-[0.08em] outline-none transition-opacity [text-decoration-skip-ink:none] hover:underline focus-visible:underline",
                      isShown && "underline",
                    )}
                    onPointerEnter={(e) => e.pointerType === "mouse" && pick(index)}
                    onFocus={() => pick(index)}
                    onClick={() => pick(index)}
                    aria-pressed={isShown}
                  >
                    {w.text}.
                  </button>
                )}{" "}
              </span>
            );
          })}
        </p>

        <div className="flex flex-wrap items-end justify-between gap-4 border-t border-black/15 pt-5">
          <div aria-live="polite">
            <p className="text-sm text-black/55">Now showing</p>
            <p className="text-xl font-semibold tracking-tight">
              {product.name} <span className="font-normal text-black/55">· {formatPrice(product.price)}</span>
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link
              href={`/product/${product.slug}`}
              className="inline-flex h-11 items-center gap-2 rounded-full bg-[#1c1b19] px-5 text-sm font-medium text-[#f3f1ec] transition hover:bg-black"
            >
              Open in 3D <ArrowRight className="size-4" />
            </Link>
            <Link
              href="/shop"
              className="inline-flex h-11 items-center rounded-full border border-black/20 px-5 text-sm font-medium transition hover:bg-black/5"
            >
              Shop all
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
