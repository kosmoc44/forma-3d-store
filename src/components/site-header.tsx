"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Search, ShoppingBag } from "lucide-react";
import { Logo } from "./logo";
import { ThemeToggle } from "./theme-toggle";
import { Button } from "@/components/ui/button";
import { cartTotals, useCart } from "@/store/cart";
import { useMounted } from "@/lib/use-mounted";
import { cn } from "@/lib/utils";

const nav = [
  { href: "/shop", label: "Shop all" },
  { href: "/shop?category=seating", label: "Seating" },
  { href: "/shop?category=lighting", label: "Lighting" },
  { href: "/shop?category=tableware", label: "Tableware" },
];

export function SiteHeader() {
  const pathname = usePathname();
  const lines = useCart((s) => s.lines);
  const open = useCart((s) => s.open);
  const mounted = useMounted();
  const count = mounted ? cartTotals(lines).count : 0;
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={cn(
        "sticky top-0 z-40 border-b transition-colors duration-300",
        scrolled ? "border-border bg-background/85 backdrop-blur-xl" : "border-transparent bg-background",
      )}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-6 px-4 sm:px-6">
        <Logo />
        <nav className="hidden items-center gap-1 md:flex" aria-label="Main">
          {nav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "rounded-full px-3 py-1.5 text-sm text-muted-foreground transition hover:bg-muted hover:text-foreground",
                pathname === item.href && "text-foreground",
              )}
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-1">
          <Link href="/shop?focus=search" aria-label="Search products" className="grid size-10 place-items-center rounded-full hover:bg-muted">
            <Search className="size-4" />
          </Link>
          <ThemeToggle />
          <Button variant="ghost" size="icon" className="relative" onClick={open} aria-label={`Open cart, ${count} items`}>
            <ShoppingBag />
            {count > 0 && (
              <span className="absolute -right-0.5 -top-0.5 grid min-w-5 place-items-center rounded-full bg-accent px-1 text-[10px] font-bold leading-5 text-accent-foreground animate-fade-up">
                {count}
              </span>
            )}
          </Button>
        </div>
      </div>
      <nav className="flex gap-1 overflow-x-auto px-3 pb-2 md:hidden" aria-label="Categories">
        {nav.map((item) => (
          <Link key={item.href} href={item.href} className="shrink-0 rounded-full border px-3 py-1 text-xs text-muted-foreground">
            {item.label}
          </Link>
        ))}
      </nav>
    </header>
  );
}
