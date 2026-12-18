import Link from "next/link";

export function Logo() {
  return (
    <Link href="/" className="group inline-flex items-center gap-2 font-semibold tracking-tight" aria-label="Forma home">
      <svg viewBox="0 0 32 32" className="size-7 transition-transform duration-500 group-hover:rotate-90" aria-hidden>
        <rect x="3" y="3" width="12" height="12" rx="6" className="fill-accent" />
        <rect x="17" y="3" width="12" height="12" rx="2" className="fill-foreground" />
        <rect x="3" y="17" width="12" height="12" rx="2" className="fill-foreground" />
        <rect x="17" y="17" width="12" height="12" rx="6" className="fill-foreground/25" />
      </svg>
      <span className="text-lg">forma</span>
    </Link>
  );
}
