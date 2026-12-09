"use client";

import { useActionState } from "react";
import {
  AlertCircle,
  Check,
  FileUp,
  HeartHandshake,
  Loader2,
  ShieldCheck,
} from "lucide-react";

import {
  submitAdoptionApplicationAction,
  type AdoptionApplicationState,
} from "@/app/actions/adoption";
import { Button } from "@/components/ui/button";
import { PetVisual } from "@/components/ui/pet-visual";
import { SPECIES_EMOJI, SPECIES_LABEL } from "@/lib/constants";
import type { AdoptablePet } from "@/lib/types";
import { formatIDR, formatPetAge } from "@/lib/utils";

export function AdoptionApplyForm({
  pet,
  defaultName,
  defaultPhone,
}: {
  pet: AdoptablePet;
  defaultName: string;
  defaultPhone: string;
}) {
  const [state, action, pending] = useActionState<AdoptionApplicationState, FormData>(
    submitAdoptionApplicationAction,
    null,
  );

  return (
    <form action={action} className="grid gap-5 lg:grid-cols-[1fr_21rem]">
      <input type="hidden" name="slug" value={pet.slug} />
      <div className="space-y-4">
        <section className="rounded-[1.75rem] border border-sand-dark/50 bg-cream-soft p-5 md:p-6">
          <div className="flex items-center gap-2.5">
            <span className="grid h-8 w-8 place-items-center rounded-full bg-moss text-[0.72rem] font-bold text-cream-soft">1</span>
            <div>
              <h2 className="text-xl">Data diri</h2>
              <p className="text-[0.7rem] text-ink-soft/65">Sesuai identitas yang akan diverifikasi.</p>
            </div>
          </div>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <div>
              <label className="field-label">Nama lengkap</label>
              <input name="full_name" defaultValue={defaultName} required className="field" autoComplete="name" />
            </div>
            <div>
              <label className="field-label">Nomor HP / WhatsApp</label>
              <input name="phone" defaultValue={defaultPhone} required className="field" autoComplete="tel" placeholder="08xxxxxxxxxx" />
            </div>
            <div className="sm:col-span-2">
              <label className="field-label">Alamat lengkap</label>
              <textarea
                name="address"
                required
                className="field min-h-20 resize-y"
                placeholder="Jalan, nomor, kelurahan, kecamatan, kota"
              />
            </div>
          </div>
        </section>

        <section className="rounded-[1.75rem] border border-sand-dark/50 bg-cream-soft p-5 md:p-6">
          <div className="flex items-center gap-2.5">
            <span className="grid h-8 w-8 place-items-center rounded-full bg-moss text-[0.72rem] font-bold text-cream-soft">2</span>
            <div>
              <h2 className="text-xl">Tempat tinggal & keluarga</h2>
              <p className="text-[0.7rem] text-ink-soft/65">Membantu kami menilai lingkungan yang cocok.</p>
            </div>
          </div>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <div>
              <label className="field-label">Tipe tempat tinggal</label>
              <select name="housing_type" required className="field">
                <option value="Rumah dengan halaman berpagar">Rumah dengan halaman berpagar</option>
                <option value="Rumah tanpa halaman">Rumah tanpa halaman</option>
                <option value="Apartemen dengan balkon aman">Apartemen dengan balkon aman</option>
                <option value="Apartemen tanpa balkon">Apartemen tanpa balkon</option>
                <option value="Kost / sewa kamar">Kost / sewa kamar</option>
                <option value="Lainnya">Lainnya</option>
              </select>
            </div>
            <div>
              <label className="field-label">Hewan lain di rumah</label>
              <input
                name="other_pets"
                className="field"
                placeholder="Contoh: 1 kucing senior, tidak ada"
              />
            </div>
            <label className="flex items-center gap-2 text-[0.76rem] text-ink-soft sm:col-span-2">
              <input type="checkbox" name="has_children" className="h-4 w-4 accent-[#255c43]" />
              Ada anak kecil (di bawah 12 tahun) di rumah
            </label>
            <p className="text-[0.66rem] leading-relaxed text-ink-soft/55 sm:col-span-2">
              Jika menyewa, pastikan pemilik properti mengizinkan hewan. Kami dapat meminta
              konfirmasi tambahan.
            </p>
          </div>
        </section>

        <section className="rounded-[1.75rem] border border-sand-dark/50 bg-cream-soft p-5 md:p-6">
          <div className="flex items-center gap-2.5">
            <span className="grid h-8 w-8 place-items-center rounded-full bg-moss text-[0.72rem] font-bold text-cream-soft">3</span>
            <div>
              <h2 className="text-xl">Pengalaman & alasan</h2>
              <p className="text-[0.7rem] text-ink-soft/65">Jawab dengan jujur — tidak ada jawaban yang salah.</p>
            </div>
          </div>
          <div className="mt-4 space-y-3">
            <div>
              <label className="field-label">Pengalaman memelihara hewan</label>
              <textarea
                name="experience"
                required
                minLength={10}
                className="field min-h-24 resize-y"
                placeholder="Ceritakan hewan yang pernah kamu rawat, durasi, dan kondisi saat ini."
              />
            </div>
            <div>
              <label className="field-label">Mengapa ingin mengadopsi {pet.name}?</label>
              <textarea
                name="reason"
                required
                minLength={10}
                className="field min-h-24 resize-y"
                placeholder="Apa yang membuatmu tertarik, dan bagaimana rencana perawatannya?"
              />
            </div>
            <div>
              <label className="field-label">Unggah identitas (KTP/SIM)</label>
              <label className="flex cursor-pointer items-center gap-3 rounded-2xl border border-dashed border-sand-dark bg-white px-4 py-4 transition hover:border-moss/40">
                <span className="grid h-10 w-10 place-items-center rounded-full bg-sage text-moss">
                  <FileUp className="h-4 w-4" />
                </span>
                <span>
                  <span className="block text-[0.78rem] font-semibold text-ink">Pilih file identitas</span>
                  <span className="mt-0.5 block text-[0.65rem] text-ink-soft/60">JPG, PNG, atau PDF · maks. 5 MB · disimpan privat</span>
                </span>
                <input type="file" name="id_card" accept="image/jpeg,image/png,image/webp,application/pdf" required className="sr-only" />
              </label>
            </div>
          </div>
        </section>

        <section className="rounded-[1.75rem] border border-sand-dark/50 bg-cream-soft p-5 md:p-6">
          <div className="flex items-center gap-2.5">
            <span className="grid h-8 w-8 place-items-center rounded-full bg-moss text-[0.72rem] font-bold text-cream-soft">4</span>
            <div>
              <h2 className="text-xl">Pernyataan adopsi</h2>
              <p className="text-[0.7rem] text-ink-soft/65">Dibaca dengan saksama sebelum dikirim.</p>
            </div>
          </div>
          <ul className="mt-4 space-y-2 text-[0.76rem] leading-relaxed text-ink-soft">
            {[
              "Saya akan memberikan makanan, air bersih, tempat tinggal aman, dan perawatan kesehatan yang layak.",
              "Saya tidak akan menjual, membuang, atau menelantarkan hewan ini.",
              "Saya bersedia mengikuti follow-up adopsi dan memberi kabar kondisi hewan.",
              "Saya memahami bahwa pengajuan dapat ditolak jika belum sesuai dengan kebutuhan hewan.",
            ].map((item) => (
              <li key={item} className="flex items-start gap-2">
                <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-moss" /> {item}
              </li>
            ))}
          </ul>
          <label className="mt-4 flex items-start gap-2 text-[0.74rem] font-medium leading-relaxed text-ink">
            <input type="checkbox" name="terms" required className="mt-0.5 h-4 w-4 accent-[#255c43]" />
            Saya menyatakan data yang saya isi benar dan menyetujui proses verifikasi adopsi.
          </label>
        </section>

        {state?.error ? (
          <p className="flex items-start gap-2 rounded-2xl bg-coral-light px-4 py-3 text-sm font-medium text-coral-dark">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" /> {state.error}
          </p>
        ) : null}
      </div>

      <aside className="h-fit lg:sticky lg:top-36">
        <div className="rounded-[1.75rem] border border-sand-dark/50 bg-cream-soft p-4 shadow-card">
          <PetVisual
            name={pet.name}
            emoji={SPECIES_EMOJI[pet.species] ?? "🐾"}
            imageUrl={pet.photos?.[0]}
            className="aspect-[4/3] w-full"
            sizes="320px"
          />
          <div className="mt-3">
            <h2 className="font-display text-2xl font-semibold text-ink">{pet.name}</h2>
            <p className="text-[0.7rem] text-ink-soft/65">
              {pet.breed ?? SPECIES_LABEL[pet.species]} · {formatPetAge(pet.age_months)}
            </p>
            <div className="mt-3 flex items-center justify-between rounded-xl bg-sand/35 px-3 py-2">
              <span className="text-[0.68rem] text-ink-soft">Biaya adopsi</span>
              <span className="text-[0.78rem] font-bold text-ink">
                {pet.adoption_fee > 0 ? formatIDR(pet.adoption_fee) : "Gratis"}
              </span>
            </div>
            <p className="mt-3 flex items-start gap-1.5 text-[0.64rem] leading-relaxed text-ink-soft/60">
              <ShieldCheck className="mt-0.5 h-3 w-3 shrink-0" />
              Data identitas hanya diakses tim adopsi untuk verifikasi.
            </p>
            <Button type="submit" size="lg" className="mt-4 w-full" disabled={pending}>
              {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <HeartHandshake className="h-4 w-4" />}
              {pending ? "Mengirim pengajuan…" : "Kirim pengajuan"}
            </Button>
          </div>
        </div>
      </aside>
    </form>
  );
}
