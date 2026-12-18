import { Armchair, Coffee, Flower2, Headphones, Lamp, LampCeiling, Speaker, Clock, Table2, Library, Soup, Sprout } from "lucide-react";
import type { ModelKind } from "@/lib/products";
import { cn } from "@/lib/utils";

const icons: Record<ModelKind, typeof Lamp> = {
  lamp: Lamp,
  pendant: LampCeiling,
  vase: Flower2,
  planter: Sprout,
  clock: Clock,
  speaker: Speaker,
  headphones: Headphones,
  chair: Armchair,
  sideTable: Table2,
  shelf: Library,
  mug: Coffee,
  bowl: Soup,
};

/** Small flat preview used in the cart and checkout, where a live 3D view would be overkill. */
export function ProductSwatch({ kind, color, className }: { kind: ModelKind; color: string; className?: string }) {
  const Icon = icons[kind];
  return (
    <div
      className={cn("grid shrink-0 place-items-center rounded-xl", className)}
      style={{ background: `linear-gradient(145deg, ${color}, color-mix(in oklab, ${color} 70%, black))` }}
      aria-hidden
    >
      <Icon className="size-1/2 text-white/90 drop-shadow" strokeWidth={1.5} />
    </div>
  );
}
