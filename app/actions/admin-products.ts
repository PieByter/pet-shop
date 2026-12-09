"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { adminError, adminOk, requireAdminAction } from "@/lib/admin-actions";
import { uploadPublicImage } from "@/lib/storage";
import { slugify } from "@/lib/utils";

const productSchema = z.object({
  name: z.string().trim().min(2, "Nama produk minimal 2 karakter."),
  category_id: z.string().min(1, "Pilih kategori."),
  description: z.string().trim().max(4000).optional(),
  brand: z.string().trim().max(80).optional(),
  age_group: z.string().optional(),
  base_price: z.coerce.number().min(0, "Harga tidak valid."),
  weight_grams: z.coerce.number().int().min(0).max(100000),
});

function parseOptionalNumber(value: FormDataEntryValue | null): number {
  const numeric = Number(value ?? 0);
  return Number.isFinite(numeric) ? numeric : 0;
}

export async function saveProductAction(formData: FormData): Promise<void> {
  const id = String(formData.get("id") ?? "").trim();
  const returnPath = id ? `/admin/produk/${id}` : "/admin/produk";
  const supabase = await requireAdminAction("products", returnPath);

  const parsed = productSchema.safeParse({
    name: formData.get("name"),
    category_id: formData.get("category_id"),
    description: formData.get("description"),
    brand: formData.get("brand"),
    age_group: formData.get("age_group"),
    base_price: formData.get("base_price"),
    weight_grams: formData.get("weight_grams"),
  });

  if (!parsed.success) {
    adminError(returnPath, parsed.error.issues[0]?.message ?? "Data produk tidak valid.");
  }

  const species = formData.getAll("species").map(String).filter(Boolean);
  if (species.length === 0) adminError(returnPath, "Pilih minimal satu jenis hewan.");

  let imageUrl = String(formData.get("image_url") ?? "").trim() || null;
  const imageFile = formData.get("image_file");
  if (imageFile instanceof File && imageFile.size > 0) {
    const uploaded = await uploadPublicImage(supabase, "products", imageFile);
    if (uploaded.error) adminError(returnPath, uploaded.error);
    imageUrl = uploaded.url;
  }

  const slugInput = String(formData.get("slug") ?? "").trim();
  const slug = slugify(slugInput || parsed.data.name);

  const payload = {
    name: parsed.data.name,
    slug,
    category_id: parsed.data.category_id,
    description: parsed.data.description || null,
    brand: parsed.data.brand || null,
    species,
    age_group: parsed.data.age_group || null,
    base_price: parsed.data.base_price,
    weight_grams: parsed.data.weight_grams,
    image_url: imageUrl,
    is_featured: formData.get("is_featured") === "on",
    is_active: formData.get("is_active") === "on",
  };

  if (id) {
    const { error } = await supabase.from("products").update(payload).eq("id", id);
    if (error) {
      console.error("saveProduct update", error.message);
      adminError(returnPath, error.code === "23505" ? "Slug produk sudah dipakai." : "Gagal menyimpan produk.");
    }
    revalidatePath("/", "layout");
    adminOk(returnPath, "produk-diperbarui");
  }

  const { data: product, error } = await supabase
    .from("products")
    .insert(payload)
    .select("id")
    .single();

  if (error || !product) {
    console.error("saveProduct insert", error?.message);
    adminError(returnPath, error?.code === "23505" ? "Slug produk sudah dipakai." : "Gagal membuat produk.");
  }

  const variantName = String(formData.get("variant_name") ?? "Ukuran reguler").trim();
  const variantPrice = parseOptionalNumber(formData.get("variant_price")) || parsed.data.base_price;
  const variantStock = parseOptionalNumber(formData.get("variant_stock"));
  const variantWeight = parseOptionalNumber(formData.get("variant_weight")) || parsed.data.weight_grams;
  const sku = String(formData.get("variant_sku") ?? "").trim() || `${slug.toUpperCase().slice(0, 12)}-01`;

  const { error: variantError } = await supabase.from("product_variants").insert({
    product_id: product.id,
    name: variantName,
    sku,
    price: variantPrice,
    stock: variantStock,
    weight_grams: variantWeight,
  });

  if (variantError) {
    console.error("saveProduct variant", variantError.message);
    await supabase.from("products").delete().eq("id", product.id);
    adminError(returnPath, "Gagal membuat varian awal. SKU mungkin sudah dipakai.");
  }

  revalidatePath("/", "layout");
  adminOk(`/admin/produk/${product.id}`, "produk-dibuat");
}

export async function toggleProductActiveAction(formData: FormData): Promise<void> {
  const id = String(formData.get("id") ?? "");
  const isActive = formData.get("is_active") === "1";
  const returnPath = String(formData.get("return_to") ?? "/admin/produk");
  const supabase = await requireAdminAction("products", returnPath);
  await supabase.from("products").update({ is_active: isActive }).eq("id", id);
  revalidatePath("/", "layout");
  revalidatePath("/admin/produk");
  adminOk(returnPath, isActive ? "produk-diaktifkan" : "produk-disembunyikan");
}

export async function saveVariantAction(formData: FormData): Promise<void> {
  const productId = String(formData.get("product_id") ?? "");
  const id = String(formData.get("id") ?? "").trim();
  const returnPath = `/admin/produk/${productId}`;
  const supabase = await requireAdminAction("products", returnPath);

  const name = String(formData.get("name") ?? "").trim();
  const sku = String(formData.get("sku") ?? "").trim();
  const price = parseOptionalNumber(formData.get("price"));
  const stock = Math.max(0, parseOptionalNumber(formData.get("stock")));
  const weight = Math.max(0, parseOptionalNumber(formData.get("weight_grams")));

  if (!name || !sku || price <= 0) {
    adminError(returnPath, "Nama, SKU, dan harga varian wajib diisi.");
  }

  if (id) {
    const { error } = await supabase
      .from("product_variants")
      .update({ name, sku, price, stock, weight_grams: weight })
      .eq("id", id);
    if (error) {
      adminError(returnPath, error.code === "23505" ? "SKU sudah dipakai varian lain." : "Gagal menyimpan varian.");
    }
  } else {
    const { error } = await supabase.from("product_variants").insert({
      product_id: productId,
      name,
      sku,
      price,
      stock,
      weight_grams: weight,
    });
    if (error) {
      adminError(returnPath, error.code === "23505" ? "SKU sudah dipakai varian lain." : "Gagal menambah varian.");
    }
  }

  revalidatePath(returnPath);
  revalidatePath("/", "layout");
  adminOk(returnPath, "varian-disimpan");
}

export async function deleteVariantAction(formData: FormData): Promise<void> {
  const productId = String(formData.get("product_id") ?? "");
  const id = String(formData.get("id") ?? "");
  const returnPath = `/admin/produk/${productId}`;
  const supabase = await requireAdminAction("products", returnPath);

  const { count } = await supabase
    .from("product_variants")
    .select("id", { count: "exact", head: true })
    .eq("product_id", productId);

  if ((count ?? 0) <= 1) {
    adminError(returnPath, "Produk harus memiliki minimal satu varian.");
  }

  await supabase.from("product_variants").delete().eq("id", id);
  revalidatePath(returnPath);
  revalidatePath("/", "layout");
  adminOk(returnPath, "varian-dihapus");
}
