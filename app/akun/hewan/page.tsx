import type { Metadata } from "next";
import { PawPrint, Plus } from "lucide-react";

import {
  createPetAction,
  deletePetAction,
  updatePetAction,
} from "@/app/actions/account";
import { AccountFlash, readAccountQuery } from "@/components/account/flash";
import { ConfirmSubmit } from "@/components/ui/confirm-submit";
import { Button } from "@/components/ui/button";
import { PetVisual } from "@/components/ui/pet-visual";
import { requireUser } from "@/lib/auth";
import { SPECIES, SPECIES_EMOJI } from "@/lib/constants";
import { getUserPets } from "@/lib/data/account";
import { formatPetAge } from "@/lib/utils";

export const metadata: Metadata = { title: "Profil hewan" };
export const dynamic = "force-dynamic";

const flashLabels: Record<string, string> = {
  "hewan-ditambahkan": "Profil hewan berhasil ditambahkan.",
  "hewan-diperbarui": "Profil hewan berhasil diperbarui.",
  "hewan-dihapus": "Profil hewan telah dihapus.",
};

function PetFields({
  pet,
}: {
  pet?: {
    name: string;
    species: string;
    breed: string | null;
    age_years: number | null;
    weight_kg: number | null;
    allergies: string | null;
    notes: string | null;
  };
}) {
  return (
    <div className="space-y-3">
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label className="field-label">Nama hewan</label>
          <input name="name" defaultValue={pet?.name} required className="field" placeholder="Contoh: Mochi" />
        </div>
        <div>
          <label className="field-label">Jenis</label>
          <select name="species" defaultValue={pet?.species ?? "kucing"} className="field">
            {SPECIES.map((species) => (
              <option key={species.value} value={species.value}>
                {species.emoji} {species.label}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="field-label">Ras / jenis campuran</label>
          <input name="breed" defaultValue={pet?.breed ?? ""} className="field" placeholder="Contoh: Domestic Shorthair" />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="field-label">Usia (tahun)</label>
            <input
              name="age_years"
              type="number"
              min={0}
              max={50}
              step={0.1}
              defaultValue={pet?.age_years ?? ""}
              className="field"
              placeholder="2"
            />
          </div>
          <div>
            <label className="field-label">Berat (kg)</label>
            <input
              name="weight_kg"
              type="number"
              min={0}
              max={200}
              step={0.1}
              defaultValue={pet?.weight_kg ?? ""}
              className="field"
              placeholder="4.2"
            />
          </div>
        </div>
      </div>
      <div>
        <label className="field-label">Alergi / kondisi khusus</label>
        <textarea
          name="allergies"
          defaultValue={pet?.allergies ?? ""}
          className="field min-h-16 resize-y"
          placeholder="Contoh: alergi ayam, sensitif suara keras"
        />
      </div>
      <div>
        <label className="field-label">Catatan lain</label>
        <textarea
          name="notes"
          defaultValue={pet?.notes ?? ""}
          className="field min-h-16 resize-y"
          placeholder="Kebiasaan makan, karakter, kebutuhan khusus"
        />
      </div>
    </div>
  );
}

export default async function PetsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { user } = await requireUser("/akun/hewan");
  const query = await searchParams;
  const flash = readAccountQuery(query);
  const pets = await getUserPets(user.id);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="eyebrow mb-2">Profil hewan</p>
          <h1 className="text-3xl">Sahabat berbulu</h1>
          <p className="mt-1 max-w-xl text-sm text-ink-soft">
            Data ini membantu kami memberi rekomendasi produk, porsi, dan layanan yang lebih tepat.
          </p>
        </div>
        <details className="group relative">
          <summary className="inline-flex h-11 cursor-pointer list-none items-center gap-2 rounded-full bg-moss px-5 text-sm font-semibold text-cream-soft transition hover:bg-moss-dark [&::-webkit-details-marker]:hidden">
            <Plus className="h-4 w-4" /> Tambah hewan
          </summary>
          <div className="mt-3 rounded-[1.5rem] border border-sand-dark/50 bg-cream-soft p-5 shadow-card lg:absolute lg:right-0 lg:z-20 lg:w-[34rem]">
            <h2 className="text-xl">Profil hewan baru</h2>
            <form action={createPetAction} className="mt-4">
              <PetFields />
              <Button type="submit" className="mt-4 w-full">
                Simpan profil
              </Button>
            </form>
          </div>
        </details>
      </div>

      <AccountFlash status={flash.status} error={flash.error} labels={flashLabels} />

      {pets.length === 0 ? (
        <div className="flex flex-col items-center rounded-[2rem] border border-dashed border-sand-dark bg-cream-soft px-6 py-16 text-center">
          <span className="grid h-20 w-20 place-items-center rounded-full bg-sand/50 text-4xl">🐾</span>
          <h2 className="mt-4 text-2xl">Belum ada profil hewan</h2>
          <p className="mt-2 max-w-sm text-sm leading-relaxed text-ink-soft">
            Tambahkan hewan pertamamu lewat tombol “Tambah hewan” di atas. Kamu bisa menambahkan
            lebih dari satu.
          </p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {pets.map((pet) => (
            <article key={pet.id} className="rounded-[1.75rem] border border-sand-dark/50 bg-cream-soft p-5">
              <div className="flex items-start gap-3">
                <PetVisual
                  name={pet.name}
                  emoji={SPECIES_EMOJI[pet.species] ?? "🐾"}
                  imageUrl={pet.photo_url}
                  className="h-16 w-16 shrink-0 rounded-full"
                  sizes="64px"
                />
                <div className="min-w-0 flex-1">
                  <h2 className="font-display text-xl font-semibold leading-tight text-ink">{pet.name}</h2>
                  <p className="mt-0.5 text-[0.72rem] text-ink-soft/70">
                    {pet.breed || "Ras tidak diketahui"} · {formatPetAge((pet.age_years ?? 0) * 12)}
                  </p>
                  <div className="mt-2 flex flex-wrap gap-1.5 text-[0.6rem] text-ink-soft/65">
                    {pet.weight_kg ? <span className="rounded-full bg-sand/50 px-2 py-0.5">{pet.weight_kg} kg</span> : null}
                    {pet.allergies ? <span className="rounded-full bg-coral-light px-2 py-0.5 text-coral-dark">Alergi</span> : null}
                  </div>
                </div>
                <PawPrint className="h-5 w-5 text-moss/30" />
              </div>

              {pet.allergies ? (
                <p className="mt-3 rounded-xl bg-coral-light/60 px-3 py-2 text-[0.7rem] leading-relaxed text-coral-dark">
                  Alergi: {pet.allergies}
                </p>
              ) : null}
              {pet.notes ? (
                <p className="mt-2 text-[0.7rem] leading-relaxed text-ink-soft/70">{pet.notes}</p>
              ) : null}

              <details className="group mt-4">
                <summary className="flex cursor-pointer list-none items-center justify-between rounded-xl bg-sand/35 px-3.5 py-2.5 text-[0.75rem] font-semibold text-ink transition hover:bg-sand/55 [&::-webkit-details-marker]:hidden">
                  Edit profil
                  <span className="text-[0.65rem] font-normal text-ink-soft/60">klik untuk buka</span>
                </summary>
                <form action={updatePetAction} className="mt-3">
                  <input type="hidden" name="id" value={pet.id} />
                  <PetFields pet={pet} />
                  <div className="mt-3 flex gap-2">
                    <Button type="submit" size="sm" className="flex-1">
                      Simpan perubahan
                    </Button>
                  </div>
                </form>
                <form action={deletePetAction} className="mt-2">
                  <input type="hidden" name="id" value={pet.id} />
                  <ConfirmSubmit
                    message={`Hapus profil ${pet.name}? Riwayat reservasi tetap tersimpan.`}
                    className="w-full rounded-xl px-3 py-2 text-[0.7rem] font-semibold text-coral-dark transition hover:bg-coral-light"
                  >
                    Hapus profil hewan
                  </ConfirmSubmit>
                </form>
              </details>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
