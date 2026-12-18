import { Star } from "lucide-react";

export function Stars({ rating, reviews }: { rating: number; reviews?: number }) {
  return (
    <span className="inline-flex items-center gap-1 text-sm text-muted-foreground">
      <Star className="size-3.5 fill-accent text-accent" aria-hidden />
      <span className="font-medium text-foreground">{rating.toFixed(1)}</span>
      {reviews !== undefined && <span>({reviews})</span>}
      <span className="sr-only">out of 5 stars</span>
    </span>
  );
}
