import Link from "next/link";
import { ArrowRight, Box, RotateCcw, Truck, ShieldCheck } from "lucide-react";
import { products, categories } from "@/lib/products";
import { ProductCard } from "@/components/product-card";
import { HeroView } from "@/components/three/hero-view";
import { buttonVariants } from "@/components/ui/button";

export default function Home() {
  const featured = products.filter((p) => p.featured).slice(0, 4);

  return (
    <>
      <section className="mx-auto grid max-w-7xl items-center gap-8 px-4 pb-8 pt-6 sm:px-6 lg:grid-cols-[1fr_1.15fr] lg:pt-12">
        <div className="space-y-6 animate-fade-up">
          <p className="inline-flex items-center gap-2 rounded-full border bg-card px-3 py-1 text-xs text-muted-foreground">
            <Box className="size-3.5 text-accent" /> Every product in live 3D
          </p>
          <h1 className="text-4xl font-semibold leading-[1.05] tracking-tight text-balance sm:text-6xl">
            Objects you can turn in your hands <span className="text-accent">before you buy.</span>
          </h1>
          <p className="max-w-md text-lg text-muted-foreground text-pretty">
            Lamps, chairs and small things for calm homes. Spin them, zoom in and try every colour right on the page.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link href="/shop" className={buttonVariants({ variant: "accent", size: "lg" })}>
              Shop the collection <ArrowRight />
            </Link>
            <Link href="/product/halo-table-lamp" className={buttonVariants({ variant: "outline", size: "lg" })}>
              Try the 3D view
            </Link>
          </div>
        </div>
        <div
          className="relative aspect-[5/4] w-full overflow-hidden rounded-[2rem] animate-fade-in"
          style={{ background: "radial-gradient(90% 80% at 50% 30%, color-mix(in oklab, var(--accent) 14%, var(--card)), var(--muted))" }}
        >
          <HeroView />
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 sm:px-6" aria-label="Store promises">
        <ul className="grid gap-3 rounded-2xl border bg-card p-4 text-sm sm:grid-cols-3">
          {[
            { icon: Truck, title: "Free shipping over $150", text: "Delivered in 2–4 working days" },
            { icon: RotateCcw, title: "30-day returns", text: "Changed your mind? Send it back" },
            { icon: ShieldCheck, title: "2-year warranty", text: "On every item in the store" },
          ].map(({ icon: Icon, title, text }) => (
            <li key={title} className="flex items-center gap-3 p-2">
              <span className="grid size-10 place-items-center rounded-full bg-muted">
                <Icon className="size-4" />
              </span>
              <span>
                <span className="block font-medium">{title}</span>
                <span className="text-muted-foreground">{text}</span>
              </span>
            </li>
          ))}
        </ul>
      </section>

      <section className="mx-auto mt-16 max-w-7xl px-4 sm:px-6">
        <div className="mb-6 flex items-end justify-between gap-4">
          <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">Shop by category</h2>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {categories.map((c) => {
            const count = products.filter((p) => p.category === c.id).length;
            return (
              <Link
                key={c.id}
                href={`/shop?category=${c.id}`}
                className="group flex items-center justify-between rounded-2xl border bg-card px-5 py-6 transition hover:-translate-y-0.5 hover:border-foreground/20 hover:shadow-lg"
              >
                <span>
                  <span className="block font-medium">{c.label}</span>
                  <span className="text-sm text-muted-foreground">{count} items</span>
                </span>
                <ArrowRight className="size-4 -translate-x-1 opacity-0 transition group-hover:translate-x-0 group-hover:opacity-100" />
              </Link>
            );
          })}
        </div>
      </section>

      <section className="mx-auto mt-16 max-w-7xl px-4 sm:px-6">
        <div className="mb-6 flex items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">Customer favourites</h2>
            <p className="mt-1 text-muted-foreground">Hover a card to spin it. Pick a colour to repaint it.</p>
          </div>
          <Link href="/shop" className="hidden items-center gap-1 text-sm font-medium hover:underline sm:inline-flex">
            See all <ArrowRight className="size-4" />
          </Link>
        </div>
        <div className="grid grid-cols-2 gap-x-4 gap-y-8 lg:grid-cols-4">
          {featured.map((p, i) => (
            <ProductCard key={p.id} product={p} index={i} />
          ))}
        </div>
      </section>
    </>
  );
}
