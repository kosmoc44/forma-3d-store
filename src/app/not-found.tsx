import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-xl px-4 py-24 text-center">
      <p className="font-mono text-sm text-accent">404</p>
      <h1 className="mt-2 text-3xl font-semibold tracking-tight">This page is not on the shelf</h1>
      <p className="mt-2 text-muted-foreground">It may have moved, or the link is wrong.</p>
      <Link href="/shop" className={buttonVariants({ className: "mt-6" })}>
        Go to the shop
      </Link>
    </div>
  );
}
