"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { categories, priceBounds, products, type Category } from "@/lib/products";
import { ProductCard } from "@/components/product-card";
import { Button } from "@/components/ui/button";
import { cn, formatPrice } from "@/lib/utils";

const sorts = {
  featured: "Featured",
  "price-asc": "Price: low to high",
  "price-desc": "Price: high to low",
  rating: "Best rated",
  new: "New first",
} as const;
type SortKey = keyof typeof sorts;

export function ShopView() {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const searchRef = useRef<HTMLInputElement>(null);
  const [panelOpen, setPanelOpen] = useState(false);

  const q = params.get("q") ?? "";
  const categoryParam = params.get("category");
  const selected = useMemo(() => (categoryParam?.split(",").filter(Boolean) ?? []) as Category[], [categoryParam]);
  const maxPrice = Number(params.get("max")) || priceBounds.max;
  const sale = params.get("sale") === "1";
  const sort = (params.get("sort") as SortKey) in sorts ? (params.get("sort") as SortKey) : "featured";

  // Local text so typing feels instant; written to the URL after a short pause.
  const [text, setText] = useState(q);
  useEffect(() => setText(q), [q]);

  const update = (patch: Record<string, string | null>) => {
    const next = new URLSearchParams(params.toString());
    next.delete("focus");
    for (const [k, v] of Object.entries(patch)) {
      if (v === null || v === "") next.delete(k);
      else next.set(k, v);
    }
    const qs = next.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  };

  useEffect(() => {
    if (text === q) return;
    const t = setTimeout(() => update({ q: text.trim() || null }), 250);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text]);

  useEffect(() => {
    if (params.get("focus") === "search") searchRef.current?.focus();
  }, [params]);

  const toggleCategory = (id: Category) => {
    const next = selected.includes(id) ? selected.filter((c) => c !== id) : [...selected, id];
    update({ category: next.join(",") || null });
  };

  const results = useMemo(() => {
    const needle = q.toLowerCase();
    const list = products.filter(
      (p) =>
        (selected.length === 0 || selected.includes(p.category)) &&
        p.price <= maxPrice &&
        (!sale || p.compareAt) &&
        (!needle ||
          [p.name, p.tagline, p.category, p.material, ...p.colors.map((c) => c.name)].join(" ").toLowerCase().includes(needle)),
    );
    const sorted = [...list];
    if (sort === "price-asc") sorted.sort((a, b) => a.price - b.price);
    if (sort === "price-desc") sorted.sort((a, b) => b.price - a.price);
    if (sort === "rating") sorted.sort((a, b) => b.rating - a.rating);
    if (sort === "new") sorted.sort((a, b) => Number(!!b.isNew) - Number(!!a.isNew));
    if (sort === "featured") sorted.sort((a, b) => Number(!!b.featured) - Number(!!a.featured));
    return sorted;
  }, [q, selected, maxPrice, sale, sort]);

  const activeCount = selected.length + (maxPrice < priceBounds.max ? 1 : 0) + (sale ? 1 : 0) + (q ? 1 : 0);
  const resetAll = () => {
    setText("");
    router.replace(pathname, { scroll: false });
  };

  const filters = (
    <div className="space-y-7">
      <fieldset>
        <legend className="mb-3 text-sm font-medium">Category</legend>
        <div className="flex flex-wrap gap-2">
          {categories.map((c) => {
            const on = selected.includes(c.id);
            return (
              <button
                key={c.id}
                type="button"
                aria-pressed={on}
                onClick={() => toggleCategory(c.id)}
                className={cn(
                  "rounded-full border px-3.5 py-1.5 text-sm transition",
                  on ? "border-primary bg-primary text-primary-foreground" : "bg-card hover:border-foreground/30",
                )}
              >
                {c.label}
              </button>
            );
          })}
        </div>
      </fieldset>

      <fieldset>
        <legend className="mb-3 flex w-full justify-between text-sm font-medium">
          <span>Max price</span>
          <span className="tabular-nums text-muted-foreground">{formatPrice(maxPrice)}</span>
        </legend>
        <input
          type="range"
          min={priceBounds.min}
          max={priceBounds.max}
          step={5}
          value={maxPrice}
          onChange={(e) => update({ max: Number(e.target.value) >= priceBounds.max ? null : e.target.value })}
          className="w-full accent-[var(--accent)]"
          aria-label="Maximum price"
        />
        <div className="mt-1 flex justify-between text-xs text-muted-foreground tabular-nums">
          <span>{formatPrice(priceBounds.min)}</span>
          <span>{formatPrice(priceBounds.max)}</span>
        </div>
      </fieldset>

      <label className="flex cursor-pointer items-center justify-between gap-3 text-sm font-medium">
        On sale only
        <input
          type="checkbox"
          checked={sale}
          onChange={(e) => update({ sale: e.target.checked ? "1" : null })}
          className="peer sr-only"
        />
        <span className="relative h-6 w-11 rounded-full bg-muted ring-1 ring-border transition after:absolute after:left-0.5 after:top-0.5 after:size-5 after:rounded-full after:bg-card after:shadow after:transition peer-checked:bg-accent peer-checked:after:translate-x-5 peer-focus-visible:ring-2 peer-focus-visible:ring-ring" />
      </label>

      {activeCount > 0 && (
        <Button variant="outline" size="sm" onClick={resetAll}>
          <X /> Clear all filters
        </Button>
      )}
    </div>
  );

  return (
    <div className="mx-auto max-w-7xl px-4 pt-6 sm:px-6 lg:pt-10">
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">Shop</h1>
          <p className="mt-1 text-muted-foreground" aria-live="polite">
            {results.length} {results.length === 1 ? "product" : "products"}
          </p>
        </div>
        <div className="flex flex-wrap gap-2 sm:flex-nowrap">
          <div className="relative w-full sm:w-72">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <input
              ref={searchRef}
              type="search"
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Search lamps, chairs, colours…"
              aria-label="Search products"
              className="h-10 w-full rounded-full border bg-card pl-10 pr-4 text-sm outline-none transition focus:border-ring focus:ring-3 focus:ring-ring/20"
            />
          </div>
          <select
            value={sort}
            onChange={(e) => update({ sort: e.target.value === "featured" ? null : e.target.value })}
            aria-label="Sort products"
            className="h-10 flex-1 rounded-full border bg-card px-4 text-sm outline-none focus:border-ring sm:flex-none"
          >
            {Object.entries(sorts).map(([k, label]) => (
              <option key={k} value={k}>
                {label}
              </option>
            ))}
          </select>
          <Button
            variant="outline"
            className="lg:hidden"
            onClick={() => setPanelOpen((o) => !o)}
            aria-expanded={panelOpen}
            aria-controls="filters"
          >
            <SlidersHorizontal /> {activeCount > 0 ? activeCount : "Filters"}
          </Button>
        </div>
      </div>

      <div className="grid gap-10 lg:grid-cols-[240px_1fr]">
        <aside id="filters" className={cn("lg:block", panelOpen ? "block rounded-2xl border bg-card p-5" : "hidden")} aria-label="Filters">
          <div className="lg:sticky lg:top-24">{filters}</div>
        </aside>

        {results.length > 0 ? (
          <div className="grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-3">
            {results.map((p, i) => (
              <ProductCard key={p.id} product={p} index={i} />
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed py-20 text-center">
            <p className="text-lg font-medium">Nothing matches these filters</p>
            <p className="mt-1 text-muted-foreground">Try another word or remove a filter.</p>
            <Button className="mt-5" onClick={resetAll}>
              Show all products
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
