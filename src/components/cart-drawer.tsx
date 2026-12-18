"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { ShoppingBag, Trash2, X } from "lucide-react";
import { cartTotals, FREE_SHIPPING_FROM, useCart } from "@/store/cart";
import { useMounted } from "@/lib/use-mounted";
import { formatPrice } from "@/lib/utils";
import { Button, buttonVariants } from "@/components/ui/button";
import { Quantity } from "@/components/ui/quantity";
import { ProductSwatch } from "./product-icon";
import { getLenis } from "./smooth-scroll";

export function CartDrawer() {
  const mounted = useMounted();
  const { lines, isOpen, close, setQty, remove } = useCart();
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    getLenis()?.stop();
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      getLenis()?.start();
      window.removeEventListener("keydown", onKey);
    };
  }, [isOpen, close]);

  if (!mounted || !isOpen) return null;
  const { items, subtotal, count } = cartTotals(lines);
  const left = Math.max(FREE_SHIPPING_FROM - subtotal, 0);
  const progress = Math.min(subtotal / FREE_SHIPPING_FROM, 1) * 100;

  return (
    <div className="fixed inset-0 z-50" data-lenis-prevent role="dialog" aria-modal="true" aria-label="Shopping cart">
      <button className="absolute inset-0 bg-black/40 backdrop-blur-[2px] animate-fade-up" onClick={close} aria-label="Close cart" tabIndex={-1} />
      <aside className="absolute right-0 top-0 flex h-full w-full max-w-md flex-col bg-background shadow-2xl animate-slide-in">
        <div className="flex items-center justify-between border-b px-5 py-4">
          <h2 className="text-lg font-semibold">Your cart {count > 0 && <span className="text-muted-foreground">({count})</span>}</h2>
          <Button ref={closeRef} variant="ghost" size="icon-sm" onClick={close} aria-label="Close cart">
            <X />
          </Button>
        </div>

        {items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-4 p-8 text-center">
            <div className="grid size-16 place-items-center rounded-full bg-muted">
              <ShoppingBag className="size-6 text-muted-foreground" />
            </div>
            <p className="text-muted-foreground">Your cart is empty.</p>
            <Link href="/shop" onClick={close} className={buttonVariants()}>
              Browse the shop
            </Link>
          </div>
        ) : (
          <>
            <div className="border-b px-5 py-3 text-sm">
              <p className="mb-2">
                {left > 0 ? (
                  <>
                    Add <b>{formatPrice(left)}</b> more for free shipping
                  </>
                ) : (
                  <>You have free shipping 🎉</>
                )}
              </p>
              <div className="h-1.5 overflow-hidden rounded-full bg-muted">
                <div className="h-full rounded-full bg-accent transition-all duration-500" style={{ width: `${progress}%` }} />
              </div>
            </div>
            <ul className="flex-1 divide-y overflow-y-auto px-5">
              {items.map((item) => {
                const colorHex = item.product.colors.find((c) => c.name === item.color)?.hex ?? item.product.colors[0].hex;
                return (
                  <li key={item.key} className="flex gap-4 py-4 animate-fade-up">
                    <ProductSwatch kind={item.product.model} color={colorHex} className="size-20" />
                    <div className="flex min-w-0 flex-1 flex-col">
                      <div className="flex justify-between gap-2">
                        <Link href={`/product/${item.product.slug}`} onClick={close} className="truncate font-medium hover:underline">
                          {item.product.name}
                        </Link>
                        <span className="font-medium tabular-nums">{formatPrice(item.total)}</span>
                      </div>
                      <span className="text-sm text-muted-foreground">{item.color}</span>
                      <div className="mt-auto flex items-center justify-between pt-2">
                        <Quantity size="sm" value={item.qty} onChange={(v) => setQty(item.key, v)} />
                        <Button variant="ghost" size="icon-sm" onClick={() => remove(item.key)} aria-label={`Remove ${item.product.name}`}>
                          <Trash2 className="text-muted-foreground" />
                        </Button>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
            <div className="space-y-3 border-t px-5 py-5">
              <div className="flex justify-between text-base font-semibold">
                <span>Subtotal</span>
                <span className="tabular-nums">{formatPrice(subtotal)}</span>
              </div>
              <p className="text-xs text-muted-foreground">Shipping is calculated at checkout.</p>
              <div className="grid grid-cols-2 gap-2">
                <Link href="/cart" onClick={close} className={buttonVariants({ variant: "outline", size: "lg" })}>
                  View cart
                </Link>
                <Link href="/checkout" onClick={close} className={buttonVariants({ variant: "accent", size: "lg" })}>
                  Checkout
                </Link>
              </div>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}
