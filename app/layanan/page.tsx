import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  Check,
  Clock3,
  HeartPulse,
  Scissors,
  ShieldCheck,
  Sparkles,
  Stethoscope,
  Syringe,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { SectionHeading } from "@/components/ui/section-heading";
import { getPublicServices } from "@/lib/data/public";
import { formatIDR } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Grooming & Klinik",
  description:
    "Booking grooming, konsultasi dokter hewan, dan vaksinasi dengan jadwal real-time dan groomer berpengalaman.",
};

export const dynamic = "force-dynamic";

const categoryMeta = {
  grooming: { emoji: "🛁", label: "Grooming", tone: "sage" as const },
  klinik: { emoji: "🩺", label: "Klinik", tone: "sky" as const },
  vaksin: { emoji: "💉", label: "Vaksinasi", tone: "gold" as const },
};

export default async function ServicesPage() {
  const { services, staff } = await getPublicServices();

  return (
    <>
      <section className="relative overflow-hidden">
        <div className="container-page grid gap-8 py-12 md:py-20 lg:grid-cols-[1fr_0.75fr] lg:items-center">
          <div>
            <Badge tone="moss">
              <Scissors className="h-3 w-3" /> Grooming · Klinik · Vaksin
            </Badge>
            <h1 className="mt-4 max-w-2xl text-[2.8rem] leading-[1.03] md:text-[3.9rem]">
              Mereka keluar lebih{" "}
              <span className="italic text-moss">bersih, sehat,</span> dan wangi.
            </h1>
            <p className="mt-4 max-w-xl text-[0.95rem] leading-relaxed text-ink-soft">
              Groomer sabar, dokter hewan mitra, dan jadwal yang benar-benar dipegang. Pilih
              layanan, hewan, tanggal, dan staf — tanpa antre.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <ButtonLink href="/layanan/booking" size="lg">
                Booking sekarang <ArrowRight className="h-4 w-4" />
              </ButtonLink>
              <ButtonLink href="/klinik" variant="secondary" size="lg">
                Konsultasi dokter
              </ButtonLink>
            </div>
            <div className="mt-5 flex flex-wrap gap-4 text-[0.7rem] text-ink-soft/65">
              <span className="flex items-center gap-1.5"><ShieldCheck className="h-3.5 w-3.5 text-moss" /> Alat disterilkan</span>
              <span className="flex items-center gap-1.5"><HeartPulse className="h-3.5 w-3.5 text-moss" /> Pendekatan rendah stres</span>
              <span className="flex items-center gap-1.5"><Clock3 className="h-3.5 w-3.5 text-moss" /> Slot & estimasi real-time</span>
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-md">
            <div className="rounded-[2.2rem] border border-sand-dark/50 bg-gradient-to-br from-[#f5e4d5] via-[#fbf4e8] to-[#e0ece0] p-5 shadow-soft">
              <div className="grid grid-cols-2 gap-3">
                {[
                  { emoji: "🛁", label: "Mandi & blow dry", tone: "bg-white/70" },
                  { emoji: "✂️", label: "Potong & trim", tone: "bg-white/70" },
                  { emoji: "🩺", label: "Cek kesehatan", tone: "bg-white/70" },
                  { emoji: "💉", label: "Vaksin rutin", tone: "bg-white/70" },
                ].map((item) => (
                  <div key={item.label} className={`${item.tone} flex flex-col items-center justify-center rounded-2xl px-3 py-6 text-center backdrop-blur`}>
                    <span className="text-3xl">{item.emoji}</span>
                    <span className="mt-2 text-[0.72rem] font-semibold text-ink">{item.label}</span>
                  </div>
                ))}
              </div>
              <div className="mt-3 flex items-center justify-between rounded-2xl bg-moss px-4 py-3 text-cream-soft">
                <div>
                  <p className="text-[0.62rem] uppercase tracking-wide text-cream-soft/60">Grooming mulai</p>
                  <p className="text-sm font-bold">{formatIDR(125000)}</p>
                </div>
                <span className="text-2xl">🐩</span>
              </div>
            </div>
            <span className="absolute -right-2 -top-3 rotate-6 rounded-xl bg-gold px-3 py-2 text-[0.66rem] font-bold text-ink shadow-soft">
              Staf favorit? Bisa pilih ✨
            </span>
          </div>
        </div>
      </section>

      <section className="bg-sand/35 py-14 md:py-20">
        <div className="container-page">
          <SectionHeading
            eyebrow="Layanan kami"
            title="Perawatan yang tepat, oleh orang yang tepat"
            description="Setiap layanan punya durasi, harga, dan tim yang transparan."
          />
          <div className="mt-8 grid gap-4 md:grid-cols-2">
            {services.map((service) => {
              const meta = categoryMeta[service.category] ?? categoryMeta.grooming;
              return (
                <article key={service.id} className="flex flex-col rounded-[1.8rem] border border-sand-dark/50 bg-cream-soft p-5 md:p-6">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <span className="grid h-12 w-12 place-items-center rounded-2xl bg-sand/50 text-2xl">{meta.emoji}</span>
                      <div>
                        <Badge tone={meta.tone}>{meta.label}</Badge>
                        <h2 className="mt-1.5 text-xl">{service.name}</h2>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-[0.95rem] font-bold text-ink">{formatIDR(service.price)}</p>
                      <p className="text-[0.62rem] text-ink-soft/55">{service.duration_minutes} menit</p>
                    </div>
                  </div>
                  <p className="mt-3 flex-1 text-[0.8rem] leading-relaxed text-ink-soft/85">{service.description}</p>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {service.species.map((species) => (
                      <span key={species} className="rounded-full bg-sand/45 px-2.5 py-1 text-[0.62rem] text-ink-soft">
                        {species === "kucing" ? "🐱 Kucing" : species === "anjing" ? "🐶 Anjing" : "🐾 Hewan kecil"}
                      </span>
                    ))}
                  </div>
                  <Link
                    href={`/layanan/booking?service=${service.slug}`}
                    className="mt-4 inline-flex h-10 items-center justify-center gap-2 rounded-full border border-moss/25 bg-white text-[0.78rem] font-semibold text-moss transition hover:bg-moss hover:text-cream-soft"
                  >
                    Pilih jadwal <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <section className="container-page pb-6 pt-2 md:pb-10">
        <div className="rounded-[2rem] border border-sand-dark/45 bg-gradient-to-br from-sage/50 via-cream-soft to-gold-light/50 p-5 md:p-7">
          <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
            <div>
              <p className="eyebrow mb-2">Antrean terjadwal</p>
              <h2 className="text-2xl md:text-3xl">Booking mandi & grooming tanpa menumpuk.</h2>
              <p className="mt-2 max-w-2xl text-[0.82rem] leading-relaxed text-ink-soft">
                Setiap slot dibatasi jumlah groomer yang bertugas. Kamu langsung mendapat nomor
                antrean, perkiraan mulai, dan estimasi selesai — staf memantau antrean dari papan
                khusus.
              </p>
            </div>
            <ButtonLink href="/layanan/booking?service=mandi-kucing" size="lg" className="shrink-0">
              Booking mandi sekarang <ArrowRight className="h-4 w-4" />
            </ButtonLink>
          </div>
          <div className="mt-5 grid gap-2 sm:grid-cols-3">
            {[
              { emoji: "🧮", title: "Kapasitas per slot", text: "Tidak ada dua hewan untuk satu groomer di waktu yang sama." },
              { emoji: "🎟️", title: "Nomor antrean", text: "Nomor dibuat otomatis sesuai urutan jam booking." },
              { emoji: "⏱️", title: "Estimasi selesai", text: "Dihitung dari durasi layanan dan terlihat di akun." },
            ].map((item) => (
              <div key={item.title} className="flex items-start gap-2.5 rounded-2xl bg-cream-soft/80 px-3.5 py-3">
                <span className="text-xl">{item.emoji}</span>
                <div>
                  <p className="text-[0.76rem] font-semibold text-ink">{item.title}</p>
                  <p className="mt-0.5 text-[0.66rem] leading-relaxed text-ink-soft/65">{item.text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="container-page py-14 md:py-20">
        <div className="grid gap-4 lg:grid-cols-[0.8fr_1.2fr] lg:items-center">
          <div>
            <p className="eyebrow mb-2">Tim kami</p>
            <h2 className="text-3xl md:text-[2.6rem]">Tangan yang sabar, pengalaman bertahun-tahun.</h2>
            <p className="mt-3 text-sm leading-relaxed text-ink-soft">
              Setiap staf menjalani pelatihan penanganan rendah stres dan protokol kebersihan.
              Kamu bisa memilih staf favorit saat booking.
            </p>
            <ButtonLink href="/layanan/booking" className="mt-5" variant="secondary">
              Pilih staf & jadwal
            </ButtonLink>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {staff.map((person) => (
              <div key={person.id} className="rounded-[1.5rem] border border-sand-dark/50 bg-cream-soft p-4">
                <div className="flex items-center gap-3">
                  <span className="grid h-11 w-11 place-items-center rounded-full bg-sage text-lg">
                    {person.role_title.toLowerCase().includes("dokter") ? "🩺" : "✂️"}
                  </span>
                  <div>
                    <p className="text-[0.82rem] font-semibold text-ink">{person.name}</p>
                    <p className="text-[0.65rem] text-ink-soft/60">{person.role_title}</p>
                  </div>
                </div>
                <p className="mt-2.5 text-[0.7rem] leading-relaxed text-ink-soft/75">{person.bio}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="container-page pb-16">
        <div className="grid gap-4 md:grid-cols-3">
          {[
            { icon: Stethoscope, title: "Konsultasi tenang", text: "Ruang terpisah untuk kucing dan anjing." },
            { icon: Syringe, title: "Catatan vaksin digital", text: "Riwayat vaksin tersimpan di profil hewan." },
            { icon: Sparkles, title: "Setelah grooming", text: "Rekomendasi perawatan rumah yang personal." },
          ].map((item) => (
            <div key={item.title} className="flex items-start gap-3 rounded-[1.5rem] border border-sand-dark/45 bg-cream-soft p-5">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-sage text-moss">
                <item.icon className="h-4 w-4" />
              </span>
              <div>
                <p className="text-[0.8rem] font-semibold text-ink">{item.title}</p>
                <p className="mt-0.5 text-[0.7rem] leading-relaxed text-ink-soft/70">{item.text}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
