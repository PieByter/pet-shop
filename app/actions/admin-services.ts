"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { adminError, adminOk, requireAdminAction } from "@/lib/admin-actions";
import { slugify } from "@/lib/utils";

export async function updateServiceBookingStatusAction(formData: FormData): Promise<void> {
  const id = String(formData.get("id") ?? "");
  const requestedReturn = String(formData.get("return_to") ?? "/admin/layanan");
  const returnPath = requestedReturn.startsWith("/admin/layanan")
    ? requestedReturn
    : "/admin/layanan";
  const supabase = await requireAdminAction("services", returnPath);

  const status = String(formData.get("status") ?? "");
  const allowed = ["pending_payment", "confirmed", "in_progress", "completed", "cancelled"];
  if (!allowed.includes(status)) adminError(returnPath, "Status booking tidak valid.");

  const { data: booking } = await supabase
    .from("service_bookings")
    .select("id, booking_number, user_id, queue_number, started_at")
    .eq("id", id)
    .maybeSingle();
  if (!booking) adminError(returnPath, "Booking tidak ditemukan.");

  const patch: Record<string, unknown> = { status };
  const now = new Date().toISOString();
  if (status === "in_progress") {
    patch.started_at = booking.started_at ?? now;
  }
  if (status === "completed") {
    patch.started_at = booking.started_at ?? now;
    patch.finished_at = now;
  }

  await supabase.from("service_bookings").update(patch).eq("id", id);

  if (booking.user_id) {
    const labels: Record<string, string> = {
      confirmed: "Booking layananmu terkonfirmasi.",
      in_progress: "Layananmu sedang dikerjakan oleh staf kami.",
      completed: "Layanan selesai. Terima kasih!",
      cancelled: "Booking layanan dibatalkan.",
    };
    const queueLabel = booking.queue_number ? `Antrean #${booking.queue_number} · ` : "";
    await supabase.from("notifications").insert({
      user_id: booking.user_id,
      audience: "user",
      title: `Update booking ${booking.booking_number}`,
      body: `${queueLabel}${labels[status] ?? "Status booking diperbarui."}`,
      link: "/akun/layanan",
    });
  }

  revalidatePath("/admin/layanan");
  revalidatePath("/admin/layanan/antrean");
  revalidatePath("/akun/layanan");
  adminOk(returnPath, "status-booking-diperbarui");
}

const serviceSchema = z.object({
  name: z.string().trim().min(2, "Nama layanan wajib diisi."),
  category: z.enum(["grooming", "klinik", "vaksin"]),
  price: z.coerce.number().min(0),
  duration_minutes: z.coerce.number().int().min(15).max(480),
  description: z.string().trim().max(1000).optional(),
});

export async function saveServiceAction(formData: FormData): Promise<void> {
  const id = String(formData.get("id") ?? "").trim();
  const returnPath = "/admin/layanan";
  const supabase = await requireAdminAction("services", returnPath);

  const parsed = serviceSchema.safeParse({
    name: formData.get("name"),
    category: formData.get("category"),
    price: formData.get("price"),
    duration_minutes: formData.get("duration_minutes"),
    description: formData.get("description"),
  });
  if (!parsed.success) adminError(returnPath, parsed.error.issues[0]?.message ?? "Data layanan tidak valid.");

  const species = formData.getAll("species").map(String).filter(Boolean);
  if (species.length === 0) adminError(returnPath, "Pilih jenis hewan yang dilayani.");

  const payload = {
    ...parsed.data,
    slug: slugify(parsed.data.name),
    description: parsed.data.description || null,
    species,
    is_active: formData.get("is_active") !== "off",
  };

  if (id) {
    const { error } = await supabase.from("services").update(payload).eq("id", id);
    if (error) adminError(returnPath, "Gagal memperbarui layanan.");
  } else {
    const { error } = await supabase.from("services").insert(payload);
    if (error) adminError(returnPath, error.code === "23505" ? "Slug layanan sudah ada." : "Gagal menambah layanan.");
  }

  revalidatePath("/layanan");
  revalidatePath(returnPath);
  adminOk(returnPath, id ? "layanan-diperbarui" : "layanan-ditambahkan");
}

export async function toggleServiceAction(formData: FormData): Promise<void> {
  const id = String(formData.get("id") ?? "");
  const active = formData.get("active") === "1";
  const returnPath = "/admin/layanan";
  const supabase = await requireAdminAction("services", returnPath);
  await supabase.from("services").update({ is_active: active }).eq("id", id);
  revalidatePath("/layanan");
  revalidatePath(returnPath);
  adminOk(returnPath, active ? "layanan-diaktifkan" : "layanan-disembunyikan");
}

export async function saveStaffAction(formData: FormData): Promise<void> {
  const id = String(formData.get("id") ?? "").trim();
  const name = String(formData.get("name") ?? "").trim();
  const roleTitle = String(formData.get("role_title") ?? "").trim();
  const bio = String(formData.get("bio") ?? "").trim();
  const returnPath = "/admin/layanan";
  const supabase = await requireAdminAction("services", returnPath);
  if (!name || !roleTitle) adminError(returnPath, "Nama dan jabatan staf wajib diisi.");

  if (id) {
    await supabase.from("staff").update({ name, role_title: roleTitle, bio: bio || null }).eq("id", id);
  } else {
    await supabase.from("staff").insert({ name, role_title: roleTitle, bio: bio || null });
  }
  revalidatePath("/layanan");
  revalidatePath(returnPath);
  adminOk(returnPath, "staf-disimpan");
}

export async function toggleStaffAction(formData: FormData): Promise<void> {
  const id = String(formData.get("id") ?? "");
  const active = formData.get("active") === "1";
  const returnPath = "/admin/layanan";
  const supabase = await requireAdminAction("services", returnPath);
  await supabase.from("staff").update({ is_active: active }).eq("id", id);
  revalidatePath("/layanan");
  revalidatePath(returnPath);
  adminOk(returnPath, active ? "staf-diaktifkan" : "staf-nonaktif");
}
