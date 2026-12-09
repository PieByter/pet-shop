import { saveProductAction } from "@/app/actions/admin-products";
import { Button } from "@/components/ui/button";
import { PetVisual } from "@/components/ui/pet-visual";
import { AGE_GROUPS, CATEGORY_EMOJI, SPECIES } from "@/lib/constants";
import type { Category, ProductWithDetails } from "@/lib/types";

export function ProductForm({
  categories,
  product,
}: {
  categories: Category[];
  product?: ProductWithDetails;
}) {
  return (
    <form action={saveProductAction} className="grid gap-4 lg:grid-cols-[1fr_20rem]">
      {product ? <input type="hidden" name="id" value={product.id} /> : null}
      <div className="space-y-4">
        <section className="rounded-[1.75rem] border border-sand-dark/50 bg-cream-soft p-5 md:p-6">
          <h2 className="text-xl">Informasi produk</h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="field-label">Nama produk</label>
              <input name="name" defaultValue={product?.name} required className="field" placeholder="Contoh: Whiskas Adult Tuna" />
            </div>
            <div>
              <label className="field-label">Slug URL (opsional)</label>
              <input name="slug" defaultValue={product?.slug} className="field" placeholder="otomatis-dari-nama" />
            </div>
            <div>
              <label className="field-label">Kategori</label>
              <select name="category_id" defaultValue={product?.category_id} required className="field">
                <option value="">Pilih kategori</option>
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.emoji ?? "🐾"} {category.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="field-label">Merek</label>
              <input name="brand" defaultValue={product?.brand ?? ""} className="field" placeholder="Contoh: Whiskas" />
            </div>
            <div>
              <label className="field-label">Kelompok usia</label>
              <select name="age_group" defaultValue={product?.age_group ?? ""} className="field">
                <option value="">Semua usia</option>
                {AGE_GROUPS.map((age) => (
                  <option key={age.value} value={age.value}>{age.label}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="field-label">Harga dasar</label>
              <input name="base_price" type="number" min={0} defaultValue={product?.base_price ?? ""} required className="field" placeholder="89000" />
            </div>
            <div>
              <label className="field-label">Berat (gram)</label>
              <input name="weight_grams" type="number" min={0} defaultValue={product?.weight_grams ?? 1000} required className="field" />
            </div>
            <div className="sm:col-span-2">
              <label className="field-label">Jenis hewan</label>
              <div className="flex flex-wrap gap-2">
                {SPECIES.map((species) => (
                  <label key={species.value} className="cursor-pointer">
                    <input
                      type="checkbox"
                      name="species"
                      value={species.value}
                      defaultChecked={product?.species.includes(species.value) ?? species.value === "kucing"}
                      className="peer sr-only"
                    />
                    <span className="inline-flex h-9 items-center rounded-full border border-sand-dark bg-white px-3.5 text-[0.72rem] font-medium text-ink-soft transition peer-checked:border-moss peer-checked:bg-moss peer-checked:text-cream-soft">
                      {species.emoji} {species.label}
                    </span>
                  </label>
                ))}
              </div>
            </div>
            <div className="sm:col-span-2">
              <label className="field-label">Deskripsi</label>
              <textarea name="description" defaultValue={product?.description ?? ""} className="field min-h-28 resize-y" placeholder="Manfaat, komposisi, cara pakai…" />
            </div>
            <div className="flex flex-wrap gap-4 sm:col-span-2">
              <label className="flex items-center gap-2 text-[0.76rem] text-ink-soft">
                <input type="checkbox" name="is_featured" defaultChecked={product?.is_featured} className="h-4 w-4 accent-[#255c43]" />
                Tampilkan sebagai produk favorit
              </label>
              <label className="flex items-center gap-2 text-[0.76rem] text-ink-soft">
                <input type="checkbox" name="is_active" defaultChecked={product?.is_active ?? true} className="h-4 w-4 accent-[#255c43]" />
                Produk aktif & bisa dibeli
              </label>
            </div>
          </div>
        </section>

        {!product ? (
          <section className="rounded-[1.75rem] border border-sand-dark/50 bg-cream-soft p-5 md:p-6">
            <h2 className="text-xl">Varian awal</h2>
            <p className="mt-1 text-[0.7rem] text-ink-soft/60">Varian tambahan bisa ditambahkan setelah produk dibuat.</p>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <div>
                <label className="field-label">Nama varian</label>
                <input name="variant_name" defaultValue="Ukuran reguler" className="field" />
              </div>
              <div>
                <label className="field-label">SKU</label>
                <input name="variant_sku" className="field" placeholder="otomatis" />
              </div>
              <div>
                <label className="field-label">Harga varian</label>
                <input name="variant_price" type="number" min={0} className="field" placeholder="Sama dengan harga dasar" />
              </div>
              <div>
                <label className="field-label">Stok awal</label>
                <input name="variant_stock" type="number" min={0} defaultValue={0} className="field" />
              </div>
              <div>
                <label className="field-label">Berat varian (gram)</label>
                <input name="variant_weight" type="number" min={0} className="field" placeholder="Sama dengan berat produk" />
              </div>
            </div>
          </section>
        ) : null}
      </div>

      <aside className="h-fit space-y-4 lg:sticky lg:top-6">
        <div className="rounded-[1.75rem] border border-sand-dark/50 bg-cream-soft p-5">
          <h2 className="text-lg">Foto produk</h2>
          <PetVisual
            name={product?.name ?? "Produk baru"}
            emoji={product?.category?.emoji ?? CATEGORY_EMOJI[product?.category?.slug ?? "makanan"] ?? "🐾"}
            imageUrl={product?.image_url}
            className="mt-3 aspect-[4/3] w-full"
            sizes="320px"
          />
          <div className="mt-3 space-y-2">
            <label className="field-label">Unggah gambar (maks. 5 MB)</label>
            <input type="file" name="image_file" accept="image/*" className="field text-[0.7rem]" />
            <label className="field-label">atau URL gambar</label>
            <input name="image_url" defaultValue={product?.image_url ?? ""} className="field" placeholder="https://…" />
          </div>
        </div>
        <div className="rounded-[1.75rem] border border-sand-dark/50 bg-cream-soft p-5">
          <Button type="submit" size="lg" className="w-full">
            {product ? "Simpan perubahan" : "Buat produk"}
          </Button>
          <p className="mt-2 text-center text-[0.62rem] text-ink-soft/50">
            Perubahan langsung tampil di katalog.
          </p>
        </div>
      </aside>
    </form>
  );
}
