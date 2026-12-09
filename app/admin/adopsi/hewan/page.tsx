import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, PawPrint, Plus } from "lucide-react";

import { saveAdoptablePetAction } from "@/app/actions/admin-adoption";
import { AdminFlash, readAdminQuery } from "@/components/admin/flash";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PetVisual } from "@/components/ui/pet-visual";
import { requireAdminAccess } from "@/lib/auth";
import { ADOPTION_STATUS_META, SPECIES, SPECIES_EMOJI } from "@/lib/constants";
import { getAdminAdoptionPets } from "@/lib/data/admin";
import type { AdoptablePet } from "@/lib/types";
import { formatIDR, formatPetAge } from "@/lib/utils";

export const metadata: Metadata = { title: "Listing adopsi" };
export const dynamic = "force-dynamic";

function PetFields({ pet }: { pet?: AdoptablePet }) {
  return (
    <div className="grid gap-2.5 sm:grid-cols-2">
      <div>
        <label className="field-label">Nama hewan</label>
        <input name="name" defaultValue={pet?.name} required className="field" />
      </div>
      <div>
        <label className="field-label">Jenis</label>
        <select name="species" defaultValue={pet?.species ?? "kucing"} className="field">
          {SPECIES.map((species) => (
            <option key={species.value} value={species.value}>{species.emoji} {species.label}</option>
          ))}
        </select>
      </div>
      <div>
        <label className="field-label">Ras</label>
        <input name="breed" defaultValue={pet?.breed ?? ""} className="field" placeholder="Domestic Shorthair" />
      </div>
      <div>
        <label className="field-label">Usia (bulan)</label>
        <input name="age_months" type="number" min={0} defaultValue={pet?.age_months ?? 12} required className="field" />
      </div>
      <div>
        <label className="field-label">Jenis kelamin</label>
        <select name="sex" defaultValue={pet?.sex ?? "betina"} className="field">
          <option value="betina">Betina</option>
          <option value="jantan">Jantan</option>
        </select>
      </div>
      <div>
        <label className="field-label">Ukuran</label>
        <select name="size" defaultValue={pet?.size ?? "kecil"} className="field">
          <option value="kecil">Kecil</option>
          <option value="sedang">Sedang</option>
          <option value="besar">Besar</option>
        </select>
      </div>
      <div>
        <label className="field-label">Status</label>
        <select name="status" defaultValue={pet?.status ?? "available"} className="field">
          <option value="available">Tersedia</option>
          <option value="in_process">Dalam proses</option>
          <option value="adopted">Teradopsi</option>
        </select>
      </div>
      <div>
        <label className="field-label">Biaya adopsi</label>
        <input name="adoption_fee" type="number" min={0} defaultValue={pet?.adoption_fee ?? 0} className="field" />
      </div>
      <div>
        <label className="field-label">Kota</label>
        <input name="city" defaultValue={pet?.city ?? ""} className="field" placeholder="Jakarta Selatan" />
      </div>
      <div>
        <label className="field-label">Asal hewan</label>
        <input name="origin" defaultValue={pet?.origin ?? ""} className="field" placeholder="Rescue / penyerahan" />
      </div>
      <div className="sm:col-span-2">
        <label className="field-label">Temperamen</label>
        <input name="temperament" defaultValue={pet?.temperament ?? ""} className="field" placeholder="Tenang, manja, suka dielus" />
      </div>
      <div className="sm:col-span-2">
        <label className="field-label">Deskripsi</label>
        <textarea name="description" defaultValue={pet?.description ?? ""} className="field min-h-24 resize-y" />
      </div>
      <div className="flex flex-wrap gap-4 sm:col-span-2">
        <label className="flex items-center gap-2 text-[0.7rem] text-ink-soft">
          <input type="checkbox" name="vaccinated" defaultChecked={pet?.vaccinated} className="h-4 w-4 accent-[#255c43]" /> Sudah vaksin
        </label>
        <label className="flex items-center gap-2 text-[0.7rem] text-ink-soft">
          <input type="checkbox" name="sterilized" defaultChecked={pet?.sterilized} className="h-4 w-4 accent-[#255c43]" /> Sudah steril
        </label>
        <label className="flex items-center gap-2 text-[0.7rem] text-ink-soft">
          <input type="checkbox" name="is_featured" defaultChecked={pet?.is_featured} className="h-4 w-4 accent-[#255c43]" /> Tampilkan sebagai pilihan
        </label>
      </div>
      <div className="grid gap-2 sm:col-span-2 sm:grid-cols-2">
        <div>
          <label className="field-label">URL foto</label>
          <input name="photo_url" defaultValue={pet?.photos?.[0] ?? ""} className="field" placeholder="https://…" />
        </div>
        <div>
          <label className="field-label">Unggah foto</label>
          <input type="file" name="photo_file" accept="image/*" className="field text-[0.7rem]" />
        </div>
      </div>
    </div>
  );
}

export default async function AdminAdoptionPetsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requireAdminAccess("adoption");
  const query = await searchParams;
  const flash = readAdminQuery(query);
  const { pets } = await getAdminAdoptionPets();

  return (
    <div className="space-y-5">
      <Link href="/admin/adopsi" className="inline-flex items-center gap-2 text-[0.75rem] font-semibold text-ink-soft hover:text-moss">
        <ArrowLeft className="h-4 w-4" /> Pengajuan adopsi
      </Link>

      <div>
        <p className="eyebrow mb-2">Listing adopsi</p>
        <h1 className="text-3xl">Hewan yang mencari rumah</h1>
        <p className="mt-1 text-sm text-ink-soft">
          Hanya admin yang dapat membuat listing. Tidak ada transaksi jual-beli hewan.
        </p>
      </div>

      <AdminFlash status={flash.status} error={flash.error} labels={{ "hewan-ditambahkan": "Listing ditambahkan.", "hewan-diperbarui": "Listing diperbarui." }} />

      <details className="rounded-[1.75rem] border border-sand-dark/50 bg-cream-soft p-4">
        <summary className="flex cursor-pointer list-none items-center gap-2 text-[0.8rem] font-semibold text-ink [&::-webkit-details-marker]:hidden">
          <Plus className="h-4 w-4 text-moss" /> Buat listing baru
        </summary>
        <form action={saveAdoptablePetAction} className="mt-4 border-t border-sand-dark/40 pt-4">
          <PetFields />
          <Button type="submit" className="mt-3">Simpan listing</Button>
        </form>
      </details>

      <div className="grid gap-3 md:grid-cols-2">
        {pets.map((pet) => {
          const meta = ADOPTION_STATUS_META[pet.status] ?? ADOPTION_STATUS_META.available;
          return (
            <article key={pet.id} className="rounded-[1.75rem] border border-sand-dark/50 bg-cream-soft p-4">
              <div className="flex gap-3">
                <PetVisual
                  name={pet.name}
                  emoji={SPECIES_EMOJI[pet.species] ?? "🐾"}
                  imageUrl={pet.photos?.[0]}
                  className="h-20 w-20 shrink-0 rounded-2xl"
                  sizes="80px"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-lg text-ink">{pet.name}</h2>
                    <Badge tone={meta.tone}>{meta.label}</Badge>
                  </div>
                  <p className="text-[0.68rem] text-ink-soft/60">
                    {pet.breed ?? pet.species} · {formatPetAge(pet.age_months)} · {pet.city ?? "—"}
                  </p>
                  <p className="mt-1 text-[0.68rem] text-ink-soft">
                    {pet.adoption_fee > 0 ? formatIDR(pet.adoption_fee) : "Gratis"} · {pet.vaccinated ? "Vaksin ✓" : "Vaksin belum"}
                  </p>
                  <p className="mt-1 line-clamp-2 text-[0.66rem] leading-relaxed text-ink-soft/60">{pet.description}</p>
                </div>
              </div>
              <details className="mt-3">
                <summary className="inline-flex cursor-pointer list-none items-center gap-1 text-[0.68rem] font-semibold text-moss [&::-webkit-details-marker]:hidden">
                  Edit listing
                </summary>
                <form action={saveAdoptablePetAction} className="mt-3 rounded-2xl bg-sand/25 p-3">
                  <input type="hidden" name="id" value={pet.id} />
                  <PetFields pet={pet} />
                  <Button type="submit" size="sm" className="mt-3">Simpan perubahan</Button>
                </form>
              </details>
            </article>
          );
        })}
      </div>
    </div>
  );
}
