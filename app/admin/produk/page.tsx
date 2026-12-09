import type { Metadata } from "next";
import Link from "next/link";
import { AlertTriangle, ArrowUpRight, Package, Plus, Search } from "lucide-react";

import { toggleProductActiveAction } from "@/app/actions/admin-products";
import { AdminFlash, readAdminQuery } from "@/components/admin/flash";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { PetVisual } from "@/components/ui/pet-visual";
import { requireAdminAccess } from "@/lib/auth";
import { getProductEmoji } from "@/lib/constants";
import { getAdminProducts } from "@/lib/data/admin";
import { formatIDR, formatNumber } from "@/lib/utils";

export const metadata: Metadata = { title: "Produk & stok" };
export const dynamic = "force-dynamic";

const flashLabels: Record<string, string> = {
  "produk-dibuat": "Produk berhasil dibuat.",
  "produk-diperbarui": "Produk berhasil diperbarui.",
  "produk-diaktifkan": "Produk diaktifkan.",
  "produk-disembunyikan": "Produk disembunyikan dari katalog.",
  "varian-disimpan": "Varian berhasil disimpan.",
  "varian-dihapus": "Varian dihapus.",
};

export default async function AdminProductsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requireAdminAccess("products");
  const query = await searchParams;
  const flash = readAdminQuery(query);
  const data = await getAdminProducts();

  const q = typeof query.q === "string" ? query.q.toLowerCase() : "";
  const lowOnly = query.stock === "low";
  const products = data.products.filter((product) => {
    const matchesQuery =
      !q ||
      product.name.toLowerCase().includes(q) ||
      (product.brand ?? "").toLowerCase().includes(q) ||
      (product.category?.name ?? "").toLowerCase().includes(q);
    const matchesStock =
      !lowOnly || product.variants.some((variant) => variant.stock <= 5);
    return matchesQuery && matchesStock;
  });

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="eyebrow mb-2">Katalog</p>
          <h1 className="text-3xl">Produk & stok</h1>
          <p className="mt-1 text-sm text-ink-soft">
            Kelola katalog, harga, varian, dan peringatan stok menipis.
          </p>
        </div>
        <ButtonLink href="/admin/produk/baru" size="sm">
          <Plus className="h-4 w-4" /> Tambah produk
        </ButtonLink>
      </div>

      <AdminFlash status={flash.status} error={flash.error} labels={flashLabels} />

      <div className="grid gap-3 sm:grid-cols-3">
        {[
          { label: "Total produk", value: formatNumber(data.products.length), icon: Package, tone: "bg-sage text-moss" },
          { label: "Total stok unit", value: formatNumber(data.totalStock), icon: Package, tone: "bg-sky text-[#285463]" },
          { label: "Produk stok menipis", value: formatNumber(data.lowStock), icon: AlertTriangle, tone: "bg-coral-light text-coral-dark" },
        ].map((stat) => (
          <div key={stat.label} className="flex items-center gap-3 rounded-2xl border border-sand-dark/45 bg-cream-soft p-4">
            <span className={`grid h-9 w-9 place-items-center rounded-full ${stat.tone}`}>
              <stat.icon className="h-4 w-4" />
            </span>
            <div>
              <p className="text-lg font-bold text-ink">{stat.value}</p>
              <p className="text-[0.65rem] text-ink-soft/60">{stat.label}</p>
            </div>
          </div>
        ))}
      </div>

      <form action="/admin/produk" method="get" className="flex flex-wrap items-center gap-2 rounded-2xl border border-sand-dark/45 bg-cream-soft p-3">
        <div className="relative min-w-48 flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-soft/40" />
          <input name="q" type="search" defaultValue={q} placeholder="Cari produk, merek, kategori…" className="field pl-9" />
        </div>
        <label className="flex items-center gap-2 px-2 text-[0.72rem] text-ink-soft">
          <input type="checkbox" name="stock" value="low" defaultChecked={lowOnly} className="h-4 w-4 accent-[#255c43]" />
          Hanya stok ≤ 5
        </label>
        <button type="submit" className="inline-flex h-10 items-center rounded-full bg-moss px-4 text-[0.75rem] font-semibold text-cream-soft">
          Filter
        </button>
        {q || lowOnly ? (
          <Link href="/admin/produk" className="text-[0.7rem] font-semibold text-ink-soft underline">Reset</Link>
        ) : null}
      </form>

      <div className="overflow-hidden rounded-[1.75rem] border border-sand-dark/50 bg-cream-soft">
        <div className="hidden grid-cols-[2.2fr_0.8fr_0.7fr_0.7fr_0.8fr_auto] gap-3 border-b border-sand-dark/40 px-5 py-3 text-[0.62rem] font-bold uppercase tracking-wide text-ink-soft/50 lg:grid">
          <span>Produk</span>
          <span>Kategori</span>
          <span>Varian</span>
          <span>Stok</span>
          <span>Harga</span>
          <span>Aksi</span>
        </div>
        <div className="divide-y divide-sand-dark/35">
          {products.map((product) => {
            const stock = product.variants.reduce((total, variant) => total + variant.stock, 0);
            const low = product.variants.some((variant) => variant.stock <= 5);
            const price = product.variants.length
              ? Math.min(...product.variants.map((variant) => variant.price))
              : product.base_price;
            return (
              <div key={product.id} className="grid gap-3 px-4 py-3 transition hover:bg-sand/15 lg:grid-cols-[2.2fr_0.8fr_0.7fr_0.7fr_0.8fr_auto] lg:items-center lg:px-5">
                <div className="flex items-center gap-3">
                  <PetVisual
                    name={product.name}
                    emoji={getProductEmoji(product.slug)}
                    imageUrl={product.image_url}
                    className="h-11 w-11 shrink-0 rounded-xl"
                    sizes="44px"
                  />
                  <div className="min-w-0">
                    <Link href={`/admin/produk/${product.id}`} className="truncate text-[0.8rem] font-semibold text-ink hover:text-moss">
                      {product.name}
                    </Link>
                    <p className="text-[0.62rem] text-ink-soft/55">{product.brand ?? "Tanpa merek"} · {product.species.join(", ")}</p>
                  </div>
                </div>
                <div className="hidden lg:block">
                  <Badge tone="outline">{product.category?.name ?? "—"}</Badge>
                </div>
                <p className="hidden text-[0.75rem] text-ink-soft lg:block">{product.variants.length}</p>
                <div className="flex items-center gap-2">
                  <span className={`text-[0.78rem] font-semibold ${low ? "text-coral-dark" : "text-ink"}`}>{stock}</span>
                  {low ? <Badge tone="coral">Low</Badge> : null}
                  {!product.is_active ? <Badge tone="neutral">Nonaktif</Badge> : null}
                </div>
                <p className="text-[0.75rem] font-semibold text-ink">{formatIDR(price)}</p>
                <div className="flex items-center gap-1.5">
                  <Link
                    href={`/admin/produk/${product.id}`}
                    className="inline-flex h-8 items-center gap-1 rounded-full border border-sand-dark bg-white px-3 text-[0.68rem] font-semibold text-ink-soft hover:border-moss/30 hover:text-moss"
                  >
                    Edit <ArrowUpRight className="h-3 w-3" />
                  </Link>
                  <form action={toggleProductActiveAction}>
                    <input type="hidden" name="id" value={product.id} />
                    <input type="hidden" name="is_active" value={product.is_active ? "0" : "1"} />
                    <input type="hidden" name="return_to" value="/admin/produk" />
                    <button
                      type="submit"
                      className="inline-flex h-8 items-center rounded-full border border-sand-dark bg-white px-3 text-[0.68rem] font-semibold text-ink-soft hover:border-moss/30"
                    >
                      {product.is_active ? "Sembunyikan" : "Aktifkan"}
                    </button>
                  </form>
                </div>
              </div>
            );
          })}
        </div>
        {products.length === 0 ? (
          <div className="px-6 py-12 text-center text-sm text-ink-soft">Tidak ada produk yang cocok.</div>
        ) : null}
      </div>
    </div>
  );
}
