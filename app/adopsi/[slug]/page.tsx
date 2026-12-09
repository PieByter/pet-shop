import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronRight,
  Heart,
  HeartHandshake,
  Home,
  MapPin,
  ShieldCheck,
  Sparkles,
  Syringe,
} from "lucide-react";

import { HeartButton } from "@/components/adoption/heart-button";
import { ShareButton } from "@/components/adoption/share-button";
import { toggleFavoriteAction } from "@/app/actions/adoption";
import { AdoptionPetCard } from "@/components/adoption-pet-card";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { PetVisual } from "@/components/ui/pet-visual";
import { getAuthContext } from "@/lib/auth";
import { ADOPTION_STATUS_META, APPLICATION_STATUS_META, SPECIES_EMOJI, SPECIES_LABEL } from "@/lib/constants";
import { getAdoptablePetBySlug } from "@/lib/data/public";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { formatIDR, formatPetAge } from "@/lib/utils";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const { pet } = await getAdoptablePetBySlug(slug);
  if (!pet) return { title: "Hewan tidak ditemukan" };
  return {
    title: `${pet.name} mencari rumah`,
    description: pet.description?.slice(0, 180) ?? `Kenalan dengan ${pet.name} dan ajukan adopsi.`,
  };
}

export default async function AdoptionPetDetailPage({ params }: Props) {
  const { slug } = await params;
  const [{ pet, related }, auth] = await Promise.all([
    getAdoptablePetBySlug(slug),
    getAuthContext(),
  ]);
  if (!pet) notFound();

  const supabase = createSupabaseAdminClient();
  let favorite = false;
  let existingApplication:
    | { id: string; status: string }
    | null = null;

  if (auth.user && supabase) {
    const [{ data: favoriteRow }, { data: applicationRow }] = await Promise.all([
      supabase
        .from("adoption_favorites")
        .select("adoptable_pet_id")
        .eq("user_id", auth.user.id)
        .eq("adoptable_pet_id", pet.id)
        .maybeSingle(),
      supabase
        .from("adoption_applications")
        .select("id, status")
        .eq("user_id", auth.user.id)
        .eq("adoptable_pet_id", pet.id)
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle(),
    ]);
    favorite = Boolean(favoriteRow);
    existingApplication = applicationRow
      ? { id: applicationRow.id as string, status: applicationRow.status as string }
      : null;
  }

  const status = ADOPTION_STATUS_META[pet.status] ?? ADOPTION_STATUS_META.available;
  const adopted = pet.status === "adopted";
  const activeApplication = existingApplication
    ? ["submitted", "reviewing", "interview", "approved"].includes(existingApplication.status)
    : false;

  return (
    <>
      <div className="border-b border-sand-dark/40 bg-sand/25">
        <div className="container-page flex items-center gap-1.5 overflow-x-auto py-3 text-[0.7rem] text-ink-soft/65">
          <Link href="/" className="hover:text-moss">Beranda</Link>
          <ChevronRight className="h-3 w-3 shrink-0" />
          <Link href="/adopsi" className="hover:text-moss">Adopsi</Link>
          <ChevronRight className="h-3 w-3 shrink-0" />
          <span className="text-ink">{pet.name}</span>
        </div>
      </div>

      <section className="container-page py-8 md:py-12">
        <div className="grid gap-8 lg:grid-cols-[0.95fr_1.05fr] lg:gap-12">
          <div>
            <PetVisual
              name={pet.name}
              emoji={SPECIES_EMOJI[pet.species] ?? "🐾"}
              imageUrl={pet.photos?.[0]}
              priority
              className="aspect-[4/4.3] w-full rounded-[2.2rem] shadow-[0_30px_60px_-40px_rgba(24,35,27,0.5)]"
              sizes="(min-width: 1024px) 50vw, 100vw"
            >
              <div className="absolute left-4 top-4 flex flex-wrap gap-1.5">
                <Badge tone={status.tone}>{status.label}</Badge>
                {pet.is_featured ? <Badge tone="moss">Pilihan</Badge> : null}
              </div>
              <div className="absolute bottom-4 left-4 flex gap-2">
                <span className="rounded-full bg-white/85 px-3 py-1.5 text-[0.66rem] font-semibold text-ink backdrop-blur">
                  {pet.breed ?? SPECIES_LABEL[pet.species]}
                </span>
                <span className="rounded-full bg-white/85 px-3 py-1.5 text-[0.66rem] font-semibold text-ink backdrop-blur">
                  {formatPetAge(pet.age_months)}
                </span>
              </div>
            </PetVisual>

            <div className="mt-4 grid grid-cols-3 gap-2">
              {[
                { label: "Jenis kelamin", value: pet.sex === "jantan" ? "Jantan" : pet.sex === "betina" ? "Betina" : "—" },
                { label: "Ukuran", value: pet.size ? pet.size[0].toUpperCase() + pet.size.slice(1) : "—" },
                { label: "Lokasi", value: pet.city ?? "Jakarta" },
              ].map((item) => (
                <div key={item.label} className="rounded-2xl border border-sand-dark/45 bg-cream-soft px-3 py-3 text-center">
                  <p className="text-[0.6rem] uppercase tracking-wide text-ink-soft/50">{item.label}</p>
                  <p className="mt-1 text-[0.76rem] font-semibold text-ink">{item.value}</p>
                </div>
              ))}
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between gap-3">
              <p className="eyebrow">Kenalan dengan</p>
              <ShareButton title={`${pet.name} mencari rumah`} text={`Kenalan dengan ${pet.name} di Pawnesia.`} />
            </div>
            <h1 className="mt-2 text-[2.7rem] leading-[1.03] md:text-[3.6rem]">{pet.name}</h1>
            <p className="mt-1 text-sm text-ink-soft/70">
              {SPECIES_LABEL[pet.species]} · {pet.breed ?? "Ras campuran"} · {pet.city ?? "Jakarta"}
            </p>

            <div className="mt-4 flex flex-wrap gap-2">
              {pet.temperament
                ? pet.temperament.split(",").map((trait) => (
                    <span key={trait} className="rounded-full bg-sand/45 px-3 py-1.5 text-[0.68rem] font-medium text-ink-soft">
                      {trait.trim()}
                    </span>
                  ))
                : null}
            </div>

            <p className="mt-5 text-[0.9rem] leading-relaxed text-ink-soft">{pet.description}</p>

            <div className="mt-5 grid gap-2 sm:grid-cols-2">
              <div className="flex items-center gap-2.5 rounded-2xl border border-sand-dark/45 bg-cream-soft px-3.5 py-3">
                <span className={`grid h-8 w-8 place-items-center rounded-full ${pet.vaccinated ? "bg-sage text-moss" : "bg-sand text-ink-soft/50"}`}>
                  <Syringe className="h-4 w-4" />
                </span>
                <div>
                  <p className="text-[0.6rem] uppercase tracking-wide text-ink-soft/50">Vaksinasi</p>
                  <p className="text-[0.76rem] font-semibold text-ink">{pet.vaccinated ? "Sudah lengkap" : "Dalam proses"}</p>
                </div>
              </div>
              <div className="flex items-center gap-2.5 rounded-2xl border border-sand-dark/45 bg-cream-soft px-3.5 py-3">
                <span className={`grid h-8 w-8 place-items-center rounded-full ${pet.sterilized ? "bg-sage text-moss" : "bg-sand text-ink-soft/50"}`}>
                  <ShieldCheck className="h-4 w-4" />
                </span>
                <div>
                  <p className="text-[0.6rem] uppercase tracking-wide text-ink-soft/50">Sterilisasi</p>
                  <p className="text-[0.76rem] font-semibold text-ink">{pet.sterilized ? "Sudah" : "Belum / menunggu usia"}</p>
                </div>
              </div>
            </div>

            <div className="mt-4 rounded-2xl bg-sand/35 px-4 py-3.5">
              <div className="flex items-center justify-between text-[0.78rem]">
                <span className="text-ink-soft">Biaya adopsi</span>
                <span className="font-bold text-ink">
                  {pet.adoption_fee > 0 ? formatIDR(pet.adoption_fee) : "Gratis"}
                </span>
              </div>
              <p className="mt-1 text-[0.64rem] leading-relaxed text-ink-soft/60">
                {pet.adoption_fee > 0
                  ? "Menutup sebagian biaya vaksin dan perawatan. Bukan harga hewan."
                  : "Tidak ada biaya. Kami hanya meminta komitmen perawatan yang baik."}
              </p>
            </div>

            <div className="mt-5 flex flex-wrap gap-2.5">
              {adopted ? (
                <div className="flex items-center gap-2 rounded-full bg-sage px-5 py-3 text-sm font-semibold text-moss-dark">
                  <Home className="h-4 w-4" /> Sudah menemukan rumah 🎉
                </div>
              ) : activeApplication && existingApplication ? (
                <ButtonLink href={`/akun/adopsi/${existingApplication.id}`} size="lg">
                  Lihat pengajuanmu <ArrowRight className="h-4 w-4" />
                </ButtonLink>
              ) : (
                <ButtonLink href={`/adopsi/${pet.slug}/ajukan`} size="lg">
                  <HeartHandshake className="h-4 w-4" /> Ajukan adopsi
                </ButtonLink>
              )}

              {!adopted ? (
                <form action={toggleFavoriteAction}>
                  <input type="hidden" name="pet_id" value={pet.id} />
                  <input type="hidden" name="return_to" value={`/adopsi/${pet.slug}`} />
                  <HeartButton favorite={favorite} />
                </form>
              ) : null}
            </div>
            {!auth.user && !adopted ? (
              <p className="mt-2 text-[0.68rem] text-ink-soft/55">
                Kamu akan diminta masuk sebelum mengisi formulir adopsi.
              </p>
            ) : null}

            <div className="mt-5 rounded-2xl border border-moss/20 bg-sage/30 px-4 py-3 text-[0.7rem] leading-relaxed text-ink-soft">
              <p className="flex items-center gap-1.5 font-semibold text-moss-dark">
                <Sparkles className="h-3.5 w-3.5" /> Asal hewan
              </p>
              <p className="mt-1">{pet.origin ?? "Rescue mitra Pawnesia"}</p>
            </div>
          </div>
        </div>
      </section>

      <section className="container-page pb-14">
        <div className="grid gap-4 lg:grid-cols-3">
          <div className="rounded-[1.75rem] border border-sand-dark/45 bg-cream-soft p-5 lg:col-span-2">
            <h2 className="text-2xl">Rumah yang cocok untuk {pet.name}</h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {[
                "Komitmen jangka panjang (10–15 tahun)",
                "Rumah aman, tidak mudah kabur",
                "Bersedia vaksin & sterilisasi rutin",
                "Meluangkan waktu bermain setiap hari",
                "Siap konsultasi ke dokter hewan",
                "Tidak akan dijual atau ditinggalkan",
              ].map((item) => (
                <p key={item} className="flex items-start gap-2 text-[0.78rem] leading-relaxed text-ink-soft">
                  <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-moss" /> {item}
                </p>
              ))}
            </div>
          </div>

          <div className="rounded-[1.75rem] border border-sand-dark/45 bg-cream-soft p-5">
            <p className="flex items-center gap-2 text-sm font-semibold text-ink">
              <MapPin className="h-4 w-4 text-coral" /> Lokasi & serah terima
            </p>
            <p className="mt-2 text-[0.76rem] leading-relaxed text-ink-soft/75">
              {pet.name} saat ini di {pet.city ?? "Jakarta"}. Serah terima dilakukan di Pawnesia
              Kebayoran Baru atau lokasi mitra.
            </p>
            <div className="mt-3 flex items-center gap-2 text-[0.7rem] text-ink-soft/60">
              <Heart className="h-3.5 w-3.5 text-coral" />
              {favorite ? "Tersimpan di favoritmu" : "Simpan sebagai favorit"}
            </div>
          </div>
        </div>

        <div className="mt-4 rounded-[1.75rem] border border-sand-dark/45 bg-sand/25 p-5">
          <h2 className="text-xl">Alur adopsi</h2>
          <div className="mt-4 flex flex-col gap-3 md:flex-row">
            {[
              { title: "Ajukan", text: "Isi formulir & unggah identitas." },
              { title: "Verifikasi", text: "Tim meninjau & mewawancarai." },
              { title: "Perjanjian", text: "Tanda tangan digital bila disetujui." },
              { title: "Serah terima", text: "Bawa pulang & follow-up berkala." },
            ].map((step, index) => (
              <div key={step.title} className="flex flex-1 items-start gap-2">
                <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-moss text-[0.65rem] font-bold text-cream-soft">
                  {index + 1}
                </span>
                <div>
                  <p className="text-[0.78rem] font-semibold text-ink">{step.title}</p>
                  <p className="text-[0.66rem] leading-relaxed text-ink-soft/65">{step.text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {related.length > 0 ? (
        <section className="container-page pb-16">
          <div className="flex items-end justify-between">
            <div>
              <p className="eyebrow mb-2">Teman lainnya</p>
              <h2 className="text-2xl md:text-3xl">Mungkin kamu juga jatuh cinta</h2>
            </div>
            <Link href="/adopsi" className="text-sm font-semibold text-moss">Lihat semua →</Link>
          </div>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((item) => (
              <AdoptionPetCard key={item.id} pet={item} />
            ))}
          </div>
        </section>
      ) : null}
    </>
  );
}
