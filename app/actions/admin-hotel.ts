"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { adminError, adminOk, requireAdminAction } from "@/lib/admin-actions";
import { uploadPublicImage } from "@/lib/storage";
import { slugify, todayJakarta } from "@/lib/utils";

export async function updateHotelBookingStatusAction(formData: FormData): Promise<void> {
  const id = String(formData.get("id") ?? "");
  const returnPath = `/admin/hotel/${id}`;
  const supabase = await requireAdminAction("hotel", returnPath);

  const status = String(formData.get("status") ?? "");
  const allowed = ["pending_payment", "confirmed", "checked_in", "checked_out", "cancelled"];
  if (!allowed.includes(status)) adminError(returnPath, "Status reservasi tidak valid.");

  const { data: booking } = await supabase
    .from("hotel_bookings")
    .select("id, booking_number, user_id, status")
    .eq("id", id)
    .maybeSingle();
  if (!booking) adminError("/admin/hotel", "Reservasi tidak ditemukan.");

  const { error } = await supabase
    .from("hotel_bookings")
    .update({ status, updated_at: new Date().toISOString() })
    .eq("id", id);
  if (error) adminError(returnPath, "Gagal memperbarui reservasi.");

  if (booking.user_id) {
    const messages: Record<string, string> = {
      confirmed: "Reservasi hotelmu terkonfirmasi.",
      checked_in: "Check-in berhasil. Laporan harian akan segera hadir.",
      checked_out: "Check-out selesai. Terima kasih sudah menginap!",
      cancelled: "Reservasi hotel dibatalkan.",
      pending_payment: "Reservasi menunggu pembayaran deposit.",
    };
    await supabase.from("notifications").insert({
      user_id: booking.user_id,
      audience: "user",
      title: `Update reservasi ${booking.booking_number}`,
      body: messages[status] ?? "Status reservasi diperbarui.",
      link: `/akun/hotel/${id}`,
    });
  }

  revalidatePath(returnPath);
  revalidatePath("/admin/hotel");
  adminOk(returnPath, `status-${status}`);
}

export async function createDailyReportAction(formData: FormData): Promise<void> {
  const bookingId = String(formData.get("booking_id") ?? "");
  const returnPath = `/admin/hotel/${bookingId}`;
  const supabase = await requireAdminAction("hotel", returnPath);

  const note = String(formData.get("note") ?? "").trim();
  const reportDate = String(formData.get("report_date") ?? todayJakarta());
  if (note.length < 3) adminError(returnPath, "Catatan laporan wajib diisi.");

  const { data: booking } = await supabase
    .from("hotel_bookings")
    .select("id, booking_number, user_id, pet:pets(name)")
    .eq("id", bookingId)
    .maybeSingle();
  if (!booking) adminError("/admin/hotel", "Reservasi tidak ditemukan.");

  let photoUrl: string | null = null;
  const photo = formData.get("photo");
  if (photo instanceof File && photo.size > 0) {
    const uploaded = await uploadPublicImage(supabase, "hotel-reports", photo);
    if (uploaded.error) adminError(returnPath, uploaded.error);
    photoUrl = uploaded.url;
  }

  const { error } = await supabase.from("daily_reports").upsert(
    {
      hotel_booking_id: bookingId,
      report_date: reportDate,
      note,
      photo_url: photoUrl,
    },
    { onConflict: "hotel_booking_id,report_date" },
  );

  if (error) adminError(returnPath, "Gagal menyimpan laporan harian.");

  if (booking.user_id) {
    await supabase.from("notifications").insert({
      user_id: booking.user_id,
      audience: "user",
      title: "Laporan harian baru",
      body: `Update untuk ${booking.booking_number} sudah tersedia.`,
      link: `/akun/hotel/${bookingId}`,
    });
  }

  revalidatePath(returnPath);
  revalidatePath(`/akun/hotel/${bookingId}`);
  adminOk(returnPath, "laporan-ditambahkan");
}

const roomTypeSchema = z.object({
  name: z.string().trim().min(2, "Nama kamar wajib diisi."),
  species: z.string().trim().min(1),
  size_label: z.string().trim().optional(),
  capacity: z.coerce.number().int().min(1).max(10),
  price_per_night: z.coerce.number().min(0),
  description: z.string().trim().optional(),
  facilities: z.string().trim().optional(),
});

export async function saveRoomTypeAction(formData: FormData): Promise<void> {
  const id = String(formData.get("id") ?? "").trim();
  const returnPath = "/admin/hotel/kamar";
  const supabase = await requireAdminAction("hotel", returnPath);

  const parsed = roomTypeSchema.safeParse({
    name: formData.get("name"),
    species: formData.get("species"),
    size_label: formData.get("size_label"),
    capacity: formData.get("capacity"),
    price_per_night: formData.get("price_per_night"),
    description: formData.get("description"),
    facilities: formData.get("facilities"),
  });
  if (!parsed.success) adminError(returnPath, parsed.error.issues[0]?.message ?? "Data kamar tidak valid.");

  const payload = {
    name: parsed.data.name,
    slug: slugify(parsed.data.name),
    species: parsed.data.species,
    size_label: parsed.data.size_label || null,
    capacity: parsed.data.capacity,
    price_per_night: parsed.data.price_per_night,
    description: parsed.data.description || null,
    facilities: (parsed.data.facilities ?? "")
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean),
  };

  if (id) {
    const { error } = await supabase.from("room_types").update(payload).eq("id", id);
    if (error) adminError(returnPath, "Gagal memperbarui tipe kamar.");
  } else {
    const { error } = await supabase.from("room_types").insert(payload);
    if (error) adminError(returnPath, error.code === "23505" ? "Slug kamar sudah ada." : "Gagal menambah kamar.");
  }

  revalidatePath("/hotel");
  revalidatePath(returnPath);
  adminOk(returnPath, id ? "kamar-diperbarui" : "kamar-ditambahkan");
}

export async function addRoomAction(formData: FormData): Promise<void> {
  const roomTypeId = String(formData.get("room_type_id") ?? "");
  const code = String(formData.get("code") ?? "").trim().toUpperCase();
  const returnPath = "/admin/hotel/kamar";
  const supabase = await requireAdminAction("hotel", returnPath);
  if (!code) adminError(returnPath, "Kode kamar wajib diisi.");

  const { error } = await supabase.from("rooms").insert({ room_type_id: roomTypeId, code });
  if (error) adminError(returnPath, error.code === "23505" ? "Kode kamar sudah ada." : "Gagal menambah kamar.");
  revalidatePath(returnPath);
  adminOk(returnPath, "unit-kamar-ditambahkan");
}

export async function toggleRoomTypeAction(formData: FormData): Promise<void> {
  const id = String(formData.get("id") ?? "");
  const active = formData.get("active") === "1";
  const returnPath = "/admin/hotel/kamar";
  const supabase = await requireAdminAction("hotel", returnPath);
  await supabase.from("room_types").update({ is_active: active }).eq("id", id);
  revalidatePath("/hotel");
  revalidatePath(returnPath);
  adminOk(returnPath, active ? "kamar-diaktifkan" : "kamar-disembunyikan");
}
