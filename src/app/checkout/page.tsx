"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Info, Lock } from "lucide-react";
import { cartTotals, useCart } from "@/store/cart";
import { useMounted } from "@/lib/use-mounted";
import { formatPrice, cn } from "@/lib/utils";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { OrderSummary } from "@/components/order-summary";

const delivery = {
  standard: { label: "Standard", note: "2–4 working days", price: null as number | null },
  express: { label: "Express", note: "Next working day", price: 25 },
};
type DeliveryKey = keyof typeof delivery;

type Fields = { email: string; name: string; address: string; city: string; zip: string; country: string };
const empty: Fields = { email: "", name: "", address: "", city: "", zip: "", country: "United States" };

function validate(f: Fields) {
  const e: Partial<Record<keyof Fields, string>> = {};
  if (!/^\S+@\S+\.\S+$/.test(f.email)) e.email = "Enter a valid email address";
  if (f.name.trim().length < 2) e.name = "Enter your full name";
  if (f.address.trim().length < 4) e.address = "Enter a street address";
  if (!f.city.trim()) e.city = "Enter a city";
  if (!/^[A-Za-z0-9 -]{3,10}$/.test(f.zip.trim())) e.zip = "Enter a postal code";
  return e;
}

export default function CheckoutPage() {
  const mounted = useMounted();
  const router = useRouter();
  const { lines, clear } = useCart();
  const [fields, setFields] = useState<Fields>(empty);
  const [touched, setTouched] = useState(false);
  const [method, setMethod] = useState<DeliveryKey>("standard");
  const [submitting, setSubmitting] = useState(false);

  if (!mounted) return <div className="mx-auto h-[50vh] max-w-7xl" />;
  const totals = cartTotals(lines);
  const shipping = delivery[method].price ?? totals.shipping;
  const errors = touched ? validate(fields) : {};

  if (totals.items.length === 0 && !submitting) {
    return (
      <div className="mx-auto max-w-xl px-4 py-24 text-center">
        <h1 className="text-2xl font-semibold">Your cart is empty</h1>
        <p className="mt-2 text-muted-foreground">Add something before you check out.</p>
        <Link href="/shop" className={buttonVariants({ className: "mt-6" })}>
          Browse the shop
        </Link>
      </div>
    );
  }

  const set = (k: keyof Fields) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setFields((f) => ({ ...f, [k]: e.target.value }));

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setTouched(true);
    const errs = validate(fields);
    if (Object.keys(errs).length) {
      const first = Object.keys(errs)[0];
      document.getElementById(first)?.focus();
      return;
    }
    setSubmitting(true);
    const order = {
      id: `FM-${Math.random().toString(36).slice(2, 8).toUpperCase()}`,
      name: fields.name.split(" ")[0],
      email: fields.email,
      total: totals.subtotal + shipping,
      count: totals.count,
      method: delivery[method].label,
    };
    sessionStorage.setItem("forma-last-order", JSON.stringify(order));
    // Simulate a short network request so the button state is visible.
    setTimeout(() => {
      clear();
      router.push(`/checkout/success`);
    }, 900);
  };

  const field = (id: keyof Fields, label: string, props: React.ComponentProps<"input"> = {}) => (
    <div className="space-y-1.5">
      <Label htmlFor={id}>{label}</Label>
      <Input
        id={id}
        value={fields[id]}
        onChange={set(id)}
        aria-invalid={!!errors[id]}
        aria-describedby={errors[id] ? `${id}-error` : undefined}
        {...props}
      />
      {errors[id] && (
        <p id={`${id}-error`} className="text-xs text-red-600 dark:text-red-400">
          {errors[id]}
        </p>
      )}
    </div>
  );

  return (
    <div className="mx-auto max-w-7xl px-4 pt-6 sm:px-6 lg:pt-10">
      <h1 className="mb-2 text-3xl font-semibold tracking-tight sm:text-4xl">Checkout</h1>
      <p className="mb-8 flex items-center gap-2 text-sm text-muted-foreground">
        <Info className="size-4" /> This is a demo store. No payment is taken and nothing is shipped.
      </p>
      <form onSubmit={onSubmit} noValidate className="grid gap-8 lg:grid-cols-[1fr_400px]">
        <div className="space-y-8">
          <section className="space-y-4 rounded-2xl border bg-card p-5 sm:p-6">
            <h2 className="text-lg font-semibold">Contact</h2>
            {field("email", "Email", { type: "email", autoComplete: "email", placeholder: "you@example.com" })}
          </section>

          <section className="space-y-4 rounded-2xl border bg-card p-5 sm:p-6">
            <h2 className="text-lg font-semibold">Shipping address</h2>
            {field("name", "Full name", { autoComplete: "name" })}
            {field("address", "Street address", { autoComplete: "street-address" })}
            <div className="grid gap-4 sm:grid-cols-3">
              {field("city", "City", { autoComplete: "address-level2" })}
              {field("zip", "Postal code", { autoComplete: "postal-code" })}
              <div className="space-y-1.5">
                <Label htmlFor="country">Country</Label>
                <select
                  id="country"
                  value={fields.country}
                  onChange={set("country")}
                  className="h-11 w-full rounded-xl border bg-card px-3 text-sm outline-none focus:border-ring"
                >
                  {["United States", "Canada", "United Kingdom", "Germany", "Netherlands", "Australia"].map((c) => (
                    <option key={c}>{c}</option>
                  ))}
                </select>
              </div>
            </div>
          </section>

          <section className="space-y-4 rounded-2xl border bg-card p-5 sm:p-6">
            <h2 className="text-lg font-semibold">Delivery</h2>
            <div className="grid gap-3 sm:grid-cols-2" role="radiogroup" aria-label="Delivery method">
              {(Object.keys(delivery) as DeliveryKey[]).map((k) => {
                const d = delivery[k];
                const price = d.price ?? totals.shipping;
                return (
                  <label
                    key={k}
                    className={cn(
                      "flex cursor-pointer items-center justify-between rounded-xl border p-4 transition",
                      method === k ? "border-foreground ring-1 ring-foreground" : "hover:border-foreground/30",
                    )}
                  >
                    <input type="radio" name="delivery" value={k} checked={method === k} onChange={() => setMethod(k)} className="sr-only" />
                    <span>
                      <span className="block font-medium">{d.label}</span>
                      <span className="text-sm text-muted-foreground">{d.note}</span>
                    </span>
                    <span className="font-medium tabular-nums">{price === 0 ? "Free" : formatPrice(price)}</span>
                  </label>
                );
              })}
            </div>
          </section>

          <section className="rounded-2xl border border-dashed bg-muted/50 p-5 text-sm text-muted-foreground sm:p-6">
            <h2 className="mb-1 text-lg font-semibold text-foreground">Payment</h2>
            Payment is switched off in this demo. Placing the order only shows the confirmation page.
          </section>
        </div>

        <div className="lg:sticky lg:top-24 lg:self-start">
          <OrderSummary lines={lines} shippingOverride={shipping}>
            <Button type="submit" variant="accent" size="lg" className="w-full" disabled={submitting}>
              {submitting ? (
                <>
                  <span className="size-4 animate-spin rounded-full border-2 border-current border-t-transparent" /> Placing order…
                </>
              ) : (
                <>
                  <Lock /> Place demo order · {formatPrice(totals.subtotal + shipping)}
                </>
              )}
            </Button>
          </OrderSummary>
        </div>
      </form>
    </div>
  );
}
