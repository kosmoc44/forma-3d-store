import { Suspense } from "react";
import type { Metadata } from "next";
import { ShopView } from "./shop-view";

export const metadata: Metadata = { title: "Shop" };

export default function ShopPage() {
  return (
    <Suspense fallback={<div className="mx-auto h-[60vh] max-w-7xl px-4" />}>
      <ShopView />
    </Suspense>
  );
}
