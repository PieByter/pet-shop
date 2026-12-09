"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { z } from "zod";

import { getAuthContext } from "@/lib/auth";
import { isSupabaseConfigured, MIDTRANS_SERVER_KEY } from "@/lib/env";
import { createMidtransSnap } from "@/lib/payments";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { Payment } from "@/lib/types";

function redirectError(path: string, message: string): never {
  redirect(`${path}?error=${encodeURIComponent(message)}`);
}

function redirectOk(path: string, message = "saved"): never {
  redirect(`${path}?status=${encodeURIComponent(message)}`);
}

async function requireActionUser() {
  const auth = await getAuthContext();
  if (!auth.user) redirect("/masuk?next=%2Fakun");
  return auth;
}

const petSchema = z.object({
  name: z.string().trim().min(1, "Nama hewan wajib diisi.").max(60),
  species: z.enum(["kucing", "anjing", "hewan_kecil", "ikan", "burung"]),
  breed: z.string().trim().max(80).optional().default(""),
  age_years: z.coerce.number().min(0).max(50).nullable().optional(),
  weight_kg: z.coerce.number().min(0).max(200).nullable().optional(),
  allergies: z.string().trim().max(500).optional().default(""),
  notes: z.string().trim().max(1000).optional().default(""),
});

function parseOptionalNumber(value: FormDataEntryValue | null): number | null {
  if (!value || String(value).trim() === "") return null;
  const numeric = Number(value);
  return Number.isFinite(numeric) ? numeric : null;
}

export async function createPetAction(formData: FormData): Promise<void> {
  const auth = await requireActionUser();
  if (!isSupabaseConfigured()) redirectError("/akun/hewan", "Supabase belum dikonfigurasi.");

  const parsed = petSchema.safeParse({
    name: formData.get("name"),
    species: formData.get("species"),
    breed: formData.get("breed"),
    age_years: parseOptionalNumber(formData.get("age_years")),
    weight_kg: parseOptionalNumber(formData.get("weight_kg")),
    allergies: formData.get("allergies"),
    notes: formData.get("notes"),
  });

  if (!parsed.success) {
    redirectError("/akun/hewan", parsed.error.issues[0]?.message ?? "Data hewan tidak valid.");
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) redirectError("/akun/hewan", "Koneksi database belum siap.");

  const { error } = await supabase.from("pets").insert({
    user_id: auth.user!.id,
    ...parsed.data,
    breed: parsed.data.breed || null,
    allergies: parsed.data.allergies || null,
    notes: parsed.data.notes || null,
  });

  if (error) redirectError("/akun/hewan", "Gagal menyimpan profil hewan.");
  revalidatePath("/akun/hewan");
  revalidatePath("/akun");
  redirectOk("/akun/hewan", "hewan-ditambahkan");
}

export async function updatePetAction(formData: FormData): Promise<void> {
  const auth = await requireActionUser();
  const id = String(formData.get("id") ?? "");
  if (!id) redirectError("/akun/hewan", "Data hewan tidak ditemukan.");

  const parsed = petSchema.safeParse({
    name: formData.get("name"),
    species: formData.get("species"),
    breed: formData.get("breed"),
    age_years: parseOptionalNumber(formData.get("age_years")),
    weight_kg: parseOptionalNumber(formData.get("weight_kg")),
    allergies: formData.get("allergies"),
    notes: formData.get("notes"),
  });

  if (!parsed.success) {
    redirectError("/akun/hewan", parsed.error.issues[0]?.message ?? "Data hewan tidak valid.");
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) redirectError("/akun/hewan", "Koneksi database belum siap.");

  const { error } = await supabase
    .from("pets")
    .update({
      ...parsed.data,
      breed: parsed.data.breed || null,
      allergies: parsed.data.allergies || null,
      notes: parsed.data.notes || null,
    })
    .eq("id", id)
    .eq("user_id", auth.user!.id);

  if (error) redirectError("/akun/hewan", "Gagal memperbarui profil hewan.");
  revalidatePath("/akun/hewan");
  revalidatePath("/akun");
  redirectOk("/akun/hewan", "hewan-diperbarui");
}

export async function deletePetAction(formData: FormData): Promise<void> {
  const auth = await requireActionUser();
  const id = String(formData.get("id") ?? "");
  if (!id) redirectError("/akun/hewan", "Data hewan tidak ditemukan.");

  const supabase = await createSupabaseServerClient();
  if (!supabase) redirectError("/akun/hewan", "Koneksi database belum siap.");
  const { error } = await supabase.from("pets").delete().eq("id", id).eq("user_id", auth.user!.id);
  if (error) redirectError("/akun/hewan", "Hewan masih terhubung dengan riwayat reservasi.");
  revalidatePath("/akun/hewan");
  redirectOk("/akun/hewan", "hewan-dihapus");
}

const addressSchema = z.object({
  label: z.string().trim().min(1, "Label alamat wajib diisi.").max(30),
  recipient_name: z.string().trim().min(2, "Nama penerima wajib diisi."),
  phone: z.string().trim().min(8, "Nomor HP wajib diisi."),
  address_line: z.string().trim().min(8, "Alamat lengkap minimal 8 karakter."),
  city: z.string().trim().min(2, "Kota wajib diisi."),
  province: z.string().trim().min(2, "Provinsi wajib diisi."),
  postal_code: z.string().trim().min(4, "Kode pos wajib diisi."),
  is_default: z.boolean().optional().default(false),
});

export async function saveAddressAction(formData: FormData): Promise<void> {
  const auth = await requireActionUser();
  const id = String(formData.get("id") ?? "").trim();
  const parsed = addressSchema.safeParse({
    label: formData.get("label"),
    recipient_name: formData.get("recipient_name"),
    phone: formData.get("phone"),
    address_line: formData.get("address_line"),
    city: formData.get("city"),
    province: formData.get("province"),
    postal_code: formData.get("postal_code"),
    is_default: formData.get("is_default") === "on",
  });

  if (!parsed.success) {
    redirectError("/akun/alamat", parsed.error.issues[0]?.message ?? "Alamat tidak valid.");
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) redirectError("/akun/alamat", "Koneksi database belum siap.");

  if (parsed.data.is_default) {
    await supabase.from("addresses").update({ is_default: false }).eq("user_id", auth.user!.id);
  }

  if (id) {
    const { error } = await supabase
      .from("addresses")
      .update(parsed.data)
      .eq("id", id)
      .eq("user_id", auth.user!.id);
    if (error) redirectError("/akun/alamat", "Gagal memperbarui alamat.");
  } else {
    const { error } = await supabase.from("addresses").insert({
      ...parsed.data,
      user_id: auth.user!.id,
    });
    if (error) redirectError("/akun/alamat", "Gagal menambahkan alamat.");
  }

  revalidatePath("/akun/alamat");
  revalidatePath("/checkout");
  redirectOk("/akun/alamat", id ? "alamat-diperbarui" : "alamat-ditambahkan");
}

export async function deleteAddressAction(formData: FormData): Promise<void> {
  const auth = await requireActionUser();
  const id = String(formData.get("id") ?? "");
  const supabase = await createSupabaseServerClient();
  if (!supabase) redirectError("/akun/alamat", "Koneksi database belum siap.");
  await supabase.from("addresses").delete().eq("id", id).eq("user_id", auth.user!.id);
  revalidatePath("/akun/alamat");
  redirectOk("/akun/alamat", "alamat-dihapus");
}

export async function setDefaultAddressAction(formData: FormData): Promise<void> {
  const auth = await requireActionUser();
  const id = String(formData.get("id") ?? "");
  const supabase = await createSupabaseServerClient();
  if (!supabase) redirectError("/akun/alamat", "Koneksi database belum siap.");
  await supabase.from("addresses").update({ is_default: false }).eq("user_id", auth.user!.id);
  await supabase.from("addresses").update({ is_default: true }).eq("id", id).eq("user_id", auth.user!.id);
  revalidatePath("/akun/alamat");
  redirectOk("/akun/alamat", "alamat-utama");
}

export async function updateProfileAction(formData: FormData): Promise<void> {
  const auth = await requireActionUser();
  const fullName = String(formData.get("full_name") ?? "").trim();
  const phone = String(formData.get("phone") ?? "").trim();
  if (fullName.length < 2) redirectError("/akun/profil", "Nama minimal 2 karakter.");

  const supabase = await createSupabaseServerClient();
  if (!supabase) redirectError("/akun/profil", "Koneksi database belum siap.");

  const { error } = await supabase
    .from("profiles")
    .update({ full_name: fullName, phone: phone || null })
    .eq("id", auth.user!.id);

  if (error) redirectError("/akun/profil", "Gagal memperbarui profil.");
  revalidatePath("/", "layout");
  redirectOk("/akun/profil", "profil-diperbarui");
}

export async function signAdoptionAgreementAction(formData: FormData): Promise<void> {
  const auth = await requireActionUser();
  const applicationId = String(formData.get("application_id") ?? "");
  const signedName = String(formData.get("signed_name") ?? "").trim();
  const agreed = formData.get("agree") === "on";

  if (!applicationId) redirectError("/akun/adopsi", "Pengajuan tidak ditemukan.");
  if (!agreed) redirectError(`/akun/adopsi/${applicationId}`, "Centang persetujuan perjanjian terlebih dahulu.");
  if (signedName.length < 2) redirectError(`/akun/adopsi/${applicationId}`, "Tulis nama lengkap sebagai tanda tangan.");

  const supabase = createSupabaseAdminClient();
  if (!supabase) redirectError(`/akun/adopsi/${applicationId}`, "Koneksi database belum siap.");

  const { data: application } = await supabase
    .from("adoption_applications")
    .select("id, application_number, user_id, status, adoptable_pet:adoptable_pets(name, adoption_fee)")
    .eq("id", applicationId)
    .eq("user_id", auth.user!.id)
    .maybeSingle();

  if (!application) redirectError("/akun/adopsi", "Pengajuan tidak ditemukan.");
  if (application.status !== "approved") {
    redirectError(`/akun/adopsi/${applicationId}`, "Perjanjian bisa ditandatangani setelah pengajuan disetujui.");
  }

  const fee = Number(
    (application.adoptable_pet as { adoption_fee?: number } | null)?.adoption_fee ?? 0,
  );
  if (fee > 0) {
    const { data: paidPayment } = await supabase
      .from("payments")
      .select("id")
      .eq("reference_type", "adoption")
      .eq("reference_id", applicationId)
      .eq("status", "paid")
      .maybeSingle();
    if (!paidPayment) {
      redirectError(`/akun/adopsi/${applicationId}`, "Selesaikan biaya adopsi sebelum menandatangani perjanjian.");
    }
  }

  const headerList = await headers();
  const ip = headerList.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  const agreementNumber = `AG-${new Date().toISOString().slice(2, 10).replace(/-/g, "")}-${applicationId.slice(0, 6).toUpperCase()}`;
  const petName = (application.adoptable_pet as { name?: string } | null)?.name ?? "hewan";
  const agreementContent = [
    "PERJANJIAN ADOPSI HEWAN PAWNESIA",
    `Nomor: ${agreementNumber}`,
    `Adopter: ${signedName}`,
    `Hewan: ${petName}`,
    "",
    "Adopter berkomitmen memberikan makanan, air bersih, tempat tinggal aman, perawatan kesehatan, serta vaksinasi dan sterilisasi sesuai anjuran dokter hewan.",
    "Adopter tidak akan menjual, memperdagangkan, membuang, atau menelantarkan hewan ini.",
    "Adopter bersedia menerima follow-up kondisi hewan pada 1 minggu dan 1 bulan setelah serah terima.",
    "Jika adopter tidak lagi mampu merawat, hewan harus dikembalikan kepada Pawnesia, bukan diserahkan kepada pihak lain tanpa persetujuan.",
    "Perjanjian ini dibuat secara digital dan sah berdasarkan persetujuan adopter di atas.",
  ].join("\n");

  const { error } = await supabase.from("adoption_agreements").upsert(
    {
      application_id: applicationId,
      agreement_number: agreementNumber,
      content: agreementContent,
      signed_name: signedName,
      signed_at: new Date().toISOString(),
      signature_ip: ip,
    },
    { onConflict: "application_id" },
  );

  if (error) redirectError(`/akun/adopsi/${applicationId}`, "Gagal menyimpan perjanjian.");
  await supabase
    .from("adoption_applications")
    .update({ status: "approved", admin_notes: "Perjanjian ditandatangani, menunggu serah terima." })
    .eq("id", applicationId);

  revalidatePath(`/akun/adopsi/${applicationId}`);
  redirectOk(`/akun/adopsi/${applicationId}`, "perjanjian-ditandatangani");
}

export async function createAdoptionPaymentAction(formData: FormData): Promise<void> {
  const auth = await requireActionUser();
  const applicationId = String(formData.get("application_id") ?? "");
  if (!applicationId) redirectError("/akun/adopsi", "Pengajuan tidak ditemukan.");

  const supabase = createSupabaseAdminClient();
  if (!supabase) redirectError(`/akun/adopsi/${applicationId}`, "Koneksi database belum siap.");

  const { data: application } = await supabase
    .from("adoption_applications")
    .select("id, application_number, user_id, status, pet:adoptable_pets(adoption_fee)")
    .eq("id", applicationId)
    .eq("user_id", auth.user!.id)
    .maybeSingle();

  if (!application) redirectError("/akun/adopsi", "Pengajuan tidak ditemukan.");
  const fee = Number((application.pet as { adoption_fee?: number } | null)?.adoption_fee ?? 0);
  if (fee <= 0) redirectError(`/akun/adopsi/${applicationId}`, "Pengajuan ini tidak memiliki biaya adopsi.");

  const { data: existing } = await supabase
    .from("payments")
    .select("*")
    .eq("reference_type", "adoption")
    .eq("reference_id", applicationId)
    .eq("status", "paid")
    .maybeSingle();

  if (existing) redirectOk(`/akun/adopsi/${applicationId}`, "biaya-sudah-dibayar");

  const { data: payment, error } = await supabase
    .from("payments")
    .insert({
      reference_type: "adoption",
      reference_id: applicationId,
      reference_number: application.application_number,
      user_id: auth.user!.id,
      provider: MIDTRANS_SERVER_KEY ? "midtrans" : "demo",
      status: "pending",
      amount: fee,
      method: "Biaya adopsi",
    })
    .select("*")
    .single();

  if (error || !payment) redirectError(`/akun/adopsi/${applicationId}`, "Gagal membuat tagihan adopsi.");

  if (MIDTRANS_SERVER_KEY) {
    await createMidtransSnap(supabase, payment as Payment);
  }

  revalidatePath(`/akun/adopsi/${applicationId}`);
  redirect(`/pembayaran/${application.application_number}`);
}

export async function cancelOrderAction(formData: FormData): Promise<void> {
  const auth = await requireActionUser();
  const orderNumber = String(formData.get("order_number") ?? "");
  const supabase = createSupabaseAdminClient();
  if (!supabase) redirectError(`/pesanan/${orderNumber}`, "Koneksi database belum siap.");

  const { data: order } = await supabase
    .from("orders")
    .select("id, status, user_id")
    .eq("order_number", orderNumber)
    .eq("user_id", auth.user!.id)
    .maybeSingle();

  if (!order) redirectError("/akun/pesanan", "Pesanan tidak ditemukan.");
  if (order.status !== "pending_payment") {
    redirectError(`/pesanan/${orderNumber}`, "Pesanan ini tidak bisa dibatalkan otomatis. Hubungi tim kami.");
  }

  const { error } = await supabase.rpc("cancel_order", {
    p_order_number: orderNumber,
    p_user_id: auth.user!.id,
  });

  if (error) {
    console.error("cancel_order", error.message);
    redirectError(`/pesanan/${orderNumber}`, "Gagal membatalkan pesanan.");
  }

  revalidatePath("/", "layout");
  revalidatePath("/akun/pesanan");
  redirect(`/pesanan/${orderNumber}?batal=1`);
}

export async function submitProductReviewAction(formData: FormData): Promise<void> {  const auth = await requireActionUser();
  const orderNumber = String(formData.get("order_number") ?? "");
  const productId = String(formData.get("product_id") ?? "");
  const rating = Number(formData.get("rating") ?? 0);
  const comment = String(formData.get("comment") ?? "").trim().slice(0, 1000);

  if (!productId || rating < 1 || rating > 5) {
    redirectError(`/pesanan/${orderNumber}`, "Pilih rating 1–5 terlebih dahulu.");
  }

  const supabase = createSupabaseAdminClient();
  if (!supabase) redirectError(`/pesanan/${orderNumber}`, "Koneksi database belum siap.");

  const { data: order } = await supabase
    .from("orders")
    .select("id, user_id, status")
    .eq("order_number", orderNumber)
    .eq("user_id", auth.user!.id)
    .maybeSingle();

  if (!order) redirectError("/akun/pesanan", "Pesanan tidak ditemukan.");
  if (order.status !== "completed") {
    redirectError(`/pesanan/${orderNumber}`, "Ulasan bisa ditulis setelah pesanan selesai.");
  }

  const { data: items } = await supabase
    .from("order_items")
    .select("variant_id")
    .eq("order_id", order.id)
    .not("variant_id", "is", null);

  const variantIds = (items ?? []).map((item) => item.variant_id as string);
  const { data: variants } = await supabase
    .from("product_variants")
    .select("product_id")
    .in("id", variantIds);
  const purchased = (variants ?? []).some((variant) => variant.product_id === productId);
  if (!purchased) redirectError(`/pesanan/${orderNumber}`, "Produk ini tidak ada dalam pesanan.");

  const { data: product } = await supabase
    .from("products")
    .select("slug")
    .eq("id", productId)
    .maybeSingle();

  const { error } = await supabase.from("reviews").insert({
    user_id: auth.user!.id,
    order_id: order.id,
    product_id: productId,
    rating,
    comment: comment || null,
    reviewer_name: auth.profile?.full_name ?? "Pelanggan",
    is_published: true,
  });

  if (error) {
    if (error.code === "23505") {
      redirectError(`/pesanan/${orderNumber}`, "Kamu sudah pernah mengulas produk ini.");
    }
    console.error("submitReview", error.message);
    redirectError(`/pesanan/${orderNumber}`, "Gagal menyimpan ulasan.");
  }

  if (product?.slug) revalidatePath(`/produk/${product.slug}`);
  revalidatePath(`/pesanan/${orderNumber}`);
  redirect(`/pesanan/${orderNumber}?ulasan=terkirim#ulasan`);
}

export async function markNotificationReadAction(formData: FormData): Promise<void> {
  const auth = await requireActionUser();
  const id = String(formData.get("id") ?? "");
  const returnTo = String(formData.get("return_to") ?? "/akun/notifikasi");
  const supabase = await createSupabaseServerClient();
  if (!supabase || !id) redirect(returnTo);
  await supabase
    .from("notifications")
    .update({ is_read: true })
    .eq("id", id)
    .eq("user_id", auth.user!.id);
  revalidatePath("/akun/notifikasi");
  redirect(returnTo);
}

export async function markAllNotificationsReadAction(): Promise<void> {
  const auth = await requireActionUser();
  const supabase = await createSupabaseServerClient();
  if (!supabase) redirect("/akun/notifikasi");
  await supabase
    .from("notifications")
    .update({ is_read: true })
    .eq("user_id", auth.user!.id)
    .eq("is_read", false);
  revalidatePath("/akun/notifikasi");
  redirect("/akun/notifikasi");
}
