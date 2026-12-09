import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Plus, Trash2 } from "lucide-react";

import {
  deleteVariantAction,
  saveVariantAction,
} from "@/app/actions/admin-products";
import { AdminFlash, readAdminQuery } from "@/components/admin/flash";
import { ProductForm } from "@/components/admin/product-form";
import { ConfirmSubmit } from "@/components/ui/confirm-submit";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { demoCategories } from "@/lib/demo-data";
import { requireAdminAccess } from "@/lib/auth";
import { getAdminProducts } from "@/lib/data/admin";
import { formatIDR } from "@/lib/utils";

export const metadata: Metadata = { title: "Edit produk" };
export const dynamic = "force-dynamic";

export default async function EditProductPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requireAdminAccess("products");
  const { id } = await params;
  const query = await searchParams;
  const flash = readAdminQuery(query);
  const data = await getAdminProducts();
  const product = data.products.find((item) => item.id === id);
  if (!product) notFound();
  const categories = data.categories.length > 0 ? data.categories : demoCategories;

  return (
    <div className="space-y-5">
      <Link href="/admin/produk" className="inline-flex items-center gap-2 text-[0.75rem] font-semibold text-ink-soft hover:text-moss">
        <ArrowLeft className="h-4 w-4" /> Kembali ke produk
      </Link>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="eyebrow mb-2">Katalog · Edit produk</p>
          <h1 className="text-3xl">{product.name}</h1>
          <p className="mt-1 text-sm text-ink-soft">ID {product.id}</p>
        </div>
        <Badge tone={product.is_active ? "sage" : "neutral"}>
          {product.is_active ? "Aktif" : "Nonaktif"}
        </Badge>
      </div>

      <AdminFlash status={flash.status} error={flash.error} labels={{ "produk-diperbarui": "Produk diperbarui.", "varian-disimpan": "Varian disimpan.", "varian-dihapus": "Varian dihapus." }} />

      <ProductForm categories={categories} product={product} />

      <section className="rounded-[1.75rem] border border-sand-dark/50 bg-cream-soft p-5 md:p-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl">Varian & stok</h2>
            <p className="text-[0.7rem] text-ink-soft/60">
              Perubahan stok langsung memengaruhi ketersediaan checkout.
            </p>
          </div>
          <Badge tone="outline">{product.variants.length} varian</Badge>
        </div>

        <div className="mt-4 space-y-3">
          {product.variants.map((variant) => (
            <form
              key={variant.id}
              action={saveVariantAction}
              className="grid gap-2 rounded-2xl border border-sand-dark/40 bg-white/50 p-3 sm:grid-cols-[1.2fr_1fr_0.8fr_0.6fr_auto] sm:items-end"
            >
              <input type="hidden" name="product_id" value={product.id} />
              <input type="hidden" name="id" value={variant.id} />
              <div>
                <label className="field-label">Nama varian</label>
                <input name="name" defaultValue={variant.name} className="field h-10" required />
              </div>
              <div>
                <label className="field-label">SKU</label>
                <input name="sku" defaultValue={variant.sku} className="field h-10" required />
              </div>
              <div>
                <label className="field-label">Harga</label>
                <input name="price" type="number" min={0} defaultValue={variant.price} className="field h-10" required />
              </div>
              <div>
                <label className="field-label">Stok</label>
                <input name="stock" type="number" min={0} defaultValue={variant.stock} className="field h-10" required />
              </div>
              <div className="flex items-center gap-2">
                <input type="hidden" name="weight_grams" value={variant.weight_grams} />
                <span className="hidden text-[0.6rem] text-ink-soft/50 sm:block">{variant.weight_grams}g</span>
                <Button type="submit" size="sm" variant="secondary">Simpan</Button>
              </div>
              <div className="sm:col-span-5">
                <span className="text-[0.62rem] text-ink-soft/50">{formatIDR(variant.price)} · stok {variant.stock}</span>
              </div>
            </form>
          ))}
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-sand-dark/40 pt-4">
          <p className="text-[0.68rem] text-ink-soft/55">Tambah varian baru tanpa menghapus yang lama.</p>
          <details className="group">
            <summary className="inline-flex h-9 cursor-pointer list-none items-center gap-1.5 rounded-full border border-sand-dark bg-white px-4 text-[0.72rem] font-semibold text-ink-soft [&::-webkit-details-marker]:hidden">
              <Plus className="h-3.5 w-3.5" /> Tambah varian
            </summary>
            <form action={saveVariantAction} className="mt-3 grid gap-2 rounded-2xl bg-sand/25 p-3 sm:grid-cols-5">
              <input type="hidden" name="product_id" value={product.id} />
              <input name="name" placeholder="Nama" className="field h-10" required />
              <input name="sku" placeholder="SKU" className="field h-10" required />
              <input name="price" type="number" min={0} placeholder="Harga" className="field h-10" required />
              <input name="stock" type="number" min={0} placeholder="Stok" className="field h-10" required />
              <input name="weight_grams" type="number" min={0} placeholder="Gram" defaultValue={product.weight_grams} className="field h-10" required />
              <Button type="submit" size="sm" className="sm:col-span-5">Simpan varian baru</Button>
            </form>
          </details>
        </div>

        {product.variants.length > 1 ? (
          <div className="mt-3 flex flex-wrap gap-2">
            {product.variants.map((variant) => (
              <form key={variant.id} action={deleteVariantAction}>
                <input type="hidden" name="product_id" value={product.id} />
                <input type="hidden" name="id" value={variant.id} />
                <ConfirmSubmit
                  message={`Hapus varian ${variant.name}?`}
                  className="inline-flex h-8 items-center gap-1 rounded-full px-2.5 text-[0.65rem] font-semibold text-ink-soft/60 transition hover:bg-coral-light hover:text-coral-dark"
                >
                  <Trash2 className="h-3 w-3" /> {variant.name}
                </ConfirmSubmit>
              </form>
            ))}
          </div>
        ) : null}
      </section>
    </div>
  );
}
