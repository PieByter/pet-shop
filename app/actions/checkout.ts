"use server";

import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";

import { getAuthContext } from "@/lib/auth";
import { COURIERS, getShippingCost, PAYMENT_METHODS } from "@/lib/constants";
import { CART_COOKIE, getCartForCheckout } from "@/lib/data/cart";
import { isSupabaseConfigured, MIDTRANS_SERVER_KEY } from "@/lib/env";
import { createMidtransSnap, getPaymentByReference, midtransEnabled } from "@/lib/payments";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import type { Payment } from "@/lib/types";
import { formatIDR } from "@/lib/utils";

export type CheckoutState = { error?: string } | null;

export type VoucherPreview = {
  ok: boolean;
  discount?: number;
  message: string;
};

export async function previewVoucherAction(
  codeInput: string,
  subtotal: number,
): Promise<VoucherPreview> {
  const code = codeInput.trim().toUpperCase();
  if (!code) return { ok: false, message: "Masukkan kode voucher." };
  if (!isSupabaseConfigured()) return { ok: false, message: "Supabase belum dikonfigurasi." };

  const supabase = createSupabaseAdminClient();
  if (!supabase) return { ok: false, message: "Koneksi database belum siap." };

  const { data: voucher } = await supabase
    .from("vouchers")
    .select("*")
    .eq("code", code)
    .eq("is_active", true)
    .maybeSingle();

  if (!voucher) return { ok: false, message: "Kode voucher tidak ditemukan." };

  const now = Date.now();
  if (voucher.starts_at && new Date(voucher.starts_at).getTime() > now) {
    return { ok: false, message: "Voucher belum berlaku." };
  }
  if (voucher.ends_at && new Date(voucher.ends_at).getTime() < now) {
    return { ok: false, message: "Voucher sudah kedaluwarsa." };
  }
  if (voucher.usage_limit !== null && voucher.used_count >= voucher.usage_limit) {
    return { ok: false, message: "Kuota voucher sudah habis." };
  }
  if (subtotal < voucher.min_spend) {
    return { ok: false, message: `Minimum belanja ${formatIDR(voucher.min_spend)} untuk voucher ini.` };
  }

  let discount =
    voucher.discount_type === "percent"
      ? Math.floor((subtotal * Number(voucher.discount_value)) / 100)
      : Number(voucher.discount_value);

  if (voucher.max_discount) discount = Math.min(discount, Number(voucher.max_discount));
  discount = Math.min(discount, subtotal);

  return {
    ok: true,
    discount,
    message: `Voucher ${code} berhasil diterapkan.`,
  };
}

const addressSchema = z.object({
  recipient_name: z.string().trim().min(2, "Nama penerima wajib diisi."),
  phone: z.string().trim().min(8, "Nomor HP penerima wajib diisi."),
  address_line: z.string().trim().min(8, "Alamat lengkap minimal 8 karakter."),
  city: z.string().trim().min(2, "Kota wajib diisi."),
  province: z.string().trim().min(2, "Provinsi wajib diisi."),
  postal_code: z.string().trim().min(4, "Kode pos wajib diisi."),
});

function friendlyRpcError(message: string): string {
  if (message.includes("CART_EMPTY")) return "Keranjangmu kosong.";
  if (message.includes("STOCK_INSUFFICIENT")) {
    return "Ada stok yang berubah saat checkout. Periksa kembali keranjangmu.";
  }
  if (message.includes("VOUCHER_INVALID")) return "Kode voucher tidak valid atau sudah tidak berlaku.";
  if (message.includes("VOUCHER_MIN_SPEND")) return "Belanja belum mencapai minimum untuk voucher ini.";
  if (message.includes("VOUCHER_LIMIT")) return "Kuota voucher ini sudah habis.";
  return "Pesanan belum bisa dibuat. Coba lagi beberapa saat.";
}

export async function placeOrderAction(
  _prev: CheckoutState,
  formData: FormData,
): Promise<CheckoutState> {
  if (!isSupabaseConfigured()) {
    return { error: "Supabase belum dikonfigurasi, jadi checkout belum bisa diproses." };
  }

  const auth = await getAuthContext();
  if (!auth.user) return { error: "Sesi berakhir. Silakan masuk kembali lalu coba lagi." };

  const supabase = createSupabaseAdminClient();
  if (!supabase) return { error: "SUPABASE_SERVICE_ROLE_KEY belum diisi di server." };

  const cart = await getCartForCheckout();
  if (!cart.token || !cart.lines.length) return { error: "Keranjangmu kosong." };
  if (cart.lines.some((line) => line.quantity > line.stock)) {
    return { error: "Jumlah beberapa produk melebihi stok terbaru. Perbarui keranjang dulu." };
  }

  const courierCode = String(formData.get("courier") ?? "");
  const courier = COURIERS.find((item) => item.code === courierCode);
  if (!courier) return { error: "Pilih kurir pengiriman." };

  const paymentMethodId = String(formData.get("payment_method") ?? "");
  const paymentMethod = PAYMENT_METHODS.find((item) => item.id === paymentMethodId);
  if (!paymentMethod) return { error: "Pilih metode pembayaran." };

  const addressId = String(formData.get("address_id") ?? "").trim();
  let address: z.infer<typeof addressSchema>;

  if (addressId) {
    const { data: savedAddress } = await supabase
      .from("addresses")
      .select("recipient_name, phone, address_line, city, province, postal_code")
      .eq("id", addressId)
      .eq("user_id", auth.user.id)
      .maybeSingle();
    if (!savedAddress) return { error: "Alamat yang dipilih tidak ditemukan." };
    address = addressSchema.parse(savedAddress);
  } else {
    const parsed = addressSchema.safeParse({
      recipient_name: formData.get("recipient_name"),
      phone: formData.get("phone"),
      address_line: formData.get("address_line"),
      city: formData.get("city"),
      province: formData.get("province"),
      postal_code: formData.get("postal_code"),
    });
    if (!parsed.success) {
      return { error: parsed.error.issues[0]?.message ?? "Lengkapi alamat pengiriman." };
    }
    address = parsed.data;

    if (formData.get("save_address") === "on") {
      await supabase.from("addresses").insert({
        user_id: auth.user.id,
        label: "Rumah",
        ...address,
        is_default: false,
      });
    }
  }

  const voucherCode = String(formData.get("voucher_code") ?? "").trim().toUpperCase();
  const notes = String(formData.get("notes") ?? "").trim().slice(0, 500);
  const shippingCost = getShippingCost(cart.subtotal, cart.weightGrams);

  const { data, error } = await supabase.rpc("create_order", {
    p_user_id: auth.user.id,
    p_cart_token: cart.token,
    p_address: address,
    p_courier: courier.name,
    p_shipping_cost: shippingCost,
    p_voucher_code: voucherCode || null,
    p_payment_method: paymentMethod.name,
    p_notes: notes || null,
    p_payment_provider: MIDTRANS_SERVER_KEY ? "midtrans" : "demo",
  });

  if (error) {
    console.error("create_order", error.message);
    return { error: friendlyRpcError(error.message) };
  }

  const result = (typeof data === "string" ? JSON.parse(data) : data) as {
    order_number: string;
    total: number;
    is_cod?: boolean;
  };

  const cookieStore = await cookies();
  cookieStore.delete(CART_COOKIE);
  revalidatePath("/", "layout");
  revalidatePath("/akun");
  revalidatePath("/akun/pesanan");

  if (paymentMethod.id === "cod" || result.is_cod) {
    redirect(`/pesanan/${result.order_number}?baru=1`);
  }

  if (midtransEnabled()) {
    const payment = await getPaymentByReference(supabase, result.order_number);
    if (payment) {
      const session = await createMidtransSnap(supabase, payment as Payment);
      if (!session.url) {
        console.error("Snap session failed for", result.order_number, session.error);
        redirect(`/pembayaran/${result.order_number}?error=snap`);
      }
    }
  }

  redirect(`/pembayaran/${result.order_number}?baru=1`);
}
