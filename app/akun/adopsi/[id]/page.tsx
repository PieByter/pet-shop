import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  CalendarHeart,
  CheckCircle2,
  ClipboardCheck,
  FileSignature,
  HeartHandshake,
  Info,
  MapPin,
  ShieldCheck,
  Sparkles,
} from "lucide-react";

import {
  createAdoptionPaymentAction,
  signAdoptionAgreementAction,
} from "@/app/actions/account";
import { AccountFlash, readAccountQuery } from "@/components/account/flash";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PetVisual } from "@/components/ui/pet-visual";
import { requireUser } from "@/lib/auth";
import { APPLICATION_STATUS_META, SPECIES_EMOJI, SPECIES_LABEL } from "@/lib/constants";
import { getUserApplication } from "@/lib/data/account";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { cn, formatDate, formatDateTime, formatIDR, formatPetAge } from "@/lib/utils";

export const metadata: Metadata = { title: "Detail pengajuan adopsi" };
export const dynamic = "force-dynamic";

const steps = ["submitted", "reviewing", "interview", "approved"];

export default async function AdoptionApplicationDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { id } = await params;
  const query = await searchParams;
  const { user } = await requireUser(`/akun/adopsi/${id}`);
  const application = await getUserApplication(user.id, id);
  if (!application) notFound();

  const flash = readAccountQuery(query);
  const status = APPLICATION_STATUS_META[application.status] ?? APPLICATION_STATUS_META.submitted;
  const pet = application.pet;
  const fee = Number(pet?.adoption_fee ?? 0);
  const stepIndex = steps.indexOf(application.status);
  const rejected = application.status === "rejected";

  const supabase = createSupabaseAdminClient();
  const { data: payment } = supabase
    ? await supabase
        .from("payments")
        .select("status, amount, paid_at")
        .eq("reference_type", "adoption")
        .eq("reference_id", application.id)
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle()
    : { data: null };
  const feePaid = payment?.status === "paid";

  return (
    <div className="space-y-5">
      <Link href="/akun/adopsi" className="inline-flex items-center gap-2 text-[0.78rem] font-semibold text-ink-soft hover:text-moss">
        <ArrowLeft className="h-4 w-4" /> Semua pengajuan
      </Link>

      <AccountFlash
        status={flash.status}
        error={flash.error}
        labels={{ "perjanjian-ditandatangani": "Perjanjian adopsi berhasil ditandatangani." }}
      />

      <div className="rounded-[2rem] border border-sand-dark/50 bg-cream-soft p-5 md:p-7">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
          <PetVisual
            name={pet?.name ?? "Hewan adopsi"}
            emoji={SPECIES_EMOJI[pet?.species ?? "kucing"] ?? "🐾"}
            imageUrl={pet?.photos?.[0]}
            className="h-28 w-28 shrink-0 rounded-[1.5rem]"
            sizes="112px"
          />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <p className="eyebrow">Pengajuan adopsi</p>
              <Badge tone={status.tone}>{status.label}</Badge>
            </div>
            <h1 className="mt-1 text-3xl">{pet?.name ?? "Hewan adopsi"}</h1>
            <p className="mt-1 text-[0.78rem] text-ink-soft">
              {pet?.breed ?? SPECIES_LABEL[pet?.species ?? "kucing"]} · {formatPetAge(pet?.age_months)} ·{" "}
              {pet?.sex === "jantan" ? "Jantan" : "Betina"}
            </p>
            <p className="mt-1 font-mono text-[0.72rem] text-ink-soft/60">{application.application_number}</p>
          </div>
          <div className="text-left sm:text-right">
            <p className="text-[0.62rem] uppercase tracking-wide text-ink-soft/55">Biaya adopsi</p>
            <p className="mt-0.5 text-lg font-bold text-ink">
              {fee > 0 ? formatIDR(fee) : "Gratis"}
            </p>
            {fee > 0 ? (
              <p className={cn("mt-1 text-[0.65rem] font-semibold", feePaid ? "text-moss" : "text-coral-dark")}>
                {feePaid ? "Sudah dibayar" : "Belum dibayar"}
              </p>
            ) : null}
          </div>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-[1fr_0.72fr]">
        <div className="space-y-4">
          <div className="rounded-[1.75rem] border border-sand-dark/50 bg-cream-soft p-5">
            <h2 className="text-xl">Progres pengajuan</h2>
            {rejected ? (
              <div className="mt-4 rounded-2xl bg-coral-light px-4 py-4">
                <p className="text-sm font-semibold text-coral-dark">Pengajuan belum bisa disetujui</p>
                <p className="mt-1 text-[0.75rem] leading-relaxed text-ink-soft">
                  {application.rejection_reason || "Tim adopsi akan menghubungi kamu dengan penjelasan lengkap."}
                </p>
              </div>
            ) : (
              <div className="mt-5 flex">
                {steps.map((step, index) => {
                  const done = stepIndex >= index;
                  const labels = ["Diajukan", "Ditinjau", "Wawancara", "Disetujui"];
                  return (
                    <div key={step} className="flex flex-1 flex-col items-center text-center last:flex-none">
                      <div className="flex w-full items-center">
                        <span
                          className={cn(
                            "grid h-8 w-8 shrink-0 place-items-center rounded-full border-2 text-[0.68rem] font-bold",
                            done
                              ? "border-moss bg-moss text-cream-soft"
                              : "border-sand-dark bg-cream-soft text-ink-soft/40",
                          )}
                        >
                          {done ? <CheckCircle2 className="h-4 w-4" /> : index + 1}
                        </span>
                        {index < steps.length - 1 ? (
                          <span className={cn("mx-1 h-0.5 flex-1", stepIndex > index ? "bg-moss" : "bg-sand-dark/50")} />
                        ) : null}
                      </div>
                      <p className={cn("mt-2 text-[0.62rem] font-medium", done ? "text-ink-soft" : "text-ink-soft/40")}>
                        {labels[index]}
                      </p>
                    </div>
                  );
                })}
              </div>
            )}

            {application.interview_at ? (
              <div className="mt-4 rounded-2xl bg-sky/50 px-4 py-3">
                <p className="flex items-center gap-2 text-[0.78rem] font-semibold text-[#285463]">
                  <CalendarHeart className="h-4 w-4" /> Jadwal wawancara
                </p>
                <p className="mt-1 text-[0.72rem] text-ink-soft">{formatDateTime(application.interview_at)}</p>
              </div>
            ) : null}

            {application.admin_notes ? (
              <p className="mt-4 rounded-xl bg-sand/35 px-3 py-2 text-[0.72rem] leading-relaxed text-ink-soft">
                Catatan tim: {application.admin_notes}
              </p>
            ) : null}
          </div>

          <div className="rounded-[1.75rem] border border-sand-dark/50 bg-cream-soft p-5">
            <div className="flex items-center justify-between">
              <h2 className="text-xl">Formulir pengajuan</h2>
              <ClipboardCheck className="h-5 w-5 text-moss/50" />
            </div>
            <dl className="mt-4 grid gap-3 sm:grid-cols-2">
              {[
                { label: "Nama lengkap", value: application.full_name },
                { label: "Nomor HP", value: application.phone },
                { label: "Tipe tempat tinggal", value: application.housing_type },
                { label: "Ada anak di rumah", value: application.has_children ? "Ya" : "Tidak" },
                { label: "Hewan lain", value: application.other_pets || "Tidak ada" },
              ].map((item) => (
                <div key={item.label} className="rounded-xl bg-sand/25 px-3 py-2.5">
                  <dt className="text-[0.6rem] font-semibold uppercase tracking-wide text-ink-soft/50">{item.label}</dt>
                  <dd className="mt-0.5 text-[0.76rem] text-ink">{item.value}</dd>
                </div>
              ))}
              <div className="rounded-xl bg-sand/25 px-3 py-2.5 sm:col-span-2">
                <dt className="text-[0.6rem] font-semibold uppercase tracking-wide text-ink-soft/50">Alamat</dt>
                <dd className="mt-0.5 flex items-start gap-1 text-[0.76rem] text-ink">
                  <MapPin className="mt-0.5 h-3 w-3 shrink-0 text-moss" />
                  {application.address}
                </dd>
              </div>
              <div className="rounded-xl bg-sand/25 px-3 py-2.5 sm:col-span-2">
                <dt className="text-[0.6rem] font-semibold uppercase tracking-wide text-ink-soft/50">Pengalaman</dt>
                <dd className="mt-0.5 text-[0.76rem] leading-relaxed text-ink">{application.experience}</dd>
              </div>
              <div className="rounded-xl bg-sand/25 px-3 py-2.5 sm:col-span-2">
                <dt className="text-[0.6rem] font-semibold uppercase tracking-wide text-ink-soft/50">Alasan adopsi</dt>
                <dd className="mt-0.5 text-[0.76rem] leading-relaxed text-ink">{application.reason}</dd>
              </div>
            </dl>
          </div>

          {application.followups.length > 0 ? (
            <div className="rounded-[1.75rem] border border-sand-dark/50 bg-cream-soft p-5">
              <h2 className="text-xl">Tindak lanjut</h2>
              <p className="mt-1 text-[0.72rem] text-ink-soft/65">
                Kami akan mengingatkanmu untuk berbagi kabar setelah adopsi.
              </p>
              <div className="mt-3 space-y-2">
                {application.followups.map((followUp) => (
                  <div key={followUp.id} className="flex items-center justify-between rounded-xl bg-sand/25 px-3 py-2.5">
                    <div>
                      <p className="text-[0.76rem] font-semibold text-ink">
                        Cek kondisi {followUp.kind === "minggu_1" ? "minggu pertama" : "setelah 1 bulan"}
                      </p>
                      <p className="text-[0.65rem] text-ink-soft/60">Jadwal {formatDate(followUp.due_date)}</p>
                    </div>
                    <Badge tone={followUp.status === "done" ? "sage" : "gold"}>
                      {followUp.status === "done" ? "Selesai" : "Menunggu"}
                    </Badge>
                  </div>
                ))}
              </div>
            </div>
          ) : null}
        </div>

        <aside className="space-y-4">
          {application.status === "approved" ? (
            <>
              {fee > 0 && !feePaid ? (
                <div className="rounded-[1.75rem] border border-gold/40 bg-gold-light/60 p-5">
                  <p className="flex items-center gap-2 text-sm font-semibold text-ink">
                    <Info className="h-4 w-4 text-gold" /> Biaya adopsi
                  </p>
                  <p className="mt-2 text-[0.72rem] leading-relaxed text-ink-soft">
                    Biaya ini menutup sebagian vaksin dan perawatan. Setelah dibayar, kamu bisa
                    menandatangani perjanjian adopsi.
                  </p>
                  <p className="mt-2 text-lg font-bold text-ink">{formatIDR(fee)}</p>
                  <form action={createAdoptionPaymentAction} className="mt-3">
                    <input type="hidden" name="application_id" value={application.id} />
                    <Button type="submit" size="sm" className="w-full">
                      Bayar biaya adopsi
                    </Button>
                  </form>
                </div>
              ) : null}

              <div className="rounded-[1.75rem] border border-moss/25 bg-sage/30 p-5">
                <p className="flex items-center gap-2 text-sm font-semibold text-moss-dark">
                  <FileSignature className="h-4 w-4" /> Perjanjian adopsi digital
                </p>
                {application.agreement?.signed_at ? (
                  <div className="mt-3 rounded-xl bg-white/70 p-4">
                    <p className="flex items-center gap-1.5 text-[0.72rem] font-semibold text-moss">
                      <CheckCircle2 className="h-3.5 w-3.5" /> Sudah ditandatangani
                    </p>
                    <p className="mt-2 text-[0.72rem] text-ink-soft">
                      Oleh <strong>{application.agreement.signed_name}</strong>
                      <br />
                      {formatDateTime(application.agreement.signed_at)}
                    </p>
                    <p className="mt-2 font-mono text-[0.62rem] text-ink-soft/55">
                      {application.agreement.agreement_number}
                    </p>
                  </div>
                ) : (
                  <>
                    <p className="mt-2 text-[0.72rem] leading-relaxed text-ink-soft">
                      Dengan menandatangani, kamu berkomitmen memberikan rumah aman, makanan,
                      air, vaksin rutin, dan tidak menjual/menelantarkan hewan.
                    </p>
                    {fee > 0 && !feePaid ? (
                      <p className="mt-3 rounded-lg bg-white/60 px-3 py-2 text-[0.68rem] font-medium text-coral-dark">
                        Selesaikan biaya adopsi terlebih dahulu.
                      </p>
                    ) : (
                      <form action={signAdoptionAgreementAction} className="mt-3 space-y-2.5">
                        <input type="hidden" name="application_id" value={application.id} />
                        <div>
                          <label htmlFor="signed_name" className="field-label">
                            Tanda tangan (tulis nama lengkap)
                          </label>
                          <input
                            id="signed_name"
                            name="signed_name"
                            required
                            className="field bg-white"
                            placeholder="Nama lengkap sesuai identitas"
                          />
                        </div>
                        <label className="flex items-start gap-2 text-[0.68rem] leading-relaxed text-ink-soft">
                          <input type="checkbox" name="agree" required className="mt-0.5 h-4 w-4 accent-[#255c43]" />
                          Saya telah membaca dan menyetujui seluruh isi perjanjian adopsi.
                        </label>
                        <Button type="submit" size="sm" className="w-full">
                          Tandatangani perjanjian
                        </Button>
                      </form>
                    )}
                  </>
                )}
              </div>
            </>
          ) : (
            <div className="rounded-[1.75rem] border border-sand-dark/50 bg-cream-soft p-5">
              <p className="flex items-center gap-2 text-sm font-semibold text-ink">
                <HeartHandshake className="h-4 w-4 text-coral" /> Apa selanjutnya?
              </p>
              <ol className="mt-2.5 space-y-2 text-[0.72rem] leading-relaxed text-ink-soft">
                <li>1. Tim adopsi meninjau formulir dan pengalamanmu.</li>
                <li>2. Wawancara singkat atau kunjungan rumah.</li>
                <li>3. Persetujuan dan penandatanganan perjanjian.</li>
                <li>4. Serah terima & follow-up 1 minggu/1 bulan.</li>
              </ol>
            </div>
          )}

          <div className="rounded-[1.75rem] bg-ink p-5 text-cream-soft">
            <p className="flex items-center gap-1.5 text-[0.65rem] font-bold uppercase tracking-[0.16em] text-gold">
              <Sparkles className="h-3 w-3" /> Komitmen adopsi
            </p>
            <p className="mt-2 text-[0.75rem] leading-relaxed text-cream-soft/70">
              Adopsi bukan transaksi jual-beli. Kami tidak memungut harga hewan; biaya (jika ada)
              hanya untuk vaksin dan perawatan.
            </p>
            <p className="mt-3 flex items-center gap-1.5 text-[0.68rem] text-cream-soft/50">
              <ShieldCheck className="h-3.5 w-3.5" /> Pengajuan diverifikasi manual
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
