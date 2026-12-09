"use server";

import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";

import { getAuthContext } from "@/lib/auth";
import { CART_COOKIE, CART_MAX_AGE, readCartToken } from "@/lib/data/cart";
import { isSupabaseConfigured } from "@/lib/env";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

export type CartActionState = {
  success?: boolean;
  message?: string;
  error?: string;
} | null;

async function getOrCreateCart(): Promise<
  | { ok: true; cartId: string; token: string }
  | { ok: false; error: string }
> {
  if (!isSupabaseConfigured()) {
    return { ok: false, error: "Supabase belum dikonfigurasi. Mode demo hanya untuk melihat tampilan." };
  }

  const supabase = createSupabaseAdminClient();
  if (!supabase) {
    return { ok: false, error: "SUPABASE_SERVICE_ROLE_KEY belum diisi. Keranjang membutuhkan kunci server." };
  }

  const cookieStore = await cookies();
  let token = cookieStore.get(CART_COOKIE)?.value ?? null;
  const auth = await getAuthContext();

  if (token) {
    const { data: existing } = await supabase
      .from("carts")
      .select("id, user_id")
      .eq("token", token)
      .maybeSingle();

    if (existing) {
      if (auth.user && existing.user_id !== auth.user.id) {
        await supabase.from("carts").update({ user_id: auth.user.id }).eq("id", existing.id);
      }
      return { ok: true, cartId: existing.id as string, token };
    }
  }

  token = crypto.randomUUID();
  const { data: created, error } = await supabase
    .from("carts")
    .insert({ token, user_id: auth.user?.id ?? null })
    .select("id")
    .single();

  if (error || !created) {
    return { ok: false, error: "Gagal membuat keranjang. Coba lagi." };
  }

  cookieStore.set(CART_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: CART_MAX_AGE,
  });

  return { ok: true, cartId: created.id as string, token };
}

export async function addToCartAction(
  _prev: CartActionState,
  formData: FormData,
): Promise<CartActionState> {
  const variantId = String(formData.get("variant_id") ?? "");
  const quantity = Math.max(1, Math.min(20, Number(formData.get("quantity") ?? 1)));

  if (!variantId) return { error: "Pilih varian produk terlebih dahulu." };

  const cart = await getOrCreateCart();
  if (!cart.ok) return { error: cart.error };

  const supabase = createSupabaseAdminClient();
  if (!supabase) return { error: "Koneksi database belum siap." };

  const { data: variant } = await supabase
    .from("product_variants")
    .select("id, stock, is_active, product_id")
    .eq("id", variantId)
    .maybeSingle();

  if (!variant || !variant.is_active) return { error: "Varian produk tidak tersedia." };
  if (variant.stock <= 0) return { error: "Stok varian ini sedang habis." };

  const { data: existing } = await supabase
    .from("cart_items")
    .select("quantity")
    .eq("cart_id", cart.cartId)
    .eq("variant_id", variantId)
    .maybeSingle();

  const newQuantity = Math.min((existing?.quantity ?? 0) + quantity, variant.stock);

  const { error } = await supabase.from("cart_items").upsert(
    {
      cart_id: cart.cartId,
      variant_id: variantId,
      quantity: newQuantity,
    },
    { onConflict: "cart_id,variant_id" },
  );

  if (error) {
    console.error("addToCartAction", error.message);
    return { error: "Gagal menambahkan ke keranjang." };
  }

  revalidatePath("/", "layout");
  revalidatePath("/keranjang");

  const clamped = newQuantity < (existing?.quantity ?? 0) + quantity;
  return {
    success: true,
    message: clamped
      ? `Ditambahkan. Jumlah disesuaikan dengan stok tersisa (${variant.stock}).`
      : "Produk ditambahkan ke keranjang.",
  };
}

export async function updateCartItemAction(variantId: string, quantity: number): Promise<void> {
  const token = await readCartToken();
  const supabase = createSupabaseAdminClient();
  if (!token || !supabase) return;

  const { data: cart } = await supabase.from("carts").select("id").eq("token", token).maybeSingle();
  if (!cart) return;

  if (quantity <= 0) {
    await supabase.from("cart_items").delete().eq("cart_id", cart.id).eq("variant_id", variantId);
  } else {
    const { data: variant } = await supabase
      .from("product_variants")
      .select("stock, is_active")
      .eq("id", variantId)
      .maybeSingle();
    if (!variant || !variant.is_active) return;
    const safeQuantity = Math.min(quantity, variant.stock);
    await supabase
      .from("cart_items")
      .update({ quantity: safeQuantity })
      .eq("cart_id", cart.id)
      .eq("variant_id", variantId);
  }

  revalidatePath("/", "layout");
  revalidatePath("/keranjang");
}

export async function removeCartItemAction(formData: FormData): Promise<void> {
  const variantId = String(formData.get("variant_id") ?? "");
  if (!variantId) return;
  await updateCartItemAction(variantId, 0);
}
