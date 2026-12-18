import Link from "next/link";
import { ArrowRight, RotateCcw, Truck, ShieldCheck } from "lucide-react";
import { products, categories } from "@/lib/products";
import { ProductCard } from "@/components/product-card";
import { FurnitureHero } from "@/components/furniture-hero";
import { StorySection } from "@/components/story-section";
import { Reveal } from "@/components/reveal";

const MARQUEE = products.map((p) => p.name);

export default function Home() {
  const featured = products.filter((p) => p.featured).slice(0, 4);

  return (
    <>
      <FurnitureHero />

      <div className="relative mb-6 overflow-hidden border-b py-4" aria-hidden>
        <div className="flex w-max animate-marquee gap-10 whitespace-nowrap text-2xl font-medium tracking-tight text-muted-foreground/70 sm:text-3xl">
          {[...MARQUEE, ...MARQUEE].map((name, i) => (
            <span key={i} className="flex items-center gap-10">
              {name}
              <span className="size-2 rounded-full bg-accent" />
            </span>
          ))}
        </div>
      </div>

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
        <Reveal className="mb-6 flex items-end justify-between gap-4">
          <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">Shop by category</h2>
        </Reveal>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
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
                  <span className="text-sm text-muted-foreground">{count} {count === 1 ? "item" : "items"}</span>
                </span>
                <ArrowRight className="size-4 -translate-x-1 opacity-0 transition group-hover:translate-x-0 group-hover:opacity-100" />
              </Link>
            );
          })}
        </div>
      </section>

      <StorySection />

      <section className="mx-auto mt-24 max-w-7xl px-4 sm:px-6">
        <Reveal className="mb-6 flex items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">Customer favourites</h2>
            <p className="mt-1 text-muted-foreground">Hover a card to spin it. Pick a colour to change the fabric.</p>
          </div>
          <Link href="/shop" className="hidden items-center gap-1 text-sm font-medium hover:underline sm:inline-flex">
            See all <ArrowRight className="size-4" />
          </Link>
        </Reveal>
        <div className="grid grid-cols-2 gap-x-4 gap-y-8 lg:grid-cols-4">
          {featured.map((p, i) => (
            <Reveal key={p.id} delay={i * 50}>
              <ProductCard product={p} index={i} />
            </Reveal>
          ))}
        </div>
      </section>
    </>
  );
}
