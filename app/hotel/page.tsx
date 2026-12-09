import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  Camera,
  Check,
  ClipboardList,
  Clock3,
  HeartPulse,
  Hotel,
  ShieldCheck,
  Sparkles,
  Star,
  Syringe,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { PetVisual } from "@/components/ui/pet-visual";
import { SectionHeading } from "@/components/ui/section-heading";
import { getPublicRoomTypes } from "@/lib/data/public";
import { formatIDR } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Pet Hotel",
  description:
    "Pet hotel nyaman untuk kucing dan anjing dengan kamar berpendingin, kamera 24 jam, laporan harian, dan add-on grooming.",
};

export const dynamic = "force-dynamic";

const steps = [
  { title: "Pilih tanggal & kamar", text: "Cek ketersediaan real-time dan pilih tipe kamar yang sesuai.", emoji: "🗓️" },
  { title: "Unggah kartu vaksin", text: "Lengkapi data kesehatan, alergi, dan kontak darurat.", emoji: "💉" },
  { title: "Bayar deposit", text: "Amankan kamar dengan deposit 30% melalui pembayaran aman.", emoji: "💳" },
  { title: "Terima laporan harian", text: "Ikuti kabar, foto, dan catatan makan dari staf setiap hari.", emoji: "📸" },
];

export default async function HotelPage() {
  const { rooms } = await getPublicRoomTypes();

  return (
    <>
      <section className="relative overflow-hidden bg-moss text-cream-soft">
        <div className="paw-pattern pointer-events-none absolute inset-0 opacity-10" />
        <span className="pointer-events-none absolute -bottom-16 right-0 select-none text-[18rem] leading-none opacity-15 md:right-16 md:text-[26rem]">
          🐕
        </span>
        <div className="container-page relative grid gap-10 py-14 md:py-20 lg:grid-cols-[1fr_0.8fr] lg:items-center">
          <div>
            <Badge tone="gold" className="border-transparent bg-gold text-ink">
              <Hotel className="h-3 w-3" /> Pet Hotel Pawnesia
            </Badge>
            <h1 className="mt-4 max-w-2xl text-[2.8rem] leading-[1.03] text-cream-soft md:text-[3.9rem]">
              Pergi dengan tenang, mereka tetap{" "}
              <span className="italic text-gold">bahagia.</span>
            </h1>
            <p className="mt-4 max-w-xl text-[0.95rem] leading-relaxed text-cream-soft/70">
              Kamar berpendingin, kamera 24 jam, rutinitas main, dan laporan harian langsung ke
              akunmu. Untuk kucing dan anjing, dengan tim yang benar-benar menyayangi hewan.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <ButtonLink href="/hotel/reservasi" variant="gold" size="lg">
                Cek ketersediaan <ArrowRight className="h-4 w-4" />
              </ButtonLink>
              <a
                href="https://wa.me/6281234567890"
                target="_blank"
                rel="noreferrer"
                className="inline-flex h-12 items-center rounded-full border border-cream-soft/20 px-6 text-sm font-semibold text-cream-soft transition hover:bg-cream-soft/10"
              >
                Tanya dulu
              </a>
            </div>
            <div className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-[0.7rem] text-cream-soft/60">
              <span className="flex items-center gap-1.5"><Star className="h-3.5 w-3.5 fill-gold text-gold" /> 4,9 dari 380+ penitipan</span>
              <span className="flex items-center gap-1.5"><Camera className="h-3.5 w-3.5 text-gold" /> Kamera 24 jam</span>
              <span className="flex items-center gap-1.5"><ShieldCheck className="h-3.5 w-3.5 text-gold" /> Staf terlatih</span>
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-md">
            <div className="rounded-[2.2rem] border-[6px] border-cream-soft/20 bg-cream-soft p-2 shadow-2xl">
              <PetVisual
                name="Hotel"
                emoji="🏡"
                className="aspect-[4/3.2] w-full rounded-[1.6rem] bg-[#f4e1cb]"
                priority
              />
              <div className="flex items-center justify-between px-2 py-3">
                <div>
                  <p className="text-[0.65rem] font-semibold uppercase tracking-wide text-moss/60">Hari ini</p>
                  <p className="text-sm font-semibold text-ink">Mochi sedang bermain</p>
                </div>
                <span className="flex items-center gap-1 rounded-full bg-sage px-2.5 py-1 text-[0.65rem] font-semibold text-moss">
                  <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-moss" /> Live
                </span>
              </div>
            </div>
            <div className="absolute -left-3 top-8 rounded-2xl border border-sand-dark/30 bg-cream-soft px-3 py-2 text-ink shadow-soft">
              <p className="text-[0.6rem] text-ink-soft/60">Laporan hari ke-2</p>
              <p className="text-[0.72rem] font-semibold">Makan habis · Main 30 menit</p>
            </div>
            <div className="absolute -bottom-3 -right-2 rounded-2xl border border-sand-dark/30 bg-gold px-3 py-2 text-ink shadow-soft">
              <p className="text-[0.6rem] font-semibold uppercase tracking-wide">Mulai dari</p>
              <p className="text-sm font-bold">{formatIDR(175000)}/malam</p>
            </div>
          </div>
        </div>
      </section>

      <section className="container-page py-14 md:py-20">
        <SectionHeading
          eyebrow="Kamar & suite"
          title="Ruang yang terasa seperti rumah"
          description="Setiap kamar punya kapasitas, fasilitas, dan tarif yang jelas. Pilih sesuai kebutuhan hewanmu."
          href="/hotel/reservasi"
          linkLabel="Cek ketersediaan"
        />
        <div className="mt-8 grid gap-4 md:grid-cols-2">
          {rooms.map((room, index) => (
            <article key={room.id} className="group overflow-hidden rounded-[1.9rem] border border-sand-dark/50 bg-cream-soft p-3">
              <PetVisual
                name={room.name}
                emoji={room.species === "anjing" ? "🐶" : "🐱"}
                imageUrl={room.image_url}
                className="aspect-[16/9] w-full"
                sizes="(min-width: 1024px) 50vw, 100vw"
              >
                <div className="absolute left-3 top-3 flex gap-1.5">
                  <Badge tone="moss">{room.species === "anjing" ? "Anjing" : "Kucing"}</Badge>
                  {index === 3 ? <Badge tone="gold">VIP</Badge> : null}
                </div>
              </PetVisual>
              <div className="p-3 pt-4">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <h2 className="text-2xl">{room.name}</h2>
                    <p className="text-[0.7rem] text-ink-soft/65">{room.size_label}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-[1.05rem] font-bold text-ink">{formatIDR(room.price_per_night)}</p>
                    <p className="text-[0.62rem] text-ink-soft/55">per malam</p>
                  </div>
                </div>
                <p className="mt-2 text-[0.8rem] leading-relaxed text-ink-soft/85">{room.description}</p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {room.facilities.map((facility) => (
                    <span key={facility} className="inline-flex items-center gap-1 rounded-full bg-sand/45 px-2.5 py-1 text-[0.62rem] text-ink-soft">
                      <Check className="h-2.5 w-2.5 text-moss" /> {facility}
                    </span>
                  ))}
                </div>
                <Link
                  href={`/hotel/reservasi?room=${room.slug}`}
                  className="mt-4 inline-flex h-10 items-center gap-2 rounded-full bg-moss px-5 text-[0.78rem] font-semibold text-cream-soft transition group-hover:bg-moss-dark"
                >
                  Pilih kamar <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="bg-sand/35 py-14 md:py-20">
        <div className="container-page">
          <SectionHeading
            eyebrow="Cara kerjanya"
            title="Tenang di sana, update di sini"
            description="Empat langkah sederhana, tanpa perlu bolak-balik chat."
            align="center"
          />
          <div className="mt-9 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((step, index) => (
              <div key={step.title} className="rounded-[1.6rem] border border-sand-dark/45 bg-cream-soft p-5">
                <div className="flex items-center justify-between">
                  <span className="grid h-10 w-10 place-items-center rounded-full bg-sage text-xl">{step.emoji}</span>
                  <span className="font-display text-3xl font-semibold text-sand-dark">0{index + 1}</span>
                </div>
                <h3 className="mt-4 text-lg">{step.title}</h3>
                <p className="mt-1.5 text-[0.76rem] leading-relaxed text-ink-soft/80">{step.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="container-page py-14 md:py-20">
        <div className="grid gap-4 lg:grid-cols-3">
          <div className="rounded-[1.8rem] border border-sand-dark/45 bg-cream-soft p-6 lg:col-span-2">
            <p className="eyebrow mb-2">Kenapa Pawnesia</p>
            <h2 className="text-3xl">Bukan sekadar menitipkan.</h2>
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              {[
                { icon: Camera, title: "Kamera & laporan harian", text: "Lihat kabar terbaru lewat foto dan catatan staf." },
                { icon: HeartPulse, title: "Protokol kesehatan", text: "Kartu vaksin wajib, area terpisah per jenis hewan." },
                { icon: Sparkles, title: "Rutinitas & main", text: "Jadwal makan, jalan, dan bermain disesuaikan." },
                { icon: Syringe, title: "Dokter hewan mitra", text: "Siaga untuk kondisi darurat selama penitipan." },
              ].map((item) => (
                <div key={item.title} className="flex gap-3">
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-sage text-moss">
                    <item.icon className="h-4 w-4" />
                  </span>
                  <div>
                    <p className="text-[0.82rem] font-semibold text-ink">{item.title}</p>
                    <p className="mt-0.5 text-[0.72rem] leading-relaxed text-ink-soft/75">{item.text}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-[1.8rem] bg-ink p-6 text-cream-soft">
            <p className="flex items-center gap-1.5 text-[0.65rem] font-bold uppercase tracking-[0.18em] text-gold">
              <ClipboardList className="h-3 w-3" /> Syarat penitipan
            </p>
            <ul className="mt-4 space-y-3 text-[0.78rem] leading-relaxed text-cream-soft/75">
              {[
                "Kartu vaksin yang masih berlaku",
                "Usia minimal 4 bulan",
                "Bebas kutu & jamur saat masuk",
                "Makanan/obat berlabel jelas",
                "Kontak darurat aktif",
              ].map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-gold" /> {item}
                </li>
              ))}
            </ul>
            <p className="mt-5 flex items-start gap-1.5 text-[0.68rem] leading-relaxed text-cream-soft/45">
              <Clock3 className="mt-0.5 h-3.5 w-3.5 shrink-0" /> Check-in 12.00–18.00 WIB, check-out maks. 12.00 WIB.
            </p>
            <ButtonLink href="/hotel/reservasi" variant="gold" size="sm" className="mt-5 w-full">
              Mulai reservasi
            </ButtonLink>
          </div>
        </div>
      </section>
    </>
  );
}
