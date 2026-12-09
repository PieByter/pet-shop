import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  CheckCircle2,
  FileSignature,
  FileText,
  HeartHandshake,
  Home,
  MapPin,
  MessageSquare,
  Phone,
  UserRound,
} from "lucide-react";

import {
  completeAdoptionAction,
  updateApplicationAction,
} from "@/app/actions/admin-adoption";
import { AdminFlash, readAdminQuery } from "@/components/admin/flash";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PetVisual } from "@/components/ui/pet-visual";
import { requireAdminAccess } from "@/lib/auth";
import { APPLICATION_STATUS_META, SPECIES_EMOJI } from "@/lib/constants";
import { getAdminApplication } from "@/lib/data/admin";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { getPrivateDocumentUrl } from "@/lib/storage";
import { formatDate, formatDateTime, formatIDR, formatPetAge } from "@/lib/utils";

export const metadata: Metadata = { title: "Detail pengajuan adopsi" };
export const dynamic = "force-dynamic";

function toLocalInput(value: string | null): string {
  if (!value) return "";
  const date = new Date(new Date(value).getTime() + 7 * 60 * 60 * 1000);
  return date.toISOString().slice(0, 16);
}

export default async function AdminApplicationDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requireAdminAccess("adoption");
  const { id } = await params;
  const query = await searchParams;
  const flash = readAdminQuery(query);
  const { application } = await getAdminApplication(id);
  if (!application) notFound();

  const supabase = createSupabaseAdminClient();
  const idCardUrl = supabase
    ? await getPrivateDocumentUrl(supabase, application.id_card_url ?? null)
    : null;

  const status = APPLICATION_STATUS_META[application.status] ?? APPLICATION_STATUS_META.submitted;
  const pet = application.pet;
  const signed = application.agreement?.signed_at;

  return (
    <div className="space-y-5">
      <Link href="/admin/adopsi" className="inline-flex items-center gap-2 text-[0.75rem] font-semibold text-ink-soft hover:text-moss">
        <ArrowLeft className="h-4 w-4" /> Semua pengajuan
      </Link>

      <AdminFlash status={flash.status} error={flash.error} labels={{
        "status-reviewing": "Pengajuan ditandai sedang ditinjau.",
        "status-interview": "Wawancara dijadwalkan.",
        "status-approved": "Pengajuan disetujui.",
        "status-rejected": "Pengajuan ditolak.",
        "adopsi-selesai": "Adopsi selesai. Data hewan masuk ke profil adopter.",
      }} />

      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="eyebrow mb-2">Pengajuan adopsi</p>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-3xl">{pet?.name ?? "Hewan"}</h1>
            <Badge tone={status.tone}>{status.label}</Badge>
            {signed ? <Badge tone="sage">Perjanjian ditandatangani</Badge> : null}
          </div>
          <p className="mt-1 text-sm text-ink-soft">
            {application.application_number} · diajukan {formatDate(application.created_at)}
          </p>
        </div>
        {application.status === "approved" ? (
          <form action={completeAdoptionAction}>
            <input type="hidden" name="id" value={application.id} />
            <Button type="submit" disabled={!signed}>
              <Home className="h-4 w-4" /> Serah terima selesai
            </Button>
          </form>
        ) : null}
      </div>

      <div className="grid gap-4 xl:grid-cols-[1fr_21rem]">
        <div className="space-y-4">
          <div className="rounded-[1.75rem] border border-sand-dark/50 bg-cream-soft p-5">
            <div className="flex flex-col gap-4 sm:flex-row">
              <PetVisual
                name={pet?.name ?? "Adopsi"}
                emoji={SPECIES_EMOJI[pet?.species ?? "kucing"] ?? "🐾"}
                imageUrl={pet?.photos?.[0]}
                className="h-24 w-24 shrink-0 rounded-2xl"
                sizes="96px"
              />
              <div className="flex-1">
                <div className="grid gap-2 sm:grid-cols-2">
                  {[
                    { label: "Ras", value: pet?.breed ?? "—" },
                    { label: "Usia", value: formatPetAge(pet?.age_months) },
                    { label: "Jenis kelamin", value: pet?.sex === "jantan" ? "Jantan" : "Betina" },
                    { label: "Biaya adopsi", value: pet && pet.adoption_fee > 0 ? formatIDR(pet.adoption_fee) : "Gratis" },
                    { label: "Vaksin", value: pet?.vaccinated ? "Sudah" : "Belum" },
                    { label: "Sterilisasi", value: pet?.sterilized ? "Sudah" : "Belum" },
                  ].map((item) => (
                    <div key={item.label} className="rounded-xl bg-sand/25 px-3 py-2">
                      <p className="text-[0.55rem] uppercase tracking-wide text-ink-soft/50">{item.label}</p>
                      <p className="mt-0.5 text-[0.72rem] font-semibold text-ink">{item.value}</p>
                    </div>
                  ))}
                </div>
                <p className="mt-3 text-[0.72rem] leading-relaxed text-ink-soft/75">{pet?.description}</p>
              </div>
            </div>
          </div>

          <div className="rounded-[1.75rem] border border-sand-dark/50 bg-cream-soft p-5">
            <h2 className="text-lg">Formulir pemohon</h2>
            <dl className="mt-3 grid gap-2 sm:grid-cols-2">
              {[
                { label: "Nama", value: application.full_name },
                { label: "Telepon", value: application.phone },
                { label: "Tempat tinggal", value: application.housing_type },
                { label: "Ada anak", value: application.has_children ? "Ya" : "Tidak" },
                { label: "Hewan lain", value: application.other_pets || "Tidak ada" },
                { label: "Lokasi", value: pet?.city ?? "—" },
              ].map((item) => (
                <div key={item.label} className="rounded-xl bg-sand/25 px-3 py-2.5">
                  <p className="text-[0.55rem] uppercase tracking-wide text-ink-soft/50">{item.label}</p>
                  <p className="mt-0.5 text-[0.74rem] text-ink">{item.value}</p>
                </div>
              ))}
              <div className="rounded-xl bg-sand/25 px-3 py-2.5 sm:col-span-2">
                <p className="text-[0.55rem] uppercase tracking-wide text-ink-soft/50">Alamat</p>
                <p className="mt-0.5 flex items-start gap-1 text-[0.74rem] text-ink">
                  <MapPin className="mt-0.5 h-3 w-3 shrink-0 text-moss" /> {application.address}
                </p>
              </div>
              <div className="rounded-xl bg-sand/25 px-3 py-2.5 sm:col-span-2">
                <p className="text-[0.55rem] uppercase tracking-wide text-ink-soft/50">Pengalaman</p>
                <p className="mt-0.5 text-[0.74rem] leading-relaxed text-ink">{application.experience}</p>
              </div>
              <div className="rounded-xl bg-sand/25 px-3 py-2.5 sm:col-span-2">
                <p className="text-[0.55rem] uppercase tracking-wide text-ink-soft/50">Alasan adopsi</p>
                <p className="mt-0.5 text-[0.74rem] leading-relaxed text-ink">{application.reason}</p>
              </div>
              <div className="rounded-xl bg-sand/25 px-3 py-2.5 sm:col-span-2">
                <p className="text-[0.55rem] uppercase tracking-wide text-ink-soft/50">Dokumen identitas</p>
                {application.id_card_url ? (
                  idCardUrl ? (
                    <a href={idCardUrl} target="_blank" rel="noreferrer" className="mt-1 inline-flex items-center gap-1 text-[0.72rem] font-semibold text-moss underline">
                      <FileText className="h-3.5 w-3.5" /> Lihat identitas (tautan privat 10 menit)
                    </a>
                  ) : (
                    <p className="mt-1 text-[0.72rem] text-ink-soft">Dokumen tersimpan privat.</p>
                  )
                ) : (
                  <p className="mt-1 text-[0.72rem] text-coral-dark">Belum diunggah.</p>
                )}
              </div>
            </dl>
          </div>

          <div className="rounded-[1.75rem] border border-sand-dark/50 bg-cream-soft p-5">
            <h2 className="flex items-center gap-2 text-lg">
              <FileSignature className="h-4 w-4 text-moss" /> Perjanjian adopsi
            </h2>
            {application.agreement?.signed_at ? (
              <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-sage/40 px-4 py-3">
                <div>
                  <p className="flex items-center gap-1.5 text-[0.76rem] font-semibold text-moss-dark">
                    <CheckCircle2 className="h-4 w-4" /> Ditandatangani digital
                  </p>
                  <p className="mt-1 text-[0.68rem] text-ink-soft">
                    {application.agreement.signed_name} · {formatDateTime(application.agreement.signed_at)}
                  </p>
                  <p className="font-mono text-[0.6rem] text-ink-soft/55">{application.agreement.agreement_number}</p>
                </div>
                <Badge tone="sage">Sah</Badge>
              </div>
            ) : (
              <p className="mt-3 rounded-xl bg-gold-light/60 px-4 py-3 text-[0.72rem] text-ink-soft">
                Menunggu adopter menandatangani perjanjian di akun mereka. Serah terima belum bisa
                diselesaikan sebelum tanda tangan.
              </p>
            )}
          </div>
        </div>

        <aside className="h-fit space-y-4 xl:sticky xl:top-6">
          <form action={updateApplicationAction} className="rounded-[1.75rem] border border-sand-dark/50 bg-cream-soft p-5">
            <h2 className="flex items-center gap-2 text-lg">
              <MessageSquare className="h-4 w-4 text-moss" /> Verifikasi
            </h2>
            <input type="hidden" name="id" value={application.id} />
            <div className="mt-3 space-y-3">
              <div>
                <label className="field-label">Status</label>
                <select name="status" defaultValue={application.status} className="field">
                  <option value="submitted">Diajukan</option>
                  <option value="reviewing">Ditinjau</option>
                  <option value="interview">Wawancara</option>
                  <option value="approved">Disetujui</option>
                  <option value="rejected">Ditolak</option>
                  <option value="withdrawn">Ditarik</option>
                </select>
              </div>
              <div>
                <label className="field-label">Jadwal wawancara (WIB)</label>
                <input
                  type="datetime-local"
                  name="interview_at"
                  defaultValue={toLocalInput(application.interview_at)}
                  className="field"
                />
              </div>
              <div>
                <label className="field-label">Catatan internal / untuk pemohon</label>
                <textarea name="admin_notes" defaultValue={application.admin_notes ?? ""} className="field min-h-20 resize-y" placeholder="Hasil verifikasi, jadwal, atau catatan penting" />
              </div>
              <div>
                <label className="field-label">Alasan penolakan (jika ditolak)</label>
                <textarea name="rejection_reason" defaultValue={application.rejection_reason ?? ""} className="field min-h-16 resize-y" />
              </div>
              <Button type="submit" className="w-full">Simpan keputusan</Button>
            </div>
          </form>

          <div className="rounded-[1.75rem] border border-sand-dark/50 bg-cream-soft p-5">
            <h2 className="flex items-center gap-2 text-sm font-semibold text-ink">
              <UserRound className="h-4 w-4 text-moss" /> Pemohon
            </h2>
            <p className="mt-2 text-[0.76rem] font-semibold text-ink">{application.full_name}</p>
            <p className="flex items-center gap-1 text-[0.7rem] text-ink-soft/70">
              <Phone className="h-3 w-3" /> {application.phone}
            </p>
            <p className="mt-1 text-[0.65rem] text-ink-soft/55">{application.application_number}</p>
            {application.interview_at ? (
              <p className="mt-2 rounded-lg bg-sky/50 px-2.5 py-2 text-[0.66rem] text-[#285463]">
                Wawancara: {formatDateTime(application.interview_at)}
              </p>
            ) : null}
          </div>

          <div className="rounded-[1.75rem] border border-coral/20 bg-coral-light/40 p-5">
            <p className="flex items-center gap-1.5 text-[0.7rem] font-semibold text-coral-dark">
              <HeartHandshake className="h-3.5 w-3.5" /> Prinsip adopsi
            </p>
            <p className="mt-1.5 text-[0.66rem] leading-relaxed text-ink-soft/75">
              Setelah disetujui, hewan ditandai “dalam proses”. Setelah serah terima, hewan menjadi
              “teradopsi” dan data otomatis masuk ke profil hewan adopter.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
