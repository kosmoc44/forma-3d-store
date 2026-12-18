import { Armchair, Coffee, Lamp, LampWallUp, Sofa, Sprout, CakeSlice, Circle } from "lucide-react";
import type { ModelKind } from "@/lib/products";
import { cn } from "@/lib/utils";

const icons: Record<ModelKind, typeof Lamp> = {
  "velvet-sofa": Sofa,
  "lounge-chair": Armchair,
  "damask-chair": Armchair,
  "silk-pouf": Circle,
  "prism-lamp": Lamp,
  "barn-lamp": LampWallUp,
  "potted-plant": Sprout,
  teacup: Coffee,
  "olive-dish": CakeSlice,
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
