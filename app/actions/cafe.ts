"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";

import { getAuthContext } from "@/lib/auth";
import { isSupabaseConfigured } from "@/lib/env";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { todayJakarta } from "@/lib/utils";

export type CafeReservationState = { error?: string } | null;

const reservationSchema = z.object({
  slot_id: z.string().min(1, "Pilih slot kunjungan."),
  name: z.string().trim().min(2, "Nama wajib diisi."),
  phone: z.string().trim().min(8, "Nomor HP wajib diisi."),
  party_size: z.coerce.number().int().min(1, "Minimal 1 orang.").max(12, "Maksimal 12 orang per reservasi."),
  pet_count: z.coerce.number().int().min(0).max(4, "Maksimal 4 hewan per reservasi."),
  notes: z.string().trim().max(500).optional(),
});

export async function reserveCafeSlotAction(
  _prev: CafeReservationState,
  formData: FormData,
): Promise<CafeReservationState> {
  if (!isSupabaseConfigured()) return { error: "Supabase belum dikonfigurasi." };

  const parsed = reservationSchema.safeParse({
    slot_id: formData.get("slot_id"),
    name: formData.get("name"),
    phone: formData.get("phone"),
    party_size: formData.get("party_size"),
    pet_count: formData.get("pet_count"),
    notes: formData.get("notes"),
  });

  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Lengkapi data reservasi." };
  if (formData.get("terms") !== "on") {
    return { error: "Setujui aturan kunjungan terlebih dahulu." };
  }

  const supabase = createSupabaseAdminClient();
  if (!supabase) return { error: "SUPABASE_SERVICE_ROLE_KEY belum diisi." };

  const { data: slot } = await supabase
    .from("cafe_slots")
    .select("*")
    .eq("id", parsed.data.slot_id)
    .eq("is_active", true)
    .maybeSingle();

  if (!slot) return { error: "Slot kunjungan tidak ditemukan." };
  if (slot.date < todayJakarta()) return { error: "Slot ini sudah lewat." };
  if (Number(slot.booked_count) + parsed.data.party_size > Number(slot.capacity)) {
    return { error: "Slot ini hampir penuh. Pilih slot atau tanggal lain." };
  }

  const auth = await getAuthContext();

  const { data, error } = await supabase.rpc("reserve_cafe_slot", {
    p_slot_id: parsed.data.slot_id,
    p_name: parsed.data.name,
    p_phone: parsed.data.phone,
    p_party_size: parsed.data.party_size,
    p_pet_count: parsed.data.pet_count,
    p_notes: parsed.data.notes || null,
    p_user_id: auth.user?.id ?? null,
  });

  if (error) {
    console.error("reserve_cafe_slot", error.message);
    if (error.message.includes("SLOT_FULL")) return { error: "Slot ini baru saja penuh. Pilih slot lain." };
    return { error: "Reservasi gagal dibuat. Coba lagi." };
  }

  const reservation = (typeof data === "string" ? JSON.parse(data) : data) as {
    reservation_number: string;
    id: string;
  };

  await supabase.from("notifications").insert({
    audience: "admin",
    title: "Reservasi kafe baru",
    body: `${parsed.data.name} · ${parsed.data.party_size} orang · ${slot.date} ${slot.start_time}`,
    link: "/admin/kafe",
  });

  if (auth.user) {
    await supabase.from("notifications").insert({
      user_id: auth.user.id,
      audience: "user",
      title: "Reservasi kafe diterima",
      body: `Reservasi ${reservation.reservation_number} menunggu konfirmasi tim cafe.`,
      link: "/akun/kafe",
    });
  }

  revalidatePath("/kafe");
  revalidatePath("/admin/kafe");
  redirect(`/kafe?reservasi=${reservation.reservation_number}`);
}

export type CafeOrderState = { error?: string } | null;

type ItemInput = { id: string; quantity: number; notes?: string };

export async function createCafeOrderAction(
  _prev: CafeOrderState,
  formData: FormData,
): Promise<CafeOrderState> {
  if (!isSupabaseConfigured()) return { error: "Supabase belum dikonfigurasi." };

  const tableCode = String(formData.get("table_code") ?? "").trim();
  const customerName = String(formData.get("customer_name") ?? "").trim().slice(0, 80);
  const notes = String(formData.get("notes") ?? "").trim().slice(0, 300);
  const itemsRaw = String(formData.get("items") ?? "[]");

  if (!tableCode) return { error: "Kode meja tidak ditemukan." };

  let items: ItemInput[] = [];
  try {
    items = JSON.parse(itemsRaw);
  } catch {
    return { error: "Data pesanan tidak valid." };
  }

  if (!Array.isArray(items) || items.length === 0) return { error: "Pilih minimal satu menu." };

  const supabase = createSupabaseAdminClient();
  if (!supabase) return { error: "SUPABASE_SERVICE_ROLE_KEY belum diisi." };

  const { data: table } = await supabase
    .from("cafe_tables")
    .select("id, code, name")
    .eq("code", tableCode)
    .maybeSingle();

  if (!table) return { error: "Meja tidak ditemukan." };

  const ids = [...new Set(items.map((item) => String(item.id)))];
  const { data: menuRows } = await supabase
    .from("menu_items")
    .select("id, name, price, is_active")
    .in("id", ids)
    .eq("is_active", true);

  if (!menuRows?.length) return { error: "Menu tidak tersedia." };

  const menuMap = new Map(menuRows.map((item) => [item.id as string, item]));
  const normalized = items
    .map((item) => {
      const menu = menuMap.get(String(item.id));
      const quantity = Math.max(1, Math.min(20, Number(item.quantity) || 1));
      if (!menu) return null;
      return {
        menu_item_id: menu.id as string,
        name: menu.name as string,
        price: Number(menu.price),
        quantity,
        notes: item.notes?.slice(0, 200) || null,
      };
    })
    .filter(Boolean) as {
    menu_item_id: string;
    name: string;
    price: number;
    quantity: number;
    notes: string | null;
  }[];

  if (normalized.length === 0) return { error: "Menu tidak tersedia." };

  const subtotal = normalized.reduce((total, item) => total + item.price * item.quantity, 0);
  const accessToken = crypto.randomUUID();
  const orderNumber = `CF-${new Date().toISOString().slice(2, 10).replace(/-/g, "")}-${Math.floor(1000 + Math.random() * 9000)}`;

  const { data: order, error } = await supabase
    .from("cafe_orders")
    .insert({
      order_number: orderNumber,
      table_id: table.id,
      access_token: accessToken,
      customer_name: customerName || table.name,
      status: "pending",
      subtotal,
      notes: notes || null,
    })
    .select("id")
    .single();

  if (error || !order) {
    console.error("createCafeOrder", error?.message);
    return { error: "Pesanan gagal dibuat. Coba lagi." };
  }

  await supabase.from("cafe_order_items").insert(
    normalized.map((item) => ({
      order_id: order.id,
      ...item,
    })),
  );

  await supabase.from("notifications").insert({
    audience: "admin",
    title: "Pesanan meja baru",
    body: `${orderNumber} · ${table.code} · ${normalized.length} item`,
    link: "/admin/kafe/pesanan",
  });

  redirect(`/kafe/pesanan/${accessToken}`);
}
