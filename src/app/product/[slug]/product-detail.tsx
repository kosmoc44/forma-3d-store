"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Check, ChevronRight, RotateCcw, ShieldCheck, Truck } from "lucide-react";
import { categoryLabel, type Product } from "@/lib/products";
import { formatPrice, cn } from "@/lib/utils";
import { useCart, FREE_SHIPPING_FROM } from "@/store/cart";
import { Button } from "@/components/ui/button";
import { Quantity } from "@/components/ui/quantity";
import { Stars } from "@/components/ui/stars";
import { Badge } from "@/components/ui/badge";

const ProductViewer = dynamic(() => import("@/components/three/product-viewer"), {
  ssr: false,
  loading: () => (
    <div className="grid h-full place-items-center">
      <div className="size-10 animate-spin rounded-full border-2 border-muted-foreground/30 border-t-accent" />
      <span className="sr-only">Loading 3D view</span>
    </div>
  ),
});

export function ProductDetail({ product }: { product: Product }) {
  const [colorIdx, setColorIdx] = useState(0);
  // Colour picked on a catalog card arrives as ?color=…
  useEffect(() => {
    const wanted = new URLSearchParams(window.location.search).get("color");
    const i = product.colors.findIndex((c) => c.name === wanted);
    if (i > 0) setColorIdx(i);
  }, [product]);
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const add = useCart((s) => s.add);
  const color = product.colors[colorIdx];

  const pickColor = (i: number) => {
    setColorIdx(i);
    const url = new URL(window.location.href);
    url.searchParams.set("color", product.colors[i].name);
    window.history.replaceState(null, "", url);
  };

  const onAdd = () => {
    add(product.slug, color.name, qty);
    setAdded(true);
    setTimeout(() => setAdded(false), 1800);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 pt-4 sm:px-6 lg:pt-8">
      <nav aria-label="Breadcrumb" className="mb-4 flex items-center gap-1 text-sm text-muted-foreground">
        <Link href="/shop" className="hover:text-foreground">
          Shop
        </Link>
        <ChevronRight className="size-3.5" />
        <Link href={`/shop?category=${product.category}`} className="hover:text-foreground">
          {categoryLabel(product.category)}
        </Link>
        <ChevronRight className="size-3.5" />
        <span className="truncate text-foreground">{product.name}</span>
      </nav>

      <div className="grid gap-8 lg:grid-cols-[1.25fr_1fr] lg:gap-12">
        <div
          className="relative aspect-square w-full overflow-hidden rounded-[2rem] lg:sticky lg:top-24 lg:aspect-[5/5]"
          style={{
            background: `radial-gradient(100% 80% at 50% 25%, color-mix(in oklab, ${color.hex} 18%, var(--card)), var(--muted))`,
            transition: "background 400ms ease",
          }}
        >
          <ProductViewer kind={product.model} color={color.hex} accent={product.accent} />
          <div className="pointer-events-none absolute left-4 top-4 flex gap-1.5">
            <Badge>3D</Badge>
            {product.isNew && <Badge>New</Badge>}
          </div>
        </div>

        <div className="space-y-6 animate-fade-up">
          <div className="space-y-2">
            <p className="text-sm uppercase tracking-wider text-muted-foreground">{categoryLabel(product.category)}</p>
            <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">{product.name}</h1>
            <p className="text-lg text-muted-foreground">{product.tagline}</p>
            <Stars rating={product.rating} reviews={product.reviews} />
          </div>

          <div className="flex items-baseline gap-3">
            <span className="text-3xl font-semibold tabular-nums">{formatPrice(product.price)}</span>
            {product.compareAt && (
              <>
                <span className="text-lg text-muted-foreground line-through tabular-nums">{formatPrice(product.compareAt)}</span>
                <Badge className="bg-accent text-accent-foreground">
                  Save {Math.round((1 - product.price / product.compareAt) * 100)}%
                </Badge>
              </>
            )}
          </div>

          <fieldset>
            <legend className="mb-3 text-sm">
              Colour: <span className="font-medium">{color.name}</span>
            </legend>
            <div className="flex gap-3" role="radiogroup">
              {product.colors.map((c, i) => (
                <button
                  key={c.name}
                  type="button"
                  role="radio"
                  aria-checked={i === colorIdx}
                  aria-label={c.name}
                  onClick={() => pickColor(i)}
                  className={cn(
                    "size-10 rounded-full border border-black/10 ring-offset-[3px] ring-offset-background transition",
                    i === colorIdx ? "ring-2 ring-foreground" : "hover:scale-110",
                  )}
                  style={{ background: c.hex }}
                />
              ))}
            </div>
          </fieldset>

          <div className="flex gap-3">
            <Quantity value={qty} onChange={setQty} />
            <Button variant="accent" size="lg" className="flex-1" onClick={onAdd} aria-live="polite">
              {added ? (
                <>
                  <Check /> Added to cart
                </>
              ) : (
                <>Add to cart · {formatPrice(product.price * qty)}</>
              )}
            </Button>
          </div>

          <p className="text-muted-foreground leading-relaxed">{product.description}</p>

          <ul className="space-y-2 text-sm">
            {product.features.map((f) => (
              <li key={f} className="flex items-center gap-2">
                <Check className="size-4 text-accent" /> {f}
              </li>
            ))}
          </ul>

          <div className="divide-y rounded-2xl border bg-card">
            <details className="group px-5 py-4" open>
              <summary className="flex cursor-pointer list-none items-center justify-between font-medium">
                Details
                <ChevronRight className="size-4 transition group-open:rotate-90" />
              </summary>
              <dl className="mt-3 grid grid-cols-[110px_1fr] gap-y-2 text-sm">
                <dt className="text-muted-foreground">Material</dt>
                <dd>{product.material}</dd>
                <dt className="text-muted-foreground">Size</dt>
                <dd>{product.dimensions}</dd>
                <dt className="text-muted-foreground">Colours</dt>
                <dd>{product.colors.map((c) => c.name).join(", ")}</dd>
              </dl>
            </details>
            <details className="group px-5 py-4">
              <summary className="flex cursor-pointer list-none items-center justify-between font-medium">
                Shipping and returns
                <ChevronRight className="size-4 transition group-open:rotate-90" />
              </summary>
              <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
                <li className="flex gap-2">
                  <Truck className="size-4 shrink-0" /> Free shipping on orders over {formatPrice(FREE_SHIPPING_FROM)}.
                </li>
                <li className="flex gap-2">
                  <RotateCcw className="size-4 shrink-0" /> Return within 30 days.
                </li>
                <li className="flex gap-2">
                  <ShieldCheck className="size-4 shrink-0" /> 2-year warranty.
                </li>
              </ul>
            </details>
          </div>
        </div>
      </div>
    </div>
  );
}
