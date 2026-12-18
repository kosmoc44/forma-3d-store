"use client";

import { cartTotals, type CartLine } from "@/store/cart";
import { formatPrice } from "@/lib/utils";
import { ProductSwatch } from "./product-icon";

export function OrderSummary({
  lines,
  shippingOverride,
  children,
}: {
  lines: CartLine[];
  shippingOverride?: number;
  children?: React.ReactNode;
}) {
  const t = cartTotals(lines);
  const shipping = shippingOverride ?? t.shipping;
  return (
    <div className="space-y-4 rounded-2xl border bg-card p-5 sm:p-6">
      <h2 className="text-lg font-semibold">Order summary</h2>
      <ul className="space-y-3">
        {t.items.map((i) => {
          const hex = i.product.colors.find((c) => c.name === i.color)?.hex ?? i.product.colors[0].hex;
          return (
            <li key={i.key} className="flex items-center gap-3 text-sm">
              <div className="relative">
                <ProductSwatch kind={i.product.model} color={hex} className="size-12" />
                <span className="absolute -right-1.5 -top-1.5 grid size-5 place-items-center rounded-full bg-primary text-[10px] font-semibold text-primary-foreground">
                  {i.qty}
                </span>
              </div>
              <span className="min-w-0 flex-1">
                <span className="block truncate font-medium">{i.product.name}</span>
                <span className="text-muted-foreground">{i.color}</span>
              </span>
              <span className="tabular-nums">{formatPrice(i.total)}</span>
            </li>
          );
        })}
      </ul>
      <dl className="space-y-2 border-t pt-4 text-sm">
        <div className="flex justify-between">
          <dt className="text-muted-foreground">Subtotal</dt>
          <dd className="tabular-nums">{formatPrice(t.subtotal)}</dd>
        </div>
        <div className="flex justify-between">
          <dt className="text-muted-foreground">Shipping</dt>
          <dd className="tabular-nums">{shipping === 0 ? "Free" : formatPrice(shipping)}</dd>
        </div>
        <div className="flex justify-between border-t pt-3 text-base font-semibold">
          <dt>Total</dt>
          <dd className="tabular-nums">{formatPrice(t.subtotal + shipping)}</dd>
        </div>
      </dl>
      {children}
    </div>
  );
}
