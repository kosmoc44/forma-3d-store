"use client";

import Link from "next/link";
import { useState } from "react";
import { Plus } from "lucide-react";
import type { Product } from "@/lib/products";
import { categoryLabel } from "@/lib/products";
import { formatPrice, cn } from "@/lib/utils";
import { useCart } from "@/store/cart";
import { ProductThumb } from "@/components/three/product-thumb";
import { Badge } from "@/components/ui/badge";

export function ProductCard({ product, index = 0 }: { product: Product; index?: number }) {
  const [colorIdx, setColorIdx] = useState(0);
  const [hovered, setHovered] = useState(false);
  const add = useCart((s) => s.add);
  const color = product.colors[colorIdx];

  return (
    <article
      className="group relative animate-fade-in"
      style={{ animationDelay: `${Math.min(index, 8) * 50}ms` }}
      onPointerEnter={() => setHovered(true)}
      onPointerLeave={() => setHovered(false)}
    >
      <Link
        href={`/product/${product.slug}?color=${encodeURIComponent(color.name)}`}
        className="relative block aspect-[4/5] overflow-hidden rounded-2xl outline-none ring-ring/40 transition focus-visible:ring-4"
        style={{ background: `radial-gradient(120% 90% at 50% 20%, color-mix(in oklab, ${color.hex} 16%, var(--card)), var(--muted))` }}
        aria-label={`${product.name}, ${formatPrice(product.price)}`}
      >
        <ProductThumb kind={product.model} color={color.hex} accent={product.accent} hovered={hovered} />
        <div className="absolute left-3 top-3 z-[31] flex gap-1.5">
          {product.isNew && <Badge>New</Badge>}
          {product.compareAt && <Badge className="bg-accent text-accent-foreground">Sale</Badge>}
        </div>
      </Link>

      <button
        type="button"
        onClick={() => add(product.slug, color.name)}
        className="absolute right-3 top-3 z-[31] grid size-9 translate-y-1 place-items-center rounded-full bg-primary text-primary-foreground opacity-0 shadow-lg transition duration-300 hover:scale-105 focus-visible:translate-y-0 focus-visible:opacity-100 group-hover:translate-y-0 group-hover:opacity-100 max-md:translate-y-0 max-md:opacity-100"
        aria-label={`Add ${product.name} in ${color.name} to cart`}
      >
        <Plus className="size-4" />
      </button>

      <div className="mt-3 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs uppercase tracking-wider text-muted-foreground">{categoryLabel(product.category)}</p>
          <h3 className="truncate font-medium">
            <Link href={`/product/${product.slug}`} className="hover:underline">
              {product.name}
            </Link>
          </h3>
        </div>
        <div className="text-right">
          <p className="font-medium tabular-nums">{formatPrice(product.price)}</p>
          {product.compareAt && <p className="text-xs text-muted-foreground line-through tabular-nums">{formatPrice(product.compareAt)}</p>}
        </div>
      </div>
      <div className="mt-2 flex gap-1.5" role="radiogroup" aria-label={`${product.name} colour`}>
        {product.colors.map((c, i) => (
          <button
            key={c.name}
            type="button"
            role="radio"
            aria-checked={i === colorIdx}
            aria-label={c.name}
            title={c.name}
            onClick={() => setColorIdx(i)}
            className={cn(
              "size-5 rounded-full border border-black/10 ring-offset-2 ring-offset-background transition",
              i === colorIdx ? "ring-2 ring-foreground/70" : "hover:scale-110",
            )}
            style={{ background: c.hex }}
          />
        ))}
      </div>
    </article>
  );
}
