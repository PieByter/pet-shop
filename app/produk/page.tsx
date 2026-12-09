import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight, Filter, PackageSearch, SlidersHorizontal } from "lucide-react";

import { ProductCard } from "@/components/product-card";
import { SortSelect } from "@/components/catalog/sort-select";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { AGE_GROUPS, SPECIES } from "@/lib/constants";
import { getCatalog, getCategories } from "@/lib/data/public";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Belanja kebutuhan hewan",
  description:
    "Katalog makanan, camilan, pasir, mainan, aksesori, kesehatan, dan perawatan untuk kucing, anjing, dan hewan kecil.",
};

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

function readParam(params: Record<string, string | string[] | undefined>, key: string) {
  const value = params[key];
  return typeof value === "string" ? value : "";
}

function readNumber(params: Record<string, string | string[] | undefined>, key: string) {
  const value = readParam(params, key);
  if (!value) return undefined;
  const numeric = Number(value);
  return Number.isFinite(numeric) ? numeric : undefined;
}

export default async function CatalogPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const filters = {
    q: readParam(params, "q"),
    category: readParam(params, "category"),
    species: readParam(params, "species"),
    age: readParam(params, "age"),
    brand: readParam(params, "brand"),
    minPrice: readNumber(params, "min"),
    maxPrice: readNumber(params, "max"),
    rating: readNumber(params, "rating"),
    sort: readParam(params, "sort") || "newest",
  };

  const [{ products, brands }, { categories }] = await Promise.all([
    getCatalog(filters),
    getCategories(),
  ]);

  const activeCategory = categories.find((category) => category.slug === filters.category);
  const entries = Object.entries({
    q: filters.q,
    category: filters.category,
    species: filters.species,
    age: filters.age,
    brand: filters.brand,
    min: filters.minPrice ? String(filters.minPrice) : "",
    max: filters.maxPrice ? String(filters.maxPrice) : "",
    rating: filters.rating ? String(filters.rating) : "",
  }).filter(([, value]) => value) as [string, string][];

  const labelMap: Record<string, string> = {
    q: `“${filters.q}”`,
    category: activeCategory?.name ?? filters.category,
    species: SPECIES.find((item) => item.value === filters.species)?.label ?? filters.species,
    age: AGE_GROUPS.find((item) => item.value === filters.age)?.label ?? filters.age,
    brand: filters.brand,
    min: `Min ${filters.minPrice ? `Rp${filters.minPrice.toLocaleString("id-ID")}` : ""}`,
    max: `Maks ${filters.maxPrice ? `Rp${filters.maxPrice.toLocaleString("id-ID")}` : ""}`,
    rating: `Rating ${filters.rating}+`,
  };

  const removeHref = (key: string) => {
    const next = new URLSearchParams();
    for (const [entryKey, entryValue] of entries) {
      if (entryKey !== key) next.set(entryKey, entryValue);
    }
    if (filters.sort !== "newest") next.set("sort", filters.sort);
    const query = next.toString();
    return query ? `/produk?${query}` : "/produk";
  };

  const filterForm = (
    <form action="/produk" method="get" className="space-y-6">
      {filters.sort !== "newest" ? <input type="hidden" name="sort" value={filters.sort} /> : null}
      <div>
        <label htmlFor="q" className="field-label">
          Cari produk
        </label>
        <input
          id="q"
          name="q"
          type="search"
          defaultValue={filters.q}
          placeholder="Nama atau merek…"
          className="field"
        />
      </div>

      <div>
        <p className="field-label">Jenis hewan</p>
        <div className="grid grid-cols-2 gap-2">
          <label className="cursor-pointer">
            <input
              type="radio"
              name="species"
              value=""
              defaultChecked={!filters.species}
              className="peer sr-only"
            />
            <span className="flex h-9 items-center justify-center rounded-full border border-sand-dark bg-white text-[0.72rem] font-medium text-ink-soft transition peer-checked:border-moss peer-checked:bg-moss peer-checked:text-cream-soft">
              Semua
            </span>
          </label>
          {SPECIES.map((species) => (
            <label key={species.value} className="cursor-pointer">
              <input
                type="radio"
                name="species"
                value={species.value}
                defaultChecked={filters.species === species.value}
                className="peer sr-only"
              />
              <span className="flex h-9 items-center justify-center gap-1.5 rounded-full border border-sand-dark bg-white text-[0.72rem] font-medium text-ink-soft transition peer-checked:border-moss peer-checked:bg-moss peer-checked:text-cream-soft">
                <span>{species.emoji}</span>
                {species.label}
              </span>
            </label>
          ))}
        </div>
      </div>

      <div>
        <label htmlFor="age" className="field-label">
          Usia hewan
        </label>
        <select id="age" name="age" defaultValue={filters.age} className="field">
          <option value="">Semua usia</option>
          {AGE_GROUPS.map((age) => (
            <option key={age.value} value={age.value}>
              {age.label}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="brand" className="field-label">
          Merek
        </label>
        <select id="brand" name="brand" defaultValue={filters.brand} className="field">
          <option value="">Semua merek</option>
          {brands.map((brand) => (
            <option key={brand} value={brand}>
              {brand}
            </option>
          ))}
        </select>
      </div>

      <div>
        <p className="field-label">Rentang harga</p>
        <div className="flex items-center gap-2">
          <input
            type="number"
            name="min"
            min={0}
            step={10000}
            defaultValue={filters.minPrice}
            placeholder="Min"
            className="field h-10 px-3"
            aria-label="Harga minimum"
          />
          <span className="text-xs text-ink-soft/50">—</span>
          <input
            type="number"
            name="max"
            min={0}
            step={10000}
            defaultValue={filters.maxPrice}
            placeholder="Maks"
            className="field h-10 px-3"
            aria-label="Harga maksimum"
          />
        </div>
      </div>

      <div>
        <label htmlFor="rating" className="field-label">
          Rating minimum
        </label>
        <select id="rating" name="rating" defaultValue={filters.rating ? String(filters.rating) : ""} className="field">
          <option value="">Semua rating</option>
          <option value="4.5">4,5 ke atas</option>
          <option value="4">4,0 ke atas</option>
          <option value="3">3,0 ke atas</option>
        </select>
      </div>

      <div className="flex gap-2">
        <Button type="submit" size="sm" className="flex-1">
          Terapkan
        </Button>
        <Link
          href="/produk"
          className="inline-flex h-9 items-center justify-center rounded-full border border-sand-dark bg-white px-3 text-[0.75rem] font-semibold text-ink-soft transition hover:border-moss/30"
        >
          Reset
        </Link>
      </div>
    </form>
  );

  return (
    <>
      <section className="border-b border-sand-dark/40 bg-sand/30">
        <div className="container-page py-8 md:py-12">
          <nav className="flex items-center gap-1.5 text-[0.7rem] text-ink-soft/65" aria-label="Breadcrumb">
            <Link href="/" className="hover:text-moss">
              Beranda
            </Link>
            <ChevronRight className="h-3 w-3" />
            <span className="text-ink">Belanja</span>
            {activeCategory ? (
              <>
                <ChevronRight className="h-3 w-3" />
                <span className="text-ink">{activeCategory.name}</span>
              </>
            ) : null}
          </nav>
          <div className="mt-4 flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <div className="flex items-center gap-2">
                <p className="eyebrow">Katalog Pawnesia</p>
                <Badge tone="sage">Stok real-time</Badge>
              </div>
              <h1 className="mt-2 text-[2.35rem] leading-[1.05] md:text-[3rem]">
                {activeCategory ? activeCategory.name : "Semua kebutuhan hewan"}
              </h1>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-ink-soft">
                {activeCategory?.description ??
                  "Pilih yang paling cocok untuk sahabat berbulu. Semua produk original dan siap dikirim dari Jakarta Selatan."}
              </p>
            </div>
            <div className="flex items-center gap-3 text-xs text-ink-soft">
              <span className="rounded-full bg-cream-soft px-3 py-1.5 font-semibold">
                {products.length} produk
              </span>
              <SortSelect value={filters.sort} />
            </div>
          </div>
        </div>
      </section>

      <section className="container-page py-8 md:py-12">
        <div className="mb-5 flex flex-wrap items-center gap-2">
          {categories.map((category) => (
            <Link
              key={category.id}
              href={`/produk?category=${category.slug}`}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-[0.74rem] font-semibold transition",
                filters.category === category.slug
                  ? "border-moss bg-moss text-cream-soft"
                  : "border-sand-dark/60 bg-cream-soft text-ink-soft hover:border-moss/30 hover:text-moss",
              )}
            >
              <span>{category.emoji ?? "🐾"}</span>
              {category.name}
            </Link>
          ))}
        </div>

        {entries.length > 0 ? (
          <div className="mb-6 flex flex-wrap items-center gap-2">
            <span className="text-[0.7rem] font-semibold text-ink-soft/60">Filter aktif:</span>
            {entries.map(([key]) => (
              <Link
                key={key}
                href={removeHref(key)}
                className="inline-flex items-center gap-1 rounded-full bg-moss/8 px-2.5 py-1 text-[0.68rem] font-semibold text-moss transition hover:bg-moss/15"
              >
                {labelMap[key] ?? key} <span aria-hidden="true">×</span>
              </Link>
            ))}
            <Link href="/produk" className="text-[0.68rem] font-semibold text-ink-soft/60 underline">
              Bersihkan semua
            </Link>
          </div>
        ) : null}

        <div className="grid gap-8 lg:grid-cols-[16rem_1fr]">
          <aside>
            <details className="group rounded-[1.5rem] border border-sand-dark/50 bg-cream-soft p-5 lg:hidden" open={entries.length > 0}>
              <summary className="flex cursor-pointer list-none items-center justify-between font-semibold text-ink [&::-webkit-details-marker]:hidden">
                <span className="flex items-center gap-2">
                  <SlidersHorizontal className="h-4 w-4 text-moss" />
                  Filter produk
                </span>
                <span className="rounded-full bg-moss/8 px-2 py-0.5 text-[0.65rem] font-semibold text-moss">
                  {entries.length}
                </span>
              </summary>
              <div className="mt-5 border-t border-sand-dark/40 pt-5">{filterForm}</div>
            </details>
            <div className="sticky top-36 hidden rounded-[1.5rem] border border-sand-dark/50 bg-cream-soft p-5 lg:block">
              <div className="mb-5 flex items-center gap-2 text-sm font-semibold text-ink">
                <Filter className="h-4 w-4 text-moss" />
                Filter produk
                {entries.length > 0 ? (
                  <span className="ml-auto rounded-full bg-moss/10 px-2 py-0.5 text-[0.65rem] text-moss">
                    {entries.length}
                  </span>
                ) : null}
              </div>
              {filterForm}
            </div>
          </aside>

          <div>
            {products.length === 0 ? (
              <div className="flex flex-col items-center justify-center rounded-[2rem] border border-dashed border-sand-dark bg-cream-soft px-6 py-20 text-center">
                <span className="grid h-16 w-16 place-items-center rounded-full bg-sand/60 text-3xl">🐾</span>
                <h2 className="mt-5 text-2xl">Belum ada produk yang cocok</h2>
                <p className="mt-2 max-w-sm text-sm leading-relaxed text-ink-soft">
                  Coba longgarkan filter atau cari dengan kata kunci lain. Kami terus menambah
                  produk baru setiap minggu.
                </p>
                <Link href="/produk" className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-moss">
                  <PackageSearch className="h-4 w-4" /> Lihat semua produk
                </Link>
              </div>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {products.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
