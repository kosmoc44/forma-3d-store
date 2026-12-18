"use client";

import Link from "next/link";
import { ArrowRight, ShoppingBag, Trash2 } from "lucide-react";
import { cartTotals, useCart } from "@/store/cart";
import { useMounted } from "@/lib/use-mounted";
import { formatPrice } from "@/lib/utils";
import { Button, buttonVariants } from "@/components/ui/button";
import { Quantity } from "@/components/ui/quantity";
import { ProductSwatch } from "@/components/product-icon";
import { OrderSummary } from "@/components/order-summary";

export default function CartPage() {
  const mounted = useMounted();
  const { lines, setQty, remove, clear } = useCart();
  if (!mounted) return <div className="mx-auto h-[50vh] max-w-7xl" />;
  const { items } = cartTotals(lines);

  return (
    <div className="mx-auto max-w-7xl px-4 pt-6 sm:px-6 lg:pt-10">
      <h1 className="mb-8 text-3xl font-semibold tracking-tight sm:text-4xl">Cart</h1>
      {items.length === 0 ? (
        <div className="flex flex-col items-center rounded-2xl border border-dashed py-20 text-center">
          <ShoppingBag className="size-8 text-muted-foreground" />
          <p className="mt-4 text-lg font-medium">Your cart is empty</p>
          <Link href="/shop" className={buttonVariants({ className: "mt-5" })}>
            Browse the shop
          </Link>
        </div>
      ) : (
        <div className="grid gap-8 lg:grid-cols-[1fr_380px]">
          <div>
            <ul className="divide-y rounded-2xl border bg-card px-5">
              {items.map((item) => {
                const hex = item.product.colors.find((c) => c.name === item.color)?.hex ?? item.product.colors[0].hex;
                return (
                  <li key={item.key} className="flex gap-4 py-5">
                    <Link href={`/product/${item.product.slug}?color=${encodeURIComponent(item.color)}`}>
                      <ProductSwatch kind={item.product.model} color={hex} className="size-24" />
                    </Link>
                    <div className="flex min-w-0 flex-1 flex-col gap-1">
                      <div className="flex justify-between gap-3">
                        <Link href={`/product/${item.product.slug}`} className="font-medium hover:underline">
                          {item.product.name}
                        </Link>
                        <span className="font-medium tabular-nums">{formatPrice(item.total)}</span>
                      </div>
                      <span className="text-sm text-muted-foreground">
                        {item.color} · {formatPrice(item.product.price)} each
                      </span>
                      <div className="mt-auto flex items-center justify-between pt-2">
                        <Quantity size="sm" value={item.qty} onChange={(v) => setQty(item.key, v)} />
                        <Button variant="ghost" size="sm" onClick={() => remove(item.key)}>
                          <Trash2 /> Remove
                        </Button>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
            <Button variant="link" className="mt-3 text-muted-foreground" onClick={clear}>
              Empty the cart
            </Button>
          </div>
          <div className="lg:sticky lg:top-24 lg:self-start">
            <OrderSummary lines={lines}>
              <Link href="/checkout" className={buttonVariants({ variant: "accent", size: "lg", className: "w-full" })}>
                Go to checkout <ArrowRight />
              </Link>
            </OrderSummary>
          </div>
        </div>
      )}
    </div>
  );
}
