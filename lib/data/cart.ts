import "server-only";

import { cache } from "react";
import { cookies } from "next/headers";

import { isSupabaseConfigured } from "@/lib/env";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import type { CartLine, CartSummary } from "@/lib/types";

export const CART_COOKIE = "pawnesia_cart";
export const CART_MAX_AGE = 60 * 60 * 24 * 30;

export const emptyCart: CartSummary = {
  count: 0,
  lines: [],
  subtotal: 0,
  weightGrams: 0,
};

type CartItemRow = { variant_id: string; quantity: number };
type VariantRow = {
  id: string;
  product_id: string;
  name: string;
  price: number | string;
  stock: number;
  weight_grams: number;
  is_active: boolean;
};
type ProductRow = {
  id: string;
  name: string;
  slug: string;
  image_url: string | null;
  is_active: boolean;
  category_id: string;
};

export async function readCartToken(): Promise<string | null> {
  const cookieStore = await cookies();
  return cookieStore.get(CART_COOKIE)?.value ?? null;
}

async function loadLines(
  supabase: NonNullable<ReturnType<typeof createSupabaseAdminClient>>,
  cartId: string,
): Promise<CartLine[]> {
  const { data: itemRows, error: itemError } = await supabase
    .from("cart_items")
    .select("variant_id, quantity")
    .eq("cart_id", cartId)
    .order("created_at");

  if (itemError || !itemRows?.length) return [];

  const items = itemRows as CartItemRow[];
  const variantIds = items.map((item) => item.variant_id);

  const { data: variantRows } = await supabase
    .from("product_variants")
    .select("id, product_id, name, price, stock, weight_grams, is_active")
    .in("id", variantIds);

  const variants = (variantRows ?? []) as VariantRow[];
  const productIds = [...new Set(variants.map((variant) => variant.product_id))];

  const { data: productRows } = await supabase
    .from("products")
    .select("id, name, slug, image_url, is_active, category_id")
    .in("id", productIds);

  const products = (productRows ?? []) as ProductRow[];
  const categoryIds = [...new Set(products.map((product) => product.category_id))];

  const { data: categoryRows } = await supabase
    .from("categories")
    .select("id, name, emoji")
    .in("id", categoryIds);

  const categories = new Map(
    (categoryRows ?? []).map((row) => [row.id as string, row as { id: string; name: string; emoji: string }]),
  );
  const variantMap = new Map(variants.map((variant) => [variant.id, variant]));
  const productMap = new Map(products.map((product) => [product.id, product]));

  return items.flatMap((item) => {
    const variant = variantMap.get(item.variant_id);
    if (!variant || !variant.is_active) return [];
    const product = productMap.get(variant.product_id);
    if (!product || !product.is_active) return [];
    const category = categories.get(product.category_id);
    const unitPrice = Number(variant.price);
    return [
      {
        variantId: variant.id,
        productId: product.id,
        productName: product.name,
        productSlug: product.slug,
        variantName: variant.name,
        imageUrl: product.image_url,
        categoryName: category?.name ?? "Perlengkapan",
        categoryEmoji: category?.emoji ?? "🐾",
        unitPrice,
        quantity: item.quantity,
        stock: variant.stock,
        weightGrams: variant.weight_grams,
        lineTotal: unitPrice * item.quantity,
      },
    ];
  });
}

export const getCartSummary = cache(async (): Promise<CartSummary> => {
  if (!isSupabaseConfigured()) return emptyCart;
  const token = await readCartToken();
  if (!token) return emptyCart;

  const supabase = createSupabaseAdminClient();
  if (!supabase) return emptyCart;

  const { data: cart } = await supabase
    .from("carts")
    .select("id")
    .eq("token", token)
    .maybeSingle();

  if (!cart) return emptyCart;

  const lines = await loadLines(supabase, cart.id as string);
  return {
    count: lines.reduce((total, line) => total + line.quantity, 0),
    lines,
    subtotal: lines.reduce((total, line) => total + line.lineTotal, 0),
    weightGrams: lines.reduce((total, line) => total + line.weightGrams * line.quantity, 0),
  };
});

export async function getCartIdByToken(
  supabase: NonNullable<ReturnType<typeof createSupabaseAdminClient>>,
  token: string,
): Promise<string | null> {
  const { data } = await supabase.from("carts").select("id").eq("token", token).maybeSingle();
  return (data?.id as string | undefined) ?? null;
}

export async function getCartForCheckout(): Promise<{
  cartId: string | null;
  token: string | null;
  lines: CartLine[];
  subtotal: number;
  weightGrams: number;
}> {
  const summary = await getCartSummary();
  const token = await readCartToken();
  if (!token) return { cartId: null, token: null, lines: [], subtotal: 0, weightGrams: 0 };
  const supabase = createSupabaseAdminClient();
  if (!supabase) return { cartId: null, token, lines: [], subtotal: 0, weightGrams: 0 };
  const cartId = await getCartIdByToken(supabase, token);
  return {
    cartId,
    token,
    lines: summary.lines,
    subtotal: summary.subtotal,
    weightGrams: summary.weightGrams,
  };
}
