"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";

import { getAuthContext } from "@/lib/auth";
import { isSupabaseConfigured } from "@/lib/env";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { uploadPrivateDocument } from "@/lib/storage";
import { safeNextPath } from "@/lib/utils";

export type AdoptionApplicationState = { error?: string } | null;

export async function toggleFavoriteAction(formData: FormData): Promise<void> {
  const petId = String(formData.get("pet_id") ?? "");
  const returnTo = safeNextPath(formData.get("return_to") as string | null, "/adopsi");
  const auth = await getAuthContext();

  if (!auth.user) {
    redirect(`/masuk?next=${encodeURIComponent(returnTo)}`);
  }

  const supabase = createSupabaseAdminClient();
  if (!supabase) redirect(returnTo);

  const { data: existing } = await supabase
    .from("adoption_favorites")
    .select("adoptable_pet_id")
    .eq("user_id", auth.user.id)
    .eq("adoptable_pet_id", petId)
    .maybeSingle();

  if (existing) {
    await supabase
      .from("adoption_favorites")
      .delete()
      .eq("user_id", auth.user.id)
      .eq("adoptable_pet_id", petId);
  } else {
    await supabase
      .from("adoption_favorites")
      .insert({ user_id: auth.user.id, adoptable_pet_id: petId });
  }

  revalidatePath(returnTo);
  redirect(returnTo);
}

const applicationSchema = z.object({
  full_name: z.string().trim().min(2, "Nama lengkap wajib diisi."),
  phone: z.string().trim().min(8, "Nomor HP wajib diisi."),
  address: z.string().trim().min(10, "Alamat lengkap minimal 10 karakter."),
  housing_type: z.string().trim().min(2, "Tipe tempat tinggal wajib diisi."),
  other_pets: z.string().trim().max(300).optional(),
  experience: z.string().trim().min(10, "Ceritakan pengalamanmu minimal 10 karakter."),
  reason: z.string().trim().min(10, "Alasan adopsi minimal 10 karakter."),
});

export async function submitAdoptionApplicationAction(
  _prev: AdoptionApplicationState,
  formData: FormData,
): Promise<AdoptionApplicationState> {
  if (!isSupabaseConfigured()) return { error: "Supabase belum dikonfigurasi." };

  const auth = await getAuthContext();
  if (!auth.user) return { error: "Silakan masuk untuk mengajukan adopsi." };

  const supabase = createSupabaseAdminClient();
  if (!supabase) return { error: "SUPABASE_SERVICE_ROLE_KEY belum diisi." };

  const slug = String(formData.get("slug") ?? "");
  const parsed = applicationSchema.safeParse({
    full_name: formData.get("full_name"),
    phone: formData.get("phone"),
    address: formData.get("address"),
    housing_type: formData.get("housing_type"),
    other_pets: formData.get("other_pets"),
    experience: formData.get("experience"),
    reason: formData.get("reason"),
  });

  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Lengkapi formulir." };
  if (formData.get("terms") !== "on") return { error: "Setujui pernyataan adopsi terlebih dahulu." };

  const { data: pet } = await supabase
    .from("adoptable_pets")
    .select("id, name, status, slug")
    .eq("slug", slug)
    .maybeSingle();

  if (!pet) return { error: "Hewan tidak ditemukan." };
  if (pet.status === "adopted") return { error: "Hewan ini sudah menemukan rumah." };

  const { data: existing } = await supabase
    .from("adoption_applications")
    .select("id, status")
    .eq("user_id", auth.user.id)
    .eq("adoptable_pet_id", pet.id)
    .in("status", ["submitted", "reviewing", "interview", "approved"])
    .maybeSingle();

  if (existing) {
    return { error: "Kamu sudah memiliki pengajuan aktif untuk hewan ini. Cek di halaman akun." };
  }

  let idCardPath: string | null = null;
  const idCard = formData.get("id_card");
  if (idCard instanceof File && idCard.size > 0) {
    const uploaded = await uploadPrivateDocument(
      supabase,
      "documents",
      `${auth.user.id}/adoption`,
      idCard,
    );
    if (uploaded.error) return { error: uploaded.error };
    idCardPath = uploaded.path;
  } else {
    return { error: "Unggah foto KTP/identitas (JPG/PNG/PDF) untuk verifikasi." };
  }

  const applicationNumber = `AD-${new Date().toISOString().slice(2, 10).replace(/-/g, "")}-${crypto.randomUUID().slice(0, 6).toUpperCase()}`;

  const { error } = await supabase.from("adoption_applications").insert({
    application_number: applicationNumber,
    adoptable_pet_id: pet.id,
    user_id: auth.user.id,
    ...parsed.data,
    other_pets: parsed.data.other_pets || null,
    has_children: formData.get("has_children") === "on",
    id_card_url: idCardPath,
    status: "submitted",
  });

  if (error) {
    console.error("submitAdoptionApplication", error.message);
    return { error: "Pengajuan gagal dikirim. Coba lagi." };
  }

  await supabase.from("notifications").insert([
    {
      user_id: auth.user.id,
      audience: "user",
      title: "Pengajuan adopsi diterima",
      body: `Pengajuan untuk ${pet.name} sedang ditinjau tim adopsi.`,
      link: "/akun/adopsi",
    },
    {
      audience: "admin",
      title: "Pengajuan adopsi baru",
      body: `${pet.name} · ${parsed.data.full_name}`,
      link: "/admin/adopsi",
    },
  ]);

  revalidatePath("/akun/adopsi");
  revalidatePath(`/adopsi/${pet.slug}`);
  redirect("/akun/adopsi?status=pengajuan-diajukan");
}
