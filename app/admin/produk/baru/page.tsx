import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

import { ProductForm } from "@/components/admin/product-form";
import { demoCategories } from "@/lib/demo-data";
import { requireAdminAccess } from "@/lib/auth";
import { getAdminProducts } from "@/lib/data/admin";

export const metadata: Metadata = { title: "Tambah produk" };
export const dynamic = "force-dynamic";

export default async function NewProductPage() {
  await requireAdminAccess("products");
  const data = await getAdminProducts();
  const categories = data.categories.length > 0 ? data.categories : demoCategories;

  return (
    <div className="space-y-5">
      <Link href="/admin/produk" className="inline-flex items-center gap-2 text-[0.75rem] font-semibold text-ink-soft hover:text-moss">
        <ArrowLeft className="h-4 w-4" /> Kembali ke produk
      </Link>
      <div>
        <p className="eyebrow mb-2">Katalog · Produk baru</p>
        <h1 className="text-3xl">Tambah produk</h1>
        <p className="mt-1 text-sm text-ink-soft">
          Produk akan langsung tampil di katalog setelah disimpan.
        </p>
      </div>
      <ProductForm categories={categories} />
    </div>
  );
}
