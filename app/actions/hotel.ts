"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";

import { getAuthContext } from "@/lib/auth";
import { HOTEL_ADDONS } from "@/lib/constants";
import { isSupabaseConfigured, MIDTRANS_SERVER_KEY } from "@/lib/env";
import { createMidtransSnap } from "@/lib/payments";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { uploadPrivateDocument } from "@/lib/storage";
import type { Payment, RoomType } from "@/lib/types";
import { nightsBetween, todayJakarta } from "@/lib/utils";

export type HotelBookingState = { error?: string } | null;

const bookingSchema = z.object({
  room_type_id: z.string().min(1, "Pilih tipe kamar."),
  pet_id: z.string().min(1, "Pilih hewan yang akan menginap."),
  check_in: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Tanggal check-in tidak valid."),
  check_out: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Tanggal check-out tidak valid."),
  emergency_name: z.string().trim().min(2, "Nama kontak darurat wajib diisi."),
  emergency_phone: z.string().trim().min(8, "Nomor kontak darurat wajib diisi."),
  notes: z.string().trim().max(1000).optional(),
});

export async function createHotelBookingAction(
  _prev: HotelBookingState,
  formData: FormData,
): Promise<HotelBookingState> {
  if (!isSupabaseConfigured()) {
    return { error: "Supabase belum dikonfigurasi, reservasi belum bisa diproses." };
  }

  const auth = await getAuthContext();
  if (!auth.user) return { error: "Silakan masuk terlebih dahulu untuk reservasi hotel." };

  const supabase = createSupabaseAdminClient();
  if (!supabase) return { error: "SUPABASE_SERVICE_ROLE_KEY belum diisi di server." };

  const parsed = bookingSchema.safeParse({
    room_type_id: formData.get("room_type_id"),
    pet_id: formData.get("pet_id"),
    check_in: formData.get("check_in"),
    check_out: formData.get("check_out"),
    emergency_name: formData.get("emergency_name"),
    emergency_phone: formData.get("emergency_phone"),
    notes: formData.get("notes"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Lengkapi data reservasi." };
  }

  const data = parsed.data;
  const nights = nightsBetween(data.check_in, data.check_out);
  if (nights <= 0) return { error: "Tanggal check-out harus setelah check-in." };
  if (nights > 30) return { error: "Maksimal 30 malam per reservasi. Hubungi kami untuk menginap lebih lama." };
  if (data.check_in < todayJakarta()) return { error: "Tanggal check-in tidak boleh di masa lalu." };

  if (formData.get("terms") !== "on") {
    return { error: "Kamu harus menyetujui syarat penitipan." };
  }

  const { data: pet } = await supabase
    .from("pets")
    .select("id, user_id, name, species")
    .eq("id", data.pet_id)
    .eq("user_id", auth.user.id)
    .maybeSingle();

  if (!pet) return { error: "Profil hewan tidak ditemukan." };

  const { data: roomType } = await supabase
    .from("room_types")
    .select("*")
    .eq("id", data.room_type_id)
    .eq("is_active", true)
    .maybeSingle();

  if (!roomType) return { error: "Tipe kamar tidak tersedia." };
  const room = roomType as RoomType;

  const compatible =
    pet.species === "anjing"
      ? room.species === "anjing"
      : room.species !== "anjing";
  if (!compatible) {
    return { error: "Tipe kamar ini tidak sesuai dengan jenis hewan yang dipilih." };
  }

  const { data: rooms } = await supabase
    .from("rooms")
    .select("id, code")
    .eq("room_type_id", room.id)
    .eq("is_active", true);

  if (!rooms?.length) return { error: "Kamar untuk tipe ini sedang tidak tersedia." };

  const { data: overlapping } = await supabase
    .from("hotel_bookings")
    .select("room_id")
    .in("room_id", rooms.map((item) => item.id))
    .in("status", ["pending_payment", "confirmed", "checked_in"])
    .lt("check_in", data.check_out)
    .gt("check_out", data.check_in);

  const occupied = new Set((overlapping ?? []).map((booking) => booking.room_id));
  const availableRoom = rooms.find((candidate) => !occupied.has(candidate.id));
  if (!availableRoom) {
    return { error: "Kamar untuk tanggal tersebut sudah penuh. Coba tanggal lain atau tipe kamar berbeda." };
  }

  const vaccineFile = formData.get("vaccine_card");
  let vaccinePath: string | null = null;
  if (vaccineFile instanceof File && vaccineFile.size > 0) {
    const uploaded = await uploadPrivateDocument(
      supabase,
      "documents",
      `${auth.user.id}/vaccine`,
      vaccineFile,
    );
    if (uploaded.error) return { error: uploaded.error };
    vaccinePath = uploaded.path;
  } else {
    return { error: "Unggah kartu vaksin (JPG/PNG/PDF, maks. 5 MB) sebelum melanjutkan." };
  }

  const selectedAddons = HOTEL_ADDONS.filter((addon) => formData.get(`addon_${addon.id}`) === "on").map(
    (addon) => ({
      id: addon.id,
      name: addon.name,
      price: addon.price * (addon.unit === "malam" ? nights : 1),
      qty: addon.unit === "malam" ? nights : 1,
    }),
  );
  const addonsTotal = selectedAddons.reduce((total, addon) => total + addon.price, 0);
  const total = Number(room.price_per_night) * nights + addonsTotal;
  const deposit = Math.max(50_000, Math.round((total * 0.3) / 1000) * 1000);

  const bookingNumber = `HT-${new Date().toISOString().slice(2, 10).replace(/-/g, "")}-${crypto.randomUUID().slice(0, 6).toUpperCase()}`;

  const { data: booking, error: insertError } = await supabase
    .from("hotel_bookings")
    .insert({
      booking_number: bookingNumber,
      user_id: auth.user.id,
      room_type_id: room.id,
      room_id: availableRoom.id,
      pet_id: pet.id,
      check_in: data.check_in,
      check_out: data.check_out,
      nights,
      addons: selectedAddons,
      notes: data.notes || null,
      vaccine_card_url: vaccinePath,
      emergency_contact: { name: data.emergency_name, phone: data.emergency_phone },
      total,
      deposit_amount: deposit,
      status: "pending_payment",
    })
    .select("id, booking_number")
    .single();

  if (insertError || !booking) {
    console.error("createHotelBooking", insertError?.message);
    if (insertError?.message.includes("hotel_bookings_room_no_overlap") || insertError?.code === "23P01") {
      return { error: "Kamar baru saja dipesan orang lain. Pilih tanggal atau tipe kamar lain." };
    }
    return { error: "Reservasi gagal dibuat. Coba lagi." };
  }

  const { data: payment } = await supabase
    .from("payments")
    .insert({
      reference_type: "hotel_booking",
      reference_id: booking.id,
      reference_number: bookingNumber,
      user_id: auth.user.id,
      provider: MIDTRANS_SERVER_KEY ? "midtrans" : "demo",
      status: "pending",
      amount: deposit,
      method: "Deposit 30%",
    })
    .select("*")
    .single();

  await supabase.from("notifications").insert({
    user_id: auth.user.id,
    audience: "user",
    title: "Reservasi hotel dibuat",
    body: `Reservasi ${bookingNumber} menunggu pembayaran deposit.`,
    link: `/akun/hotel/${booking.id}`,
  });
  await supabase.from("notifications").insert({
    audience: "admin",
    title: "Reservasi hotel baru",
    body: `${pet.name} · ${data.check_in} → ${data.check_out}`,
    link: `/admin/hotel/${booking.id}`,
  });

  if (MIDTRANS_SERVER_KEY && payment) {
    await createMidtransSnap(supabase, payment as Payment);
  }

  revalidatePath("/akun/hotel");
  revalidatePath("/admin/hotel");
  redirect(`/pembayaran/${bookingNumber}?baru=1`);
}
