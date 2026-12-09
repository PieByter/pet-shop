"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { adminError, adminOk, requireAdminAction } from "@/lib/admin-actions";
import { uploadPublicImage } from "@/lib/storage";
import { slugify } from "@/lib/utils";

const petSchema = z.object({
  name: z.string().trim().min(1, "Nama hewan wajib diisi."),
  species: z.enum(["kucing", "anjing", "hewan_kecil", "ikan", "burung"]),
  breed: z.string().trim().optional(),
  age_months: z.coerce.number().int().min(0).max(600),
  sex: z.enum(["jantan", "betina"]),
  size: z.enum(["kecil", "sedang", "besar"]),
  temperament: z.string().trim().max(300).optional(),
  origin: z.string().trim().max(200).optional(),
  description: z.string().trim().max(4000).optional(),
  city: z.string().trim().max(100).optional(),
  adoption_fee: z.coerce.number().min(0),
  status: z.enum(["available", "in_process", "adopted"]),
});

export async function saveAdoptablePetAction(formData: FormData): Promise<void> {
  const id = String(formData.get("id") ?? "").trim();
  const returnPath = "/admin/adopsi/hewan";
  const supabase = await requireAdminAction("adoption", returnPath);

  const parsed = petSchema.safeParse({
    name: formData.get("name"),
    species: formData.get("species"),
    breed: formData.get("breed"),
    age_months: formData.get("age_months"),
    sex: formData.get("sex"),
    size: formData.get("size"),
    temperament: formData.get("temperament"),
    origin: formData.get("origin"),
    description: formData.get("description"),
    city: formData.get("city"),
    adoption_fee: formData.get("adoption_fee"),
    status: formData.get("status"),
  });

  if (!parsed.success) adminError(returnPath, parsed.error.issues[0]?.message ?? "Data hewan tidak valid.");

  let photoUrl: string | null = String(formData.get("photo_url") ?? "").trim() || null;
  const photoFile = formData.get("photo_file");
  if (photoFile instanceof File && photoFile.size > 0) {
    const uploaded = await uploadPublicImage(supabase, "adoption", photoFile);
    if (uploaded.error) adminError(returnPath, uploaded.error);
    photoUrl = uploaded.url;
  }

  let existingPhotos: string[] = [];
  if (id) {
    const { data: existing } = await supabase
      .from("adoptable_pets")
      .select("photos, slug")
      .eq("id", id)
      .maybeSingle();
    existingPhotos = (existing?.photos as string[] | null) ?? [];
  }

  const photos = photoUrl ? [photoUrl] : existingPhotos;
  const payload = {
    ...parsed.data,
    slug: id
      ? slugify(`${parsed.data.name}-${id.slice(0, 4)}`)
      : slugify(parsed.data.name),
    breed: parsed.data.breed || null,
    temperament: parsed.data.temperament || null,
    origin: parsed.data.origin || null,
    description: parsed.data.description || null,
    city: parsed.data.city || null,
    photos,
    vaccinated: formData.get("vaccinated") === "on",
    sterilized: formData.get("sterilized") === "on",
    is_featured: formData.get("is_featured") === "on",
  };

  if (id) {
    const { error } = await supabase.from("adoptable_pets").update(payload).eq("id", id);
    if (error) {
      console.error("saveAdoptablePet", error.message);
      adminError(returnPath, "Gagal memperbarui listing adopsi.");
    }
  } else {
    const { error } = await supabase.from("adoptable_pets").insert(payload);
    if (error) {
      console.error("saveAdoptablePet insert", error.message);
      adminError(returnPath, error.code === "23505" ? "Nama/slug sudah digunakan. Ubah nama hewan." : "Gagal membuat listing.");
    }
  }

  revalidatePath("/adopsi");
  revalidatePath(returnPath);
  adminOk(returnPath, id ? "hewan-diperbarui" : "hewan-ditambahkan");
}

export async function updateApplicationAction(formData: FormData): Promise<void> {
  const id = String(formData.get("id") ?? "");
  const returnPath = `/admin/adopsi/${id}`;
  const supabase = await requireAdminAction("adoption", returnPath);

  const status = String(formData.get("status") ?? "");
  const allowed = ["submitted", "reviewing", "interview", "approved", "rejected", "withdrawn"];
  if (!allowed.includes(status)) adminError(returnPath, "Status pengajuan tidak valid.");

  const adminNotes = String(formData.get("admin_notes") ?? "").trim();
  const rejectionReason = String(formData.get("rejection_reason") ?? "").trim();
  const interviewAtRaw = String(formData.get("interview_at") ?? "").trim();
  const interviewAt = interviewAtRaw
    ? new Date(
        interviewAtRaw.length === 16 ? `${interviewAtRaw}:00+07:00` : interviewAtRaw,
      ).toISOString()
    : null;

  if (status === "rejected" && rejectionReason.length < 3) {
    adminError(returnPath, "Tulis alasan penolakan agar pemohon mendapat kejelasan.");
  }

  const { data: application } = await supabase
    .from("adoption_applications")
    .select("id, application_number, user_id, adoptable_pet_id, pet:adoptable_pets(name)")
    .eq("id", id)
    .maybeSingle();
  if (!application) adminError("/admin/adopsi", "Pengajuan tidak ditemukan.");

  const { error } = await supabase
    .from("adoption_applications")
    .update({
      status,
      admin_notes: adminNotes || null,
      rejection_reason: status === "rejected" ? rejectionReason : null,
      interview_at: status === "interview" ? interviewAt : null,
    })
    .eq("id", id);
  if (error) adminError(returnPath, "Gagal memperbarui pengajuan.");

  const petStatus =
    status === "approved"
      ? "in_process"
      : status === "interview" || status === "reviewing"
        ? "in_process"
        : null;
  if (petStatus) {
    await supabase.from("adoptable_pets").update({ status: petStatus }).eq("id", application.adoptable_pet_id);
  }

  const labels: Record<string, string> = {
    reviewing: "Pengajuanmu sedang ditinjau.",
    interview: "Kamu diundang untuk wawancara. Cek detail jadwal di akun.",
    approved: "Selamat! Pengajuan adopsimu disetujui. Lanjutkan perjanjian digital.",
    rejected: "Pengajuan adopsi belum dapat disetujui. Lihat catatan tim.",
  };

  if (labels[status]) {
    await supabase.from("notifications").insert({
      user_id: application.user_id,
      audience: "user",
      title: `Update adopsi ${application.application_number}`,
      body: labels[status],
      link: `/akun/adopsi/${id}`,
    });
  }

  revalidatePath(returnPath);
  revalidatePath("/admin/adopsi");
  adminOk(returnPath, `status-${status}`);
}

export async function completeAdoptionAction(formData: FormData): Promise<void> {
  const id = String(formData.get("id") ?? "");
  const returnPath = `/admin/adopsi/${id}`;
  const supabase = await requireAdminAction("adoption", returnPath);

  const { data: application } = await supabase
    .from("adoption_applications")
    .select("id, user_id, application_number, status, agreement:adoption_agreements(signed_at)")
    .eq("id", id)
    .maybeSingle();

  if (!application) adminError("/admin/adopsi", "Pengajuan tidak ditemukan.");
  const agreement = application.agreement as { signed_at?: string | null } | null;
  if (!agreement?.signed_at) {
    adminError(returnPath, "Perjanjian adopsi belum ditandatangani oleh adopter.");
  }
  if (application.status !== "approved") {
    adminError(returnPath, "Setujui pengajuan terlebih dahulu sebelum serah terima.");
  }

  const { error } = await supabase.rpc("complete_adoption", { p_application_id: id });
  if (error) {
    console.error("complete_adoption", error.message);
    adminError(returnPath, error.message.includes("AGREEMENT") ? "Perjanjian belum ditandatangani." : "Gagal menyelesaikan adopsi.");
  }

  await supabase.from("notifications").insert({
    user_id: application.user_id,
    audience: "user",
    title: "Selamat! Adopsi selesai",
    body: "Data hewan sudah masuk ke profil hewanmu. Kami akan mengingatkan untuk cek kondisi berkala.",
    link: "/akun/adopsi",
  });

  revalidatePath(returnPath);
  revalidatePath("/admin/adopsi");
  revalidatePath("/adopsi");
  adminOk(returnPath, "adopsi-selesai");
}
