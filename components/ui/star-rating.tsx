import { Star } from "lucide-react";

import { cn } from "@/lib/utils";

export function StarRating({
  rating,
  count,
  size = "sm",
  className,
}: {
  rating: number;
  count?: number;
  size?: "sm" | "md" | "lg";
  className?: string;
}) {
  const starSize = size === "lg" ? "h-5 w-5" : size === "md" ? "h-4 w-4" : "h-3.5 w-3.5";

  return (
    <span className={cn("inline-flex items-center gap-1.5", className)}>
      <span className="flex items-center gap-0.5">
        {Array.from({ length: 5 }).map((_, index) => (
          <Star
            key={index}
            className={cn(
              starSize,
              index < Math.round(rating)
                ? "fill-gold text-gold"
                : "fill-transparent text-sand-dark",
            )}
          />
        ))}
      </span>
      <span className="text-xs font-semibold text-ink-soft">
        {rating.toFixed(1)}
        {typeof count === "number" ? (
          <span className="font-normal text-ink-soft/70"> ({count})</span>
        ) : null}
      </span>
    </span>
  );
}
