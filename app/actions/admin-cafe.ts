"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { adminError, adminOk, requireAdminAction } from "@/lib/admin-actions";
import { uploadPublicImage } from "@/lib/storage";
import { slugify } from "@/lib/utils";

const menuSchema = z.object({
  name: z.string().trim().min(2, "Nama menu wajib diisi."),
  category: z.enum(["makanan", "minuman", "camilan_hewan"]),
  price: z.coerce.number().min(0),
  description: z.string().trim().max(500).optional(),
});

export async function saveMenuItemAction(formData: FormData): Promise<void> {
  const id = String(formData.get("id") ?? "").trim();
  const returnPath = "/admin/kafe";
  const supabase = await requireAdminAction("cafe", returnPath);

  const parsed = menuSchema.safeParse({
    name: formData.get("name"),
    category: formData.get("category"),
    price: formData.get("price"),
    description: formData.get("description"),
  });
  if (!parsed.success) adminError(returnPath, parsed.error.issues[0]?.message ?? "Data menu tidak valid.");

  let imageUrl: string | null = String(formData.get("image_url") ?? "").trim() || null;
  const imageFile = formData.get("image_file");
  if (imageFile instanceof File && imageFile.size > 0) {
    const uploaded = await uploadPublicImage(supabase, "cafe", imageFile);
    if (uploaded.error) adminError(returnPath, uploaded.error);
    imageUrl = uploaded.url;
  }

  const allergens = String(formData.get("allergens") ?? "")
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);

  const payload = {
    name: parsed.data.name,
    slug: slugify(parsed.data.name),
    category: parsed.data.category,
    price: parsed.data.price,
    description: parsed.data.description || null,
    allergens,
    image_url: imageUrl,
    is_active: formData.get("is_active") !== "off",
    is_featured: formData.get("is_featured") === "on",
  };

  if (id) {
    const { error } = await supabase.from("menu_items").update(payload).eq("id", id);
    if (error) adminError(returnPath, "Gagal memperbarui menu.");
  } else {
    const { error } = await supabase.from("menu_items").insert(payload);
    if (error) adminError(returnPath, error.code === "23505" ? "Nama menu sudah ada." : "Gagal menambah menu.");
  }

  revalidatePath("/kafe");
  revalidatePath(returnPath);
  adminOk(returnPath, id ? "menu-diperbarui" : "menu-ditambahkan");
}

export async function toggleMenuItemAction(formData: FormData): Promise<void> {
  const id = String(formData.get("id") ?? "");
  const active = formData.get("active") === "1";
  const returnPath = "/admin/kafe";
  const supabase = await requireAdminAction("cafe", returnPath);
  await supabase.from("menu_items").update({ is_active: active }).eq("id", id);
  revalidatePath("/kafe");
  revalidatePath(returnPath);
  adminOk(returnPath, active ? "menu-diaktifkan" : "menu-disembunyikan");
}

export async function updateCafeReservationAction(formData: FormData): Promise<void> {
  const id = String(formData.get("id") ?? "");
  const status = String(formData.get("status") ?? "");
  const returnPath = "/admin/kafe";
  const supabase = await requireAdminAction("cafe", returnPath);

  const allowed = ["pending", "confirmed", "checked_in", "completed", "cancelled"];
  if (!allowed.includes(status)) adminError(returnPath, "Status reservasi tidak valid.");

  const { data: reservation } = await supabase
    .from("cafe_reservations")
    .select("id, reservation_number, user_id, name")
    .eq("id", id)
    .maybeSingle();
  if (!reservation) adminError(returnPath, "Reservasi tidak ditemukan.");

  await supabase.from("cafe_reservations").update({ status }).eq("id", id);

  if (reservation.user_id) {
    const labels: Record<string, string> = {
      confirmed: "Reservasi kafe-mu terkonfirmasi. Sampai jumpa!",
      checked_in: "Check-in cafe berhasil. Nikmati waktumu!",
      completed: "Terima kasih sudah berkunjung ke Pawnesia Cafe.",
      cancelled: "Reservasi cafe dibatalkan.",
    };
    if (labels[status]) {
      await supabase.from("notifications").insert({
        user_id: reservation.user_id,
        audience: "user",
        title: `Reservasi cafe ${reservation.reservation_number}`,
        body: labels[status],
        link: "/akun/kafe",
      });
    }
  }

  revalidatePath(returnPath);
  adminOk(returnPath, "reservasi-diperbarui");
}

export async function updateCafeOrderStatusAction(formData: FormData): Promise<void> {
  const id = String(formData.get("id") ?? "");
  const status = String(formData.get("status") ?? "");
  const returnPath = "/admin/kafe/pesanan";
  const supabase = await requireAdminAction("cafe", returnPath);

  const allowed = ["pending", "preparing", "ready", "served", "paid", "cancelled"];
  if (!allowed.includes(status)) adminError(returnPath, "Status pesanan tidak valid.");

  await supabase
    .from("cafe_orders")
    .update({ status, updated_at: new Date().toISOString() })
    .eq("id", id);

  revalidatePath(returnPath);
  revalidatePath("/admin/kafe");
  adminOk(returnPath, `status-${status}`);
}
