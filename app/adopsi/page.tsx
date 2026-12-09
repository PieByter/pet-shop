import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Check, HeartHandshake, Home, Search, ShieldCheck, Sparkles } from "lucide-react";

import { AdoptionPetCard } from "@/components/adoption-pet-card";
import { ButtonLink } from "@/components/ui/button";
import { SectionHeading } from "@/components/ui/section-heading";
import { getAdoptablePets, getAdoptionCities } from "@/lib/data/public";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Adopsi hewan",
  description:
    "Temukan kucing dan anjing yang mencari rumah. Proses adopsi transparan dengan verifikasi, perjanjian, dan pendampingan.",
};

export const dynamic = "force-dynamic";

const speciesOptions = [
  { value: "", label: "Semua" },
  { value: "kucing", label: "🐱 Kucing" },
  { value: "anjing", label: "🐶 Anjing" },
];

const sizeOptions = [
  { value: "", label: "Semua ukuran" },
  { value: "kecil", label: "Kecil" },
  { value: "sedang", label: "Sedang" },
  { value: "besar", label: "Besar" },
];

const ageOptions = [
  { value: "", label: "Semua usia" },
  { value: "anak", label: "< 1 tahun" },
  { value: "dewasa", label: "1–7 tahun" },
  { value: "senior", label: "7+ tahun" },
];

const sexOptions = [
  { value: "", label: "Semua" },
  { value: "jantan", label: "Jantan" },
  { value: "betina", label: "Betina" },
];

export default async function AdoptionPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const query = await searchParams;
  const filters = {
    species: typeof query.species === "string" ? query.species : "",
    size: typeof query.size === "string" ? query.size : "",
    age: typeof query.age === "string" ? query.age : "",
    sex: typeof query.sex === "string" ? query.sex : "",
    city: typeof query.city === "string" ? query.city : "",
    q: typeof query.q === "string" ? query.q : "",
  };

  const [{ pets }, cities] = await Promise.all([getAdoptablePets(filters), getAdoptionCities()]);
  const activeFilters = Object.values(filters).filter(Boolean).length;

  return (
    <>
      <section className="relative overflow-hidden border-b border-sand-dark/40 bg-[#f7e9e2]">
        <div className="paw-pattern pointer-events-none absolute inset-0 opacity-30" />
        <div className="container-page relative grid gap-8 py-12 md:py-16 lg:grid-cols-[1fr_0.7fr] lg:items-center">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/70 px-3 py-1.5 text-[0.68rem] font-bold uppercase tracking-[0.16em] text-coral-dark">
              <HeartHandshake className="h-3.5 w-3.5" /> Adopsi dengan hati
            </span>
            <h1 className="mt-4 max-w-2xl text-[2.8rem] leading-[1.02] md:text-[3.8rem]">
              Mereka mencari rumah,{" "}
              <span className="italic text-coral-dark">bukan dijual.</span>
            </h1>
            <p className="mt-4 max-w-xl text-[0.95rem] leading-relaxed text-ink-soft">
              Setiap hewan sudah diperiksa, divaksin, dan melalui seleksi adopter. Kami percaya
              adopsi yang bertanggung jawab dimulai dari perkenalan yang jujur.
            </p>
            <div className="mt-6 flex flex-wrap gap-5">
              <div>
                <p className="text-2xl font-bold text-ink">{pets.length}</p>
                <p className="text-[0.68rem] text-ink-soft/65">sedang mencari rumah</p>
              </div>
              <div className="h-10 w-px bg-coral/20" />
              <div>
                <p className="text-2xl font-bold text-ink">100%</p>
                <p className="text-[0.68rem] text-ink-soft/65">diverifikasi manual</p>
              </div>
              <div className="h-10 w-px bg-coral/20" />
              <div>
                <p className="text-2xl font-bold text-ink">0</p>
                <p className="text-[0.68rem] text-ink-soft/65">transaksi jual-beli</p>
              </div>
            </div>
          </div>
          <div className="relative mx-auto flex w-full max-w-sm items-end justify-center gap-3">
            <div className="rotate-[-6deg] rounded-[2rem] border-4 border-white bg-[#f6dfd4] px-8 py-10 shadow-soft">
              <span className="text-7xl">🐱</span>
              <p className="mt-3 text-center font-display text-lg font-semibold text-ink">Mochi</p>
              <p className="text-center text-[0.62rem] text-ink-soft/60">Tenang & manja</p>
            </div>
            <div className="rotate-[5deg] rounded-[2rem] border-4 border-white bg-[#e8efe2] px-8 py-12 shadow-soft">
              <span className="text-7xl">🐶</span>
              <p className="mt-3 text-center font-display text-lg font-semibold text-ink">Bobi</p>
              <p className="text-center text-[0.62rem] text-ink-soft/60">Energik & ramah</p>
            </div>
            <span className="absolute -bottom-2 left-1/2 -translate-x-1/2 rounded-full bg-moss px-4 py-2 text-[0.66rem] font-bold text-cream-soft shadow-soft">
              Teman barumu mungkin di sini 🐾
            </span>
          </div>
        </div>
      </section>

      <section className="container-page py-10 md:py-14">
        <form action="/adopsi" method="get" className="rounded-[1.6rem] border border-sand-dark/50 bg-cream-soft p-4">
          <div className="grid gap-2 md:grid-cols-[1.3fr_repeat(5,1fr)_auto]">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-soft/40" />
              <input
                name="q"
                type="search"
                defaultValue={filters.q}
                placeholder="Cari nama, ras, temperamen…"
                className="field pl-9"
                aria-label="Cari hewan adopsi"
              />
            </div>
            <select name="species" defaultValue={filters.species} className="field" aria-label="Jenis hewan">
              {speciesOptions.map((option) => (
                <option key={option.value} value={option.value}>{option.label}</option>
              ))}
            </select>
            <select name="sex" defaultValue={filters.sex} className="field" aria-label="Jenis kelamin">
              {sexOptions.map((option) => (
                <option key={option.value} value={option.value}>{option.label}</option>
              ))}
            </select>
            <select name="size" defaultValue={filters.size} className="field" aria-label="Ukuran">
              {sizeOptions.map((option) => (
                <option key={option.value} value={option.value}>{option.label}</option>
              ))}
            </select>
            <select name="age" defaultValue={filters.age} className="field" aria-label="Usia">
              {ageOptions.map((option) => (
                <option key={option.value} value={option.value}>{option.label}</option>
              ))}
            </select>
            <select name="city" defaultValue={filters.city} className="field" aria-label="Lokasi">
              <option value="">Semua lokasi</option>
              {cities.map((city) => (
                <option key={city} value={city}>{city}</option>
              ))}
            </select>
            <button
              type="submit"
              className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-moss px-5 text-[0.8rem] font-semibold text-cream-soft transition hover:bg-moss-dark"
            >
              Cari
            </button>
          </div>
          {activeFilters > 0 ? (
            <div className="mt-2 flex justify-end">
              <Link href="/adopsi" className="text-[0.68rem] font-semibold text-ink-soft/60 underline">
                Reset filter
              </Link>
            </div>
          ) : null}
        </form>

        <div className="mt-7 flex items-center justify-between">
          <p className="text-[0.8rem] font-medium text-ink-soft">
            <span className="font-bold text-ink">{pets.length}</span> hewan ditemukan
          </p>
          <p className="text-[0.7rem] text-ink-soft/55">Diperbarui setiap hari</p>
        </div>

        {pets.length === 0 ? (
          <div className="mt-5 flex flex-col items-center rounded-[2rem] border border-dashed border-sand-dark bg-cream-soft px-6 py-16 text-center">
            <span className="grid h-20 w-20 place-items-center rounded-full bg-sand/50 text-4xl">🐾</span>
            <h2 className="mt-4 text-2xl">Belum ada yang cocok</h2>
            <p className="mt-2 max-w-sm text-sm text-ink-soft">
              Coba longgarkan filter. Atau simpan halaman ini dan cek lagi — listing baru muncul
              setiap minggu.
            </p>
            <Link href="/adopsi" className="mt-4 text-sm font-semibold text-moss underline">
              Lihat semua hewan
            </Link>
          </div>
        ) : (
          <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {pets.map((pet) => (
              <AdoptionPetCard key={pet.id} pet={pet} />
            ))}
          </div>
        )}
      </section>

      <section className="bg-sand/35 py-14 md:py-20">
        <div className="container-page">
          <SectionHeading
            eyebrow="Proses adopsi"
            title="Serius, tapi hangat"
            description="Kami ingin memastikan setiap hewan dan adopter benar-benar cocok — bukan sekadar cepat."
            align="center"
          />
          <div className="mx-auto mt-9 grid max-w-5xl gap-3 md:grid-cols-4">
            {[
              { icon: Search, title: "Kenalan", text: "Telusuri listing dan simpan favorit." },
              { icon: HeartHandshake, title: "Ajukan", text: "Isi formulir lengkap dengan jujur." },
              { icon: ShieldCheck, title: "Verifikasi", text: "Wawancara & kunjungan rumah." },
              { icon: Home, title: "Serah terima", text: "Tanda tangan perjanjian & follow-up." },
            ].map((step, index) => (
              <div key={step.title} className="relative rounded-[1.6rem] border border-sand-dark/45 bg-cream-soft p-5">
                <span className="absolute right-4 top-4 font-display text-2xl text-sand-dark">0{index + 1}</span>
                <span className="grid h-10 w-10 place-items-center rounded-full bg-sage text-moss">
                  <step.icon className="h-4 w-4" />
                </span>
                <h3 className="mt-4 text-lg">{step.title}</h3>
                <p className="mt-1 text-[0.72rem] leading-relaxed text-ink-soft/75">{step.text}</p>
              </div>
            ))}
          </div>

          <div className="mx-auto mt-8 flex max-w-3xl flex-wrap items-center justify-center gap-x-5 gap-y-2 text-[0.7rem] text-ink-soft/65">
            {["Tidak ada jual-beli hewan", "Vaksin & sterilisasi terdokumentasi", "Perjanjian adopsi digital", "Pendampingan setelah adopsi"].map((item) => (
              <span key={item} className="flex items-center gap-1.5">
                <Check className="h-3 w-3 text-moss" /> {item}
              </span>
            ))}
          </div>
        </div>
      </section>

      <section className="container-page py-14">
        <div className="flex flex-col items-center rounded-[2rem] bg-moss px-6 py-10 text-center text-cream-soft md:py-12">
          <Sparkles className="h-6 w-6 text-gold" />
          <h2 className="mt-3 max-w-xl text-2xl text-cream-soft md:text-3xl">
            Belum siap adopsi? Kamu tetap bisa membantu.
          </h2>
          <p className="mt-2 max-w-lg text-[0.82rem] leading-relaxed text-cream-soft/65">
            Bagikan listing, menjadi foster, atau dukung biaya vaksin. Setiap bantuan kecil berarti
            besar bagi mereka.
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-2">
            <ButtonLink href="/adopsi" variant="gold" size="sm">
              Bagikan listing
            </ButtonLink>
            <a
              href="https://wa.me/6281234567890"
              target="_blank"
              rel="noreferrer"
              className="inline-flex h-9 items-center rounded-full border border-cream-soft/20 px-4 text-[0.78rem] font-semibold text-cream-soft"
            >
              Jadi foster <ArrowRight className="ml-1.5 h-3.5 w-3.5" />
            </a>
          </div>
        </div>
      </section>
    </>
  );
}
