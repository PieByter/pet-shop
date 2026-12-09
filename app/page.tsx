import Link from "next/link";
import {
  ArrowRight,
  CalendarCheck2,
  Camera,
  Check,
  HeartHandshake,
  Hotel,
  MapPin,
  Scissors,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Star,
  Stethoscope,
  Truck,
  Coffee,
  Clock3,
} from "lucide-react";

import { AdoptionPetCard } from "@/components/adoption-pet-card";
import { ProductCard } from "@/components/product-card";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { PetVisual } from "@/components/ui/pet-visual";
import { SectionHeading } from "@/components/ui/section-heading";
import { StarRating } from "@/components/ui/star-rating";
import { getAdoptablePets, getCategories, getDemoTestimonials, getFeaturedProducts } from "@/lib/data/public";

export const dynamic = "force-dynamic";

const perks = [
  { icon: Truck, title: "Gratis ongkir", text: "Belanja min. Rp300.000" },
  { icon: ShieldCheck, title: "Produk original", text: "Dari distributor resmi" },
  { icon: Camera, title: "Update harian", text: "Untuk penitipan hotel" },
  { icon: HeartHandshake, title: "Adopsi bertanggung jawab", text: "Seleksi & pendampingan" },
];

const categoriesToShow = [
  { slug: "makanan", label: "Makanan", emoji: "🍖", tone: "bg-[#f7e8d8]" },
  { slug: "camilan", label: "Camilan", emoji: "🦴", tone: "bg-[#fdf0cf]" },
  { slug: "pasir-litter", label: "Pasir", emoji: "🪣", tone: "bg-[#e6eee4]" },
  { slug: "mainan", label: "Mainan", emoji: "🧶", tone: "bg-[#f6e4e1]" },
  { slug: "aksesori", label: "Aksesori", emoji: "🎀", tone: "bg-[#ebe4f2]" },
  { slug: "kesehatan", label: "Kesehatan", emoji: "💊", tone: "bg-[#e1edf0]" },
  { slug: "perawatan", label: "Perawatan", emoji: "🛁", tone: "bg-[#f7e9df]" },
];

export default async function HomePage() {
  const [{ categories }, { products }, { pets }, testimonials] = await Promise.all([
    getCategories(),
    getFeaturedProducts(8),
    getAdoptablePets(),
    Promise.resolve(getDemoTestimonials()),
  ]);

  const featuredPets = pets.filter((pet) => pet.is_featured).slice(0, 3);
  const displayPets = featuredPets.length > 0 ? featuredPets : pets.slice(0, 3);
  const categoryItems = categories.length > 0
    ? categories.map((category) => ({
        slug: category.slug,
        label: category.name,
        emoji: category.emoji ?? "🐾",
        tone: categoriesToShow.find((item) => item.slug === category.slug)?.tone ?? "bg-sand",
      }))
    : categoriesToShow;

  return (
    <>
      {/* ── Hero ─────────────────────────────────────────────────────── */}
      <section className="relative overflow-hidden">
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute -left-32 top-12 h-80 w-80 rounded-full bg-sage/60 blur-3xl" />
          <div className="absolute right-0 top-0 h-96 w-96 rounded-full bg-gold/15 blur-3xl" />
          <div className="paw-pattern absolute inset-x-0 bottom-0 h-56 opacity-40" />
        </div>

        <div className="container-page relative grid gap-12 pb-10 pt-12 md:pb-16 md:pt-20 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:gap-8">
          <div className="animate-rise">
            <div className="inline-flex flex-wrap items-center gap-2">
              <Badge tone="moss" className="px-3 py-1.5">
                <Sparkles className="h-3 w-3" />
                Toko · Hotel · Adopsi · Kafe
              </Badge>
              <span className="inline-flex items-center gap-1 text-[0.7rem] font-medium text-ink-soft/75">
                <span className="flex">
                  {Array.from({ length: 5 }).map((_, index) => (
                    <Star key={index} className="h-3 w-3 fill-gold text-gold" />
                  ))}
                </span>
                4,9 dari 1.200+ ulasan
              </span>
            </div>

            <h1 className="mt-5 max-w-2xl text-[2.85rem] leading-[1.02] tracking-[-0.04em] text-ink sm:text-[3.5rem] lg:text-[4.15rem]">
              Semua kebutuhan{" "}
              <span className="relative inline-block italic text-moss">
                sahabat berbulu,
                <svg
                  className="absolute -bottom-2 left-0 w-full text-gold"
                  viewBox="0 0 240 12"
                  fill="none"
                  aria-hidden="true"
                >
                  <path d="M2 9c45-6 120-8 236-5" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
                </svg>
              </span>{" "}
              di satu tempat.
            </h1>

            <p className="mt-6 max-w-xl text-[0.98rem] leading-relaxed text-ink-soft md:text-[1.05rem]">
              Belanja makanan & perlengkapan, titipkan di hotel nyaman, jadwalkan grooming,
              temukan teman baru lewat adopsi, atau santai di pet cafe kami.
            </p>

            <form action="/produk" className="mt-7 max-w-xl">
              <div className="flex items-center gap-2 rounded-full border border-sand-dark/70 bg-white p-1.5 pl-5 shadow-[0_18px_40px_-28px_rgba(24,35,27,0.4)] focus-within:border-moss/40">
                <ShoppingBag className="h-4 w-4 shrink-0 text-moss/70" />
                <input
                  type="search"
                  name="q"
                  placeholder="Cari makanan, pasir, mainan…"
                  className="h-10 min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-ink-soft/50"
                  aria-label="Cari produk"
                />
                <button
                  type="submit"
                  className="inline-flex h-10 shrink-0 items-center gap-2 rounded-full bg-moss px-5 text-[0.82rem] font-semibold text-cream-soft transition hover:bg-moss-dark"
                >
                  Cari
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </form>

            <div className="mt-5 flex flex-wrap items-center gap-2 text-[0.72rem] text-ink-soft/75">
              <span className="font-semibold text-ink-soft">Populer:</span>
              {["Makanan kucing", "Pasir litter", "Grooming", "Adopsi"].map((tag) => (
                <Link
                  key={tag}
                  href={
                    tag === "Grooming" ? "/layanan" : tag === "Adopsi" ? "/adopsi" : `/produk?q=${encodeURIComponent(tag)}`
                  }
                  className="rounded-full border border-sand-dark/60 bg-cream-soft px-3 py-1 transition hover:border-moss/30 hover:text-moss"
                >
                  {tag}
                </Link>
              ))}
            </div>
          </div>

          {/* Visual composition */}
          <div className="relative mx-auto w-full max-w-[30rem] lg:max-w-none">
            <div className="absolute left-1/2 top-8 h-[20rem] w-[20rem] -translate-x-1/2 rounded-full bg-moss/10 blur-2xl md:h-[26rem] md:w-[26rem]" />
            <div className="relative mx-auto w-[86%] rotate-[2deg] rounded-[2.4rem] border-[7px] border-white bg-white p-2 shadow-[0_35px_70px_-35px_rgba(24,35,27,0.45)]">
              <PetVisual
                name="Sahabat berbulu"
                emoji="🐕"
                className="aspect-[4/4.4] w-full rounded-[1.8rem]"
                emojiClassName="text-[8rem] md:text-[10rem]"
                priority
              >
                <span className="absolute left-4 top-4 rounded-full bg-white/85 px-3 py-1.5 text-[0.68rem] font-bold text-moss shadow-sm backdrop-blur">
                  🐾 Rumah kedua mereka
                </span>
              </PetVisual>
              <div className="flex items-center justify-between px-2 py-3">
                <div>
                  <p className="font-display text-lg font-semibold leading-none text-ink">Hari yang tenang</p>
                  <p className="mt-1 text-[0.68rem] text-ink-soft/70">Dipantau 24 jam oleh staf kami</p>
                </div>
                <span className="grid h-9 w-9 place-items-center rounded-full bg-sage text-moss">
                  <Check className="h-4 w-4" />
                </span>
              </div>
            </div>

            <div className="absolute -left-2 top-14 w-[10.5rem] -rotate-6 rounded-2xl border border-sand-dark/50 bg-cream-soft p-3 shadow-soft animate-float-slow sm:-left-6">
              <div className="flex items-center gap-2">
                <span className="grid h-8 w-8 place-items-center rounded-full bg-gold-light text-base">🏨</span>
                <div>
                  <p className="text-[0.62rem] font-semibold uppercase tracking-wide text-ink-soft/60">Pet Hotel</p>
                  <p className="text-[0.74rem] font-bold text-ink">Kamar tersedia</p>
                </div>
              </div>
              <div className="mt-2 flex gap-1">
                {["🐱", "🐶", "🐰"].map((emoji) => (
                  <span key={emoji} className="grid h-6 w-6 place-items-center rounded-full bg-sand/50 text-[0.7rem]">
                    {emoji}
                  </span>
                ))}
                <span className="ml-auto self-center text-[0.6rem] font-semibold text-moss">Lihat →</span>
              </div>
            </div>

            <div className="absolute -right-2 bottom-16 w-[11rem] rotate-3 rounded-2xl border border-sand-dark/50 bg-cream-soft p-3 shadow-soft animate-float sm:-right-4">
              <div className="flex items-center gap-2">
                <span className="grid h-9 w-9 place-items-center rounded-full bg-coral-light text-lg">🐈</span>
                <div>
                  <p className="text-[0.62rem] font-semibold uppercase tracking-wide text-ink-soft/60">Adopsi</p>
                  <p className="text-[0.74rem] font-bold text-ink">Mochi mencari rumah</p>
                </div>
              </div>
              <Link href="/adopsi/mochi" className="mt-2 inline-flex items-center gap-1 text-[0.68rem] font-semibold text-moss">
                Kenalan dengan Mochi <ArrowRight className="h-3 w-3" />
              </Link>
            </div>

            <div className="absolute -bottom-2 left-8 flex items-center gap-2 rounded-full border border-sand-dark/40 bg-white/90 px-3 py-2 shadow-soft backdrop-blur">
              <span className="grid h-7 w-7 place-items-center rounded-full bg-moss text-cream-soft">
                <Star className="h-3.5 w-3.5 fill-current" />
              </span>
              <p className="text-[0.66rem] font-semibold leading-tight text-ink">
                4,9/5 <span className="font-normal text-ink-soft/70">dari pelanggan</span>
              </p>
            </div>
          </div>
        </div>

        {/* Perks */}
        <div className="container-page relative pb-4">
          <div className="grid grid-cols-2 gap-3 rounded-[1.8rem] border border-sand-dark/45 bg-cream-soft/80 p-4 backdrop-blur md:grid-cols-4 md:gap-2 md:p-5">
            {perks.map((perk) => (
              <div key={perk.title} className="flex items-center gap-3 px-1 py-1.5">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-sage text-moss">
                  <perk.icon className="h-4 w-4" />
                </span>
                <div>
                  <p className="text-[0.76rem] font-bold text-ink">{perk.title}</p>
                  <p className="text-[0.66rem] text-ink-soft/75">{perk.text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Categories ───────────────────────────────────────────────── */}
      <section className="container-page py-14 md:py-20">
        <SectionHeading
          eyebrow="Belanja cepat"
          title="Mulai dari kebutuhan harian"
          description="Produk pilihan untuk kucing, anjing, dan hewan kecil — dikurasi oleh tim yang benar-benar memelihara."
          href="/produk"
          linkLabel="Jelajahi katalog"
        />
        <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-7">
          {categoryItems.map((category) => (
            <Link
              key={category.slug}
              href={`/produk?category=${category.slug}`}
              className={`group flex flex-col items-center rounded-[1.5rem] border border-sand-dark/40 ${category.tone} px-3 py-6 text-center transition duration-300 hover:-translate-y-1 hover:border-moss/20 hover:shadow-card`}
            >
              <span className="text-3xl transition duration-300 group-hover:scale-110">{category.emoji}</span>
              <span className="mt-2.5 text-[0.8rem] font-semibold text-ink">{category.label}</span>
            </Link>
          ))}
        </div>
      </section>

      {/* ── Featured products ─────────────────────────────────────────── */}
      <section className="container-page pb-16 md:pb-24">
        <SectionHeading
          eyebrow="Paling dicintai"
          title="Favorit para pawrents"
          description="Dari pakan harian sampai camilan yang bikin ekor bergoyang. Semua stok diperbarui langsung."
          href="/produk?sort=popular"
          linkLabel="Semua favorit"
        />
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {products.slice(0, 8).map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* ── Services bento ────────────────────────────────────────────── */}
      <section className="bg-sand/35 py-16 md:py-24">
        <div className="container-page">
          <SectionHeading
            eyebrow="Lebih dari toko"
            title="Satu tempat, banyak cara merawat"
            description="Layanan yang dirancang agar kamu dan hewan peliharaan sama-sama tenang."
          />

          <div className="mt-9 grid gap-4 lg:grid-cols-3 lg:grid-rows-2">
            <Link
              href="/hotel"
              className="group relative overflow-hidden rounded-[2rem] bg-moss p-7 text-cream-soft lg:col-span-2 lg:row-span-1"
            >
              <div className="relative z-10 max-w-md">
                <Badge tone="gold" className="border-transparent bg-gold text-ink">Pet Hotel</Badge>
                <h3 className="mt-4 text-3xl leading-[1.1] text-cream-soft md:text-4xl">
                  Kamar nyaman, laporan harian, hati tenang.
                </h3>
                <p className="mt-3 max-w-sm text-sm leading-relaxed text-cream-soft/70">
                  Kucing dan anjing tetap dapat rutinitas, main, dan perhatian personal saat kamu
                  sedang pergi. Cek ketersediaan real-time.
                </p>
                <span className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-gold">
                  Cek kamar <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
                </span>
                <div className="mt-5 flex flex-wrap gap-2 text-[0.65rem] text-cream-soft/70">
                  {["Kamera 24 jam", "Laporan harian", "Kartu vaksin wajib"].map((item) => (
                    <span key={item} className="rounded-full border border-cream-soft/15 px-2.5 py-1">
                      {item}
                    </span>
                  ))}
                </div>
              </div>
              <span className="pointer-events-none absolute -bottom-10 -right-2 text-[10rem] opacity-90 transition duration-500 group-hover:scale-105 md:text-[13rem]">
                🐕
              </span>
              <div className="pointer-events-none absolute right-10 top-10 hidden h-20 w-20 rotate-6 items-center justify-center rounded-2xl bg-white/10 text-4xl backdrop-blur sm:flex">
                🏨
              </div>
            </Link>

            <Link
              href="/layanan"
              className="group relative overflow-hidden rounded-[2rem] border border-sand-dark/40 bg-gold-light p-6 transition hover:-translate-y-1 hover:shadow-card"
            >
              <div className="flex items-start justify-between">
                <div>
                  <Badge tone="sage">Grooming & Klinik</Badge>
                  <h3 className="mt-4 text-[1.7rem] leading-[1.12] text-ink">
                    Bersih, sehat, dan wangi.
                  </h3>
                  <p className="mt-2 text-[0.8rem] leading-relaxed text-ink-soft/80">
                    Groomer sabar & dokter hewan mitra. Booking tanpa antre.
                  </p>
                </div>
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-moss text-cream-soft">
                  <Scissors className="h-5 w-5" />
                </span>
              </div>
              <div className="mt-6 flex items-center justify-between">
                <div className="flex gap-3 text-2xl">
                  <span>🐩</span>
                  <span>🛁</span>
                  <span>🩺</span>
                </div>
                <span className="inline-flex items-center gap-1 text-[0.75rem] font-semibold text-moss">
                  Booking <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </div>
            </Link>

            <Link
              href="/adopsi"
              className="group relative overflow-hidden rounded-[2rem] border border-sand-dark/40 bg-[#f5e3dd] p-6 transition hover:-translate-y-1 hover:shadow-card"
            >
              <div className="flex items-start justify-between">
                <div>
                  <Badge tone="coral">Adopsi</Badge>
                  <h3 className="mt-4 text-[1.7rem] leading-[1.12] text-ink">
                    Temukan teman baru.
                  </h3>
                  <p className="mt-2 text-[0.8rem] leading-relaxed text-ink-soft/80">
                    Setiap hewan sudah diperiksa & melalui seleksi adopter.
                  </p>
                </div>
                <span className="text-4xl">🐈</span>
              </div>
              <div className="mt-6 flex items-center justify-between">
                <div className="flex -space-x-2 text-xl">
                  {["🐱", "🐶"].map((emoji) => (
                    <span key={emoji} className="grid h-9 w-9 place-items-center rounded-full border-2 border-[#f5e3dd] bg-white">
                      {emoji}
                    </span>
                  ))}
                  <span className="grid h-9 w-9 place-items-center rounded-full border-2 border-[#f5e3dd] bg-moss text-[0.6rem] font-bold text-cream-soft">
                    +4
                  </span>
                </div>
                <span className="inline-flex items-center gap-1 text-[0.75rem] font-semibold text-moss">
                  Kenalan <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </div>
            </Link>

            <Link
              href="/kafe"
              className="group relative overflow-hidden rounded-[2rem] border border-sand-dark/40 bg-[#e6edf0] p-6 transition hover:-translate-y-1 hover:shadow-card"
            >
              <div className="flex items-start justify-between">
                <div>
                  <Badge tone="sky">Pet Cafe</Badge>
                  <h3 className="mt-4 text-[1.7rem] leading-[1.12] text-ink">
                    Kopi, camilan, dan ekor bahagia.
                  </h3>
                  <p className="mt-2 text-[0.8rem] leading-relaxed text-ink-soft/80">
                    Reservasi meja atau pesan langsung dari QR di meja.
                  </p>
                </div>
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-ink text-cream-soft">
                  <Coffee className="h-5 w-5" />
                </span>
              </div>
              <div className="mt-6 flex items-center justify-between">
                <div className="flex items-center gap-2 text-[0.68rem] text-ink-soft/70">
                  <Clock3 className="h-3.5 w-3.5" />
                  Buka 10.00–21.00
                </div>
                <span className="inline-flex items-center gap-1 text-[0.75rem] font-semibold text-moss">
                  Reservasi <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </div>
            </Link>
          </div>
        </div>
      </section>

      {/* ── Adoption ──────────────────────────────────────────────────── */}
      <section className="container-page py-16 md:py-24">
        <div className="grid gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:items-center">
          <div>
            <p className="eyebrow mb-3">Adopsi dengan hati</p>
            <h2 className="text-3xl leading-[1.08] md:text-[2.8rem]">
              Mereka menunggu,
              <br />
              bukan dijual.
            </h2>
            <p className="mt-4 max-w-md text-[0.93rem] leading-relaxed text-ink-soft">
              Semua hewan di Pawnesia berasal dari rescue atau penyerahan yang terdokumentasi.
              Kami memastikan setiap adopter siap — lewat formulir, wawancara, dan pendampingan
              setelah adopsi.
            </p>
            <ul className="mt-6 space-y-2.5 text-[0.83rem] font-medium text-ink-soft">
              {[
                "Pemeriksaan kesehatan & vaksin",
                "Wawancara dan kunjungan rumah",
                "Perjanjian adopsi digital",
                "Follow-up 1 minggu & 1 bulan",
              ].map((item) => (
                <li key={item} className="flex items-center gap-2.5">
                  <span className="grid h-5 w-5 place-items-center rounded-full bg-sage text-moss">
                    <Check className="h-3 w-3" />
                  </span>
                  {item}
                </li>
              ))}
            </ul>
            <ButtonLink href="/adopsi" className="mt-7" variant="primary">
              Lihat hewan yang mencari rumah
              <ArrowRight className="h-4 w-4" />
            </ButtonLink>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {displayPets.slice(0, 2).map((pet, index) => (
              <div key={pet.id} className={index === 1 ? "sm:translate-y-8" : undefined}>
                <AdoptionPetCard pet={pet} />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Testimonials ─────────────────────────────────────────────── */}
      <section className="relative overflow-hidden bg-moss py-16 text-cream-soft md:py-24">
        <div className="paw-pattern pointer-events-none absolute inset-0 opacity-[0.07]" />
        <div className="container-page relative">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-[0.7rem] font-bold uppercase tracking-[0.2em] text-gold">
              Cerita dari keluarga kami
            </p>
            <h2 className="mt-3 text-3xl text-cream-soft md:text-[2.7rem]">
              Dipercaya untuk momen yang paling penting.
            </h2>
            <p className="mx-auto mt-3 max-w-lg text-sm leading-relaxed text-cream-soft/65">
              Lebih dari 1.200 keluarga mempercayakan kebutuhan harian, penitipan, dan adopsi
              mereka kepada Pawnesia.
            </p>
          </div>

          <div className="mt-10 grid gap-4 md:grid-cols-3">
            {testimonials.map((testimonial) => (
              <figure
                key={testimonial.name}
                className="flex flex-col rounded-[1.8rem] border border-cream-soft/10 bg-cream-soft/[0.06] p-6 backdrop-blur"
              >
                <StarRating rating={testimonial.rating} size="md" className="[&_span:last-child]:text-cream-soft/70" />
                <blockquote className="mt-4 flex-1 text-[0.9rem] leading-relaxed text-cream-soft/85">
                  “{testimonial.quote}”
                </blockquote>
                <figcaption className="mt-5 flex items-center gap-3 border-t border-cream-soft/10 pt-4">
                  <span className="grid h-9 w-9 place-items-center rounded-full bg-gold/15 text-base">
                    🐾
                  </span>
                  <div>
                    <p className="text-[0.78rem] font-semibold text-cream-soft">{testimonial.name}</p>
                    <p className="text-[0.66rem] text-cream-soft/50">{testimonial.role}</p>
                  </div>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA ──────────────────────────────────────────────────────── */}
      <section className="container-page py-16 md:py-24">
        <div className="relative overflow-hidden rounded-[2.5rem] border border-sand-dark/45 bg-gradient-to-br from-gold-light via-cream-soft to-sage/60 px-6 py-12 text-center md:px-16 md:py-16">
          <span className="pointer-events-none absolute -left-5 -top-6 text-7xl opacity-30">🐾</span>
          <span className="pointer-events-none absolute -bottom-8 -right-4 text-8xl opacity-25">🐾</span>
          <div className="relative mx-auto max-w-xl">
            <Badge tone="moss" className="mb-4">
              <Sparkles className="h-3 w-3" /> Baru di Pawnesia?
            </Badge>
            <h2 className="text-3xl leading-[1.1] md:text-[2.7rem]">
              Mulai dengan hal kecil. Kami temani sampai tuntas.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-ink-soft">
              Buat profil hewanmu, dapatkan rekomendasi produk yang lebih tepat, dan kelola semua
              layanan dalam satu akun.
            </p>
            <div className="mt-7 flex flex-wrap justify-center gap-3">
              <ButtonLink href="/daftar" size="lg">
                Buat akun gratis
              </ButtonLink>
              <ButtonLink href="/produk" variant="secondary" size="lg">
                Lihat katalog
              </ButtonLink>
            </div>
            <p className="mt-4 flex items-center justify-center gap-1.5 text-[0.7rem] text-ink-soft/60">
              <MapPin className="h-3 w-3" /> {SITE_ADDRESS}
            </p>
          </div>
        </div>
      </section>
    </>
  );
}

const SITE_ADDRESS = "Jl. Melati Raya No. 18, Kebayoran Baru, Jakarta Selatan · Setiap hari 08.00–21.00";
