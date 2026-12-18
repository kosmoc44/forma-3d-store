"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { CheckCircle2 } from "lucide-react";
import { formatPrice } from "@/lib/utils";
import { buttonVariants } from "@/components/ui/button";

type Order = { id: string; name: string; email: string; total: number; count: number; method: string };

const subscribe = () => () => {};
const read = () => sessionStorage.getItem("forma-last-order");

export default function SuccessPage() {
  const raw = useSyncExternalStore(subscribe, read, () => null);
  const order: Order | null = raw ? JSON.parse(raw) : null;

  return (
    <div className="mx-auto max-w-xl px-4 py-20 text-center animate-fade-up">
      <CheckCircle2 className="mx-auto size-14 text-accent" strokeWidth={1.5} />
      <h1 className="mt-6 text-3xl font-semibold tracking-tight">{order ? `Thank you, ${order.name}!` : "Thank you!"}</h1>
      {order ? (
        <>
          <p className="mt-3 text-muted-foreground">
            Order <span className="font-mono font-medium text-foreground">{order.id}</span> is placed. In a real store a confirmation would go to{" "}
            {order.email}.
          </p>
          <dl className="mx-auto mt-8 grid max-w-sm grid-cols-3 gap-3 rounded-2xl border bg-card p-4 text-sm">
            <div>
              <dt className="text-muted-foreground">Items</dt>
              <dd className="font-medium">{order.count}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Delivery</dt>
              <dd className="font-medium">{order.method}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Total</dt>
              <dd className="font-medium tabular-nums">{formatPrice(order.total)}</dd>
            </div>
          </dl>
        </>
      ) : (
        <p className="mt-3 text-muted-foreground">Your demo order is placed.</p>
      )}
      <p className="mt-6 text-xs text-muted-foreground">Demo store: no payment was taken and nothing will be shipped.</p>
      <Link href="/shop" className={buttonVariants({ className: "mt-8" })}>
        Keep shopping
      </Link>
    </div>
  );
}
