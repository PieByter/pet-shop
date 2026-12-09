"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { adminError, adminOk, requireAdminAction } from "@/lib/admin-actions";

const voucherSchema = z.object({
  code: z.string().trim().min(3, "Kode voucher minimal 3 karakter.").max(30),
  description: z.string().trim().max(300).optional(),
  discount_type: z.enum(["percent", "fixed"]),
  discount_value: z.coerce.number().min(1, "Nilai diskon wajib diisi."),
  min_spend: z.coerce.number().min(0),
  max_discount: z.coerce.number().min(0).optional(),
  usage_limit: z.coerce.number().int().min(0).optional(),
  starts_at: z.string().optional(),
  ends_at: z.string().optional(),
});

export async function saveVoucherAction(formData: FormData): Promise<void> {
  const id = String(formData.get("id") ?? "").trim();
  const returnPath = "/admin/voucher";
  const supabase = await requireAdminAction("vouchers", returnPath);

  const parsed = voucherSchema.safeParse({
    code: formData.get("code"),
    description: formData.get("description"),
    discount_type: formData.get("discount_type"),
    discount_value: formData.get("discount_value"),
    min_spend: formData.get("min_spend"),
    max_discount: formData.get("max_discount") || undefined,
    usage_limit: formData.get("usage_limit") || undefined,
    starts_at: formData.get("starts_at") || undefined,
    ends_at: formData.get("ends_at") || undefined,
  });

  if (!parsed.success) adminError(returnPath, parsed.error.issues[0]?.message ?? "Data voucher tidak valid.");

  const code = parsed.data.code.toUpperCase().replace(/\s+/g, "");
  if (parsed.data.discount_type === "percent" && parsed.data.discount_value > 100) {
    adminError(returnPath, "Diskon persen maksimal 100.");
  }

  const payload = {
    code,
    description: parsed.data.description || null,
    discount_type: parsed.data.discount_type,
    discount_value: parsed.data.discount_value,
    min_spend: parsed.data.min_spend,
    max_discount: parsed.data.max_discount ?? null,
    usage_limit: parsed.data.usage_limit ?? null,
    starts_at: parsed.data.starts_at
      ? new Date(`${parsed.data.starts_at}T00:00:00+07:00`).toISOString()
      : new Date().toISOString(),
    ends_at: parsed.data.ends_at
      ? new Date(`${parsed.data.ends_at}T23:59:59+07:00`).toISOString()
      : null,
  };

  if (id) {
    const { error } = await supabase.from("vouchers").update(payload).eq("id", id);
    if (error) adminError(returnPath, "Gagal memperbarui voucher.");
  } else {
    const { error } = await supabase.from("vouchers").insert(payload);
    if (error) adminError(returnPath, error.code === "23505" ? "Kode voucher sudah ada." : "Gagal membuat voucher.");
  }

  revalidatePath(returnPath);
  adminOk(returnPath, id ? "voucher-diperbarui" : "voucher-ditambahkan");
}

export async function toggleVoucherAction(formData: FormData): Promise<void> {
  const id = String(formData.get("id") ?? "");
  const active = formData.get("active") === "1";
  const returnPath = "/admin/voucher";
  const supabase = await requireAdminAction("vouchers", returnPath);
  await supabase.from("vouchers").update({ is_active: active }).eq("id", id);
  revalidatePath(returnPath);
  adminOk(returnPath, active ? "voucher-diaktifkan" : "voucher-disembunyikan");
}
