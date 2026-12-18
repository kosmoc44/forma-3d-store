"use client";

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { getProduct } from "@/lib/products";

export type CartLine = {
  key: string;
  slug: string;
  color: string;
  qty: number;
};

type CartState = {
  lines: CartLine[];
  isOpen: boolean;
  add: (slug: string, color: string, qty?: number) => void;
  setQty: (key: string, qty: number) => void;
  remove: (key: string) => void;
  clear: () => void;
  open: () => void;
  close: () => void;
};

export const lineKey = (slug: string, color: string) => `${slug}::${color}`;

export const useCart = create<CartState>()(
  persist(
    (set) => ({
      lines: [],
      isOpen: false,
      add: (slug, color, qty = 1) =>
        set((s) => {
          const key = lineKey(slug, color);
          const existing = s.lines.find((l) => l.key === key);
          const lines = existing
            ? s.lines.map((l) => (l.key === key ? { ...l, qty: Math.min(l.qty + qty, 10) } : l))
            : [...s.lines, { key, slug, color, qty: Math.min(qty, 10) }];
          return { lines, isOpen: true };
        }),
      setQty: (key, qty) =>
        set((s) => ({
          lines: s.lines.map((l) => (l.key === key ? { ...l, qty: Math.max(1, Math.min(qty, 10)) } : l)),
        })),
      remove: (key) => set((s) => ({ lines: s.lines.filter((l) => l.key !== key) })),
      clear: () => set({ lines: [] }),
      open: () => set({ isOpen: true }),
      close: () => set({ isOpen: false }),
    }),
    {
      name: "forma-cart-v2",
      storage: createJSONStorage(() => localStorage),
      partialize: (s) => ({ lines: s.lines }),
    },
  ),
);

export const FREE_SHIPPING_FROM = 150;

export function cartTotals(lines: CartLine[]) {
  const items = lines
    .map((l) => {
      const product = getProduct(l.slug);
      return product ? { ...l, product, total: product.price * l.qty } : null;
    })
    .filter((x): x is NonNullable<typeof x> => x !== null);
  const subtotal = items.reduce((sum, i) => sum + i.total, 0);
  const count = items.reduce((sum, i) => sum + i.qty, 0);
  const shipping = subtotal === 0 || subtotal >= FREE_SHIPPING_FROM ? 0 : 12;
  return { items, subtotal, count, shipping, total: subtotal + shipping };
}
