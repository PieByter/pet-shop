import Link from "next/link";
import { ShoppingBag } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { PetVisual } from "@/components/ui/pet-visual";
import { StarRating } from "@/components/ui/star-rating";
import { getProductEmoji, SPECIES_LABEL } from "@/lib/constants";
import type { ProductWithDetails } from "@/lib/types";
import { formatIDR } from "@/lib/utils";

export function ProductCard({ product }: { product: ProductWithDetails }) {
  const prices = product.variants.map((variant) => variant.price).filter((price) => price > 0);
  const minPrice = prices.length > 0 ? Math.min(...prices) : product.base_price;
  const totalStock = product.variants.reduce((total, variant) => total + variant.stock, 0);
  const emoji = getProductEmoji(product.slug, product.category?.emoji ?? "🐾");
  const lowestStock = product.variants.some((variant) => variant.stock > 0 && variant.stock <= 5);

  return (
    <Link
      href={`/produk/${product.slug}`}
      className="group flex h-full flex-col rounded-[1.75rem] border border-sand-dark/55 bg-cream-soft p-3 shadow-[0_12px_30px_-24px_rgba(24,35,27,0.4)] transition duration-300 hover:-translate-y-1 hover:border-moss/30 hover:shadow-[0_20px_40px_-24px_rgba(24,35,27,0.35)]"
    >
      <div className="relative">
        <PetVisual
          name={product.name}
          emoji={emoji}
          imageUrl={product.image_url}
          className="aspect-[5/4] w-full"
          sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
        />
        <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
          {product.is_featured ? <Badge tone="moss">Favorit</Badge> : null}
          {totalStock === 0 ? (
            <Badge tone="neutral">Stok habis</Badge>
          ) : lowestStock ? (
            <Badge tone="coral">Stok terbatas</Badge>
          ) : null}
        </div>
        <span className="absolute bottom-3 right-3 grid h-9 w-9 place-items-center rounded-full bg-white/85 text-moss opacity-0 backdrop-blur transition group-hover:opacity-100">
          <ShoppingBag className="h-4 w-4" />
        </span>
      </div>

      <div className="flex flex-1 flex-col px-1.5 pb-1 pt-4">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[0.68rem] font-semibold uppercase tracking-[0.14em] text-moss/80">
            {product.category?.name ?? "Perlengkapan"}
          </span>
          <span className="text-[0.65rem] text-ink-soft/60">
            {product.species.map((species) => SPECIES_LABEL[species] ?? species).join(" · ")}
          </span>
        </div>
        <h3 className="mt-1.5 line-clamp-2 text-[1.02rem] font-semibold leading-snug text-ink transition group-hover:text-moss">
          {product.name}
        </h3>
        <p className="mt-1 text-xs text-ink-soft/75">{product.brand ?? "Pawnesia"}</p>
        <div className="mt-2">
          <StarRating rating={product.rating} count={product.review_count} />
        </div>
        <div className="mt-auto flex items-end justify-between gap-2 pt-3">
          <div>
            {product.variants.length > 1 ? (
              <span className="text-[0.66rem] text-ink-soft/70">Mulai dari</span>
            ) : null}
            <p className="text-[1.05rem] font-bold tracking-tight text-ink">
              {formatIDR(minPrice)}
            </p>
          </div>
          <span className="rounded-full bg-sand/60 px-2.5 py-1 text-[0.65rem] font-medium text-ink-soft">
            {product.variants.length} varian
          </span>
        </div>
      </div>
    </Link>
  );
}
