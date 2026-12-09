"use client";

import { useRouter, useSearchParams } from "next/navigation";

export function SortSelect({ value }: { value: string }) {
  const router = useRouter();
  const searchParams = useSearchParams();

  return (
    <label className="inline-flex items-center gap-2 text-xs text-ink-soft">
      <span className="hidden sm:inline">Urutkan</span>
      <select
        value={value}
        onChange={(event) => {
          const params = new URLSearchParams(searchParams.toString());
          if (event.target.value === "newest") params.delete("sort");
          else params.set("sort", event.target.value);
          const query = params.toString();
          router.push(query ? `/produk?${query}` : "/produk");
        }}
        className="h-9 rounded-full border border-sand-dark/70 bg-cream-soft px-3 pr-8 text-xs font-semibold text-ink outline-none focus:border-moss"
        aria-label="Urutkan produk"
      >
        <option value="newest">Terbaru</option>
        <option value="popular">Terpopuler</option>
        <option value="rating">Rating tertinggi</option>
        <option value="price-asc">Harga terendah</option>
        <option value="price-desc">Harga tertinggi</option>
      </select>
    </label>
  );
}
