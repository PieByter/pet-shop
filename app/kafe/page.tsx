import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  CalendarHeart,
  Check,
  Clock3,
  Coffee,
  MapPin,
  QrCode,
  Sparkles,
  Users,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { SectionHeading } from "@/components/ui/section-heading";
import { getCafeSlots, getMenuItems, getUpcomingEvents } from "@/lib/data/public";
import { formatDate, formatIDR, formatTime } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Pet Cafe",
  description:
    "Pet cafe Pawnesia: kopi, makanan, camilan hewan, reservasi kunjungan, pesan dari meja lewat QR, dan event adopsi.",
};

export const dynamic = "force-dynamic";

const categoryInfo = {
  makanan: { label: "Dari dapur", emoji: "🍽️", description: "Makanan hangat untuk manusia." },
  minuman: { label: "Minuman", emoji: "☕", description: "Kopi, teh, dan minuman segar." },
  camilan_hewan: { label: "Untuk hewan", emoji: "🐾", description: "Camilan aman untuk sahabat berbulu." },
};

export default async function CafePage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const query = await searchParams;
  const [{ items }, { slots }, { events }] = await Promise.all([
    getMenuItems(),
    getCafeSlots(),
    getUpcomingEvents(),
  ]);
  const reservationNumber = typeof query.reservasi === "string" ? query.reservasi : null;
  const nextDates = [...new Set(slots.map((slot) => slot.date))].slice(0, 3);

  return (
    <>
      {reservationNumber ? (
        <div className="border-b border-moss/20 bg-sage/50">
          <div className="container-page flex items-start gap-2 py-3 text-[0.78rem] font-medium text-moss-dark">
            <Check className="mt-0.5 h-4 w-4 shrink-0" />
            Reservasi <strong>{reservationNumber}</strong> diterima. Tim cafe akan mengonfirmasi
            via WhatsApp. Simpan nomor ini ya!
          </div>
        </div>
      ) : null}

      <section className="relative overflow-hidden bg-[#e9f0f2]">
        <div className="pointer-events-none absolute -left-24 top-10 h-72 w-72 rounded-full bg-white/40 blur-3xl" />
        <div className="container-page relative grid gap-10 py-12 md:py-20 lg:grid-cols-[1fr_0.85fr] lg:items-center">
          <div>
            <Badge tone="sky">
              <Coffee className="h-3 w-3" /> Pawnesia Cafe
            </Badge>
            <h1 className="mt-4 max-w-2xl text-[2.8rem] leading-[1.02] md:text-[3.9rem]">
              Kopi hangat,{" "}
              <span className="italic text-[#2f6170]">ekor bahagia.</span>
            </h1>
            <p className="mt-4 max-w-xl text-[0.95rem] leading-relaxed text-ink-soft">
              Tempat santai untuk kamu dan hewan. Nikmati kopi, camilan, dan menu khusus hewan di
              ruang yang nyaman — tanpa perlu buru-buru.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <ButtonLink href="/kafe/reservasi" size="lg">
                <CalendarHeart className="h-4 w-4" /> Reservasi kunjungan
              </ButtonLink>
              <ButtonLink href="#menu" variant="secondary" size="lg">
                Lihat menu
              </ButtonLink>
            </div>
            <div className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-[0.7rem] text-ink-soft/65">
              <span className="flex items-center gap-1.5"><Clock3 className="h-3.5 w-3.5 text-moss" /> 10.00–21.00 WIB</span>
              <span className="flex items-center gap-1.5"><Users className="h-3.5 w-3.5 text-moss" /> Kapasitas terbatas</span>
              <span className="flex items-center gap-1.5"><QrCode className="h-3.5 w-3.5 text-moss" /> Pesan dari meja</span>
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-md">
            <div className="rotate-[2deg] rounded-[2.2rem] border-[6px] border-white bg-gradient-to-br from-[#f7ead8] via-[#fdf7ec] to-[#dcebe4] p-5 shadow-soft">
              <div className="grid grid-cols-2 gap-3">
                <div className="flex flex-col items-center rounded-2xl bg-white/70 px-3 py-8">
                  <span className="text-5xl">☕</span>
                  <p className="mt-2 text-[0.7rem] font-semibold text-ink">Kopi Susu</p>
                </div>
                <div className="flex flex-col items-center rounded-2xl bg-white/70 px-3 py-8">
                  <span className="text-5xl">🐈</span>
                  <p className="mt-2 text-[0.7rem] font-semibold text-ink">Teman meja</p>
                </div>
                <div className="col-span-2 flex items-center justify-between rounded-2xl bg-moss px-4 py-3 text-cream-soft">
                  <div>
                    <p className="text-[0.6rem] uppercase tracking-wide text-cream-soft/55">Scan di meja</p>
                    <p className="text-sm font-semibold">Pesan tanpa antre</p>
                  </div>
                  <QrCode className="h-8 w-8 text-gold" />
                </div>
              </div>
            </div>
            <span className="absolute -right-2 -top-3 rotate-6 rounded-xl bg-gold px-3 py-2 text-[0.62rem] font-bold text-ink shadow-soft">
              🐾 Menu khusus hewan
            </span>
          </div>
        </div>
      </section>

      <section id="menu" className="container-page py-14 md:py-20">
        <SectionHeading
          eyebrow="Menu cafe"
          title="Sesuatu untuk kamu, sesuatu untuk mereka"
          description="Semua menu hewan dibuat tanpa garam, gula, atau bahan berbahaya. Informasi alergen tersedia."
          href="/kafe/reservasi"
          linkLabel="Reservasi meja"
        />

        <div className="mt-8 space-y-8">
          {(["makanan", "minuman", "camilan_hewan"] as const).map((category) => {
            const menu = items.filter((item) => item.category === category);
            if (menu.length === 0) return null;
            const info = categoryInfo[category];
            return (
              <div key={category}>
                <div className="flex items-end justify-between">
                  <div>
                    <h3 className="text-xl md:text-2xl">
                      {info.emoji} {info.label}
                    </h3>
                    <p className="text-[0.7rem] text-ink-soft/60">{info.description}</p>
                  </div>
                </div>
                <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {menu.map((item) => (
                    <article key={item.id} className="flex flex-col rounded-[1.5rem] border border-sand-dark/45 bg-cream-soft p-4">
                      <div className="flex items-start justify-between gap-2">
                        <span className="grid h-11 w-11 place-items-center rounded-2xl bg-sand/45 text-2xl">
                          {category === "minuman" ? "☕" : category === "camilan_hewan" ? "🦴" : "🍽️"}
                        </span>
                        <div className="text-right">
                          <p className="text-[0.88rem] font-bold text-ink">{formatIDR(item.price)}</p>
                          {item.is_featured ? <Badge tone="gold" className="mt-1">Signature</Badge> : null}
                        </div>
                      </div>
                      <h4 className="mt-3 text-[0.9rem] font-semibold text-ink">{item.name}</h4>
                      <p className="mt-1 flex-1 text-[0.72rem] leading-relaxed text-ink-soft/70">{item.description}</p>
                      {item.allergens.length > 0 ? (
                        <p className="mt-2 text-[0.6rem] text-coral-dark/70">Alergen: {item.allergens.join(", ")}</p>
                      ) : (
                        <p className="mt-2 text-[0.6rem] text-moss/70">Tidak ada alergen umum</p>
                      )}
                    </article>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <section className="bg-sand/35 py-14 md:py-20">
        <div className="container-page grid gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:items-center">
          <div>
            <p className="eyebrow mb-2">Reservasi kunjungan</p>
            <h2 className="text-3xl md:text-[2.7rem]">Amankan meja, bukan berebut.</h2>
            <p className="mt-3 text-sm leading-relaxed text-ink-soft">
              Kapasitas tiap slot dibatasi agar hewan tetap nyaman. Pilih tanggal dan jam, lalu
              datang — tanpa antre panjang.
            </p>
            <div className="mt-4 flex flex-wrap gap-1.5">
              {["Gratis reservasi", "Tanpa cover charge", "Bisa bawa hewan sendiri", "Aturan kesejahteraan hewan"].map((item) => (
                <span key={item} className="flex items-center gap-1 rounded-full bg-cream-soft px-2.5 py-1 text-[0.62rem] text-ink-soft">
                  <Check className="h-2.5 w-2.5 text-moss" /> {item}
                </span>
              ))}
            </div>
            <ButtonLink href="/kafe/reservasi" className="mt-5">
              <CalendarHeart className="h-4 w-4" /> Pilih slot
            </ButtonLink>
          </div>

          <div className="grid gap-2 sm:grid-cols-3">
            {nextDates.map((date) => (
              <div key={date} className="rounded-[1.5rem] border border-sand-dark/45 bg-cream-soft p-4">
                <p className="text-[0.65rem] font-bold uppercase tracking-wide text-moss">
                  {new Date(`${date}T00:00:00+07:00`).toLocaleDateString("id-ID", { weekday: "long" })}
                </p>
                <p className="mt-1 font-display text-xl font-semibold text-ink">
                  {new Date(`${date}T00:00:00+07:00`).getDate()}{" "}
                  {new Date(`${date}T00:00:00+07:00`).toLocaleDateString("id-ID", { month: "short" })}
                </p>
                <div className="mt-3 space-y-1.5">
                  {slots
                    .filter((slot) => slot.date === date)
                    .slice(0, 3)
                    .map((slot) => {
                      const remaining = Number(slot.capacity) - Number(slot.booked_count);
                      return (
                        <div key={slot.id} className="flex items-center justify-between text-[0.66rem]">
                          <span className="text-ink-soft">{formatTime(slot.start_time)}</span>
                          <span className={remaining > 5 ? "text-moss" : remaining > 0 ? "text-coral-dark" : "text-ink-soft/40"}>
                            {remaining > 0 ? `${remaining} tersisa` : "penuh"}
                          </span>
                        </div>
                      );
                    })}
                </div>
                <Link href="/kafe/reservasi" className="mt-3 inline-flex text-[0.66rem] font-semibold text-moss">
                  Pilih hari ini →
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="container-page py-14 md:py-20">
        <div className="grid gap-4 lg:grid-cols-[1fr_0.8fr]">
          <div className="rounded-[2rem] border border-sand-dark/45 bg-cream-soft p-6 md:p-8">
            <p className="eyebrow mb-2">Pesan dari meja</p>
            <h2 className="text-3xl">Scan, pilih, santai.</h2>
            <p className="mt-3 max-w-lg text-sm leading-relaxed text-ink-soft">
              Setiap meja memiliki QR unik. Pesan dan bayar tanpa membuat akun — pesanan langsung
              masuk ke dapur dan statusnya bisa kamu pantau.
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-3">
              <ButtonLink href="/kafe/meja/M01" variant="secondary">
                <QrCode className="h-4 w-4" /> Coba QR meja demo
              </ButtonLink>
              <p className="text-[0.66rem] text-ink-soft/55">
                Scan QR di meja untuk pengalaman sebenarnya.
              </p>
            </div>
          </div>
          <div className="grid gap-2">
            {[
              { emoji: "🕐", title: "Langsung diproses", text: "Dapur melihat pesanan real-time." },
              { emoji: "🌿", title: "Alergen jelas", text: "Informasi bahan di setiap menu." },
              { emoji: "🐾", title: "Nyaman untuk hewan", text: "Slot dibatasi & ada jadwal istirahat." },
            ].map((item) => (
              <div key={item.title} className="flex items-center gap-3 rounded-2xl border border-sand-dark/45 bg-cream-soft px-4 py-3">
                <span className="text-2xl">{item.emoji}</span>
                <div>
                  <p className="text-[0.78rem] font-semibold text-ink">{item.title}</p>
                  <p className="text-[0.66rem] text-ink-soft/65">{item.text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="event" className="bg-moss py-14 text-cream-soft md:py-20">
        <div className="container-page">
          <div className="flex flex-col justify-between gap-3 md:flex-row md:items-end">
            <div>
              <p className="text-[0.7rem] font-bold uppercase tracking-[0.2em] text-gold">Event & komunitas</p>
              <h2 className="mt-2 text-3xl text-cream-soft md:text-[2.7rem]">Ada alasan untuk datang.</h2>
              <p className="mt-2 max-w-xl text-sm leading-relaxed text-cream-soft/65">
                Kelas grooming, hari adopsi, dan fun day bersama komunitas pawrents.
              </p>
            </div>
            <span className="flex items-center gap-1.5 text-[0.7rem] text-cream-soft/50">
              <MapPin className="h-3.5 w-3.5" /> Pawnesia Flagship, Jakarta Selatan
            </span>
          </div>

          <div className="mt-7 grid gap-3 md:grid-cols-2">
            {events.map((event) => (
              <article key={event.id} className="rounded-[1.6rem] border border-cream-soft/10 bg-cream-soft/[0.06] p-5 backdrop-blur">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <Badge tone="gold" className="border-transparent bg-gold text-ink">
                      {event.ticket_price > 0 ? "Berbayar" : "Gratis"}
                    </Badge>
                    <h3 className="mt-2 text-xl text-cream-soft">{event.name}</h3>
                  </div>
                  <div className="rounded-xl bg-cream-soft/10 px-3 py-2 text-center">
                    <p className="text-[0.55rem] uppercase text-cream-soft/50">{new Date(`${event.event_date}T00:00:00+07:00`).toLocaleDateString("id-ID", { month: "short" })}</p>
                    <p className="text-xl font-bold text-gold">{new Date(`${event.event_date}T00:00:00+07:00`).getDate()}</p>
                  </div>
                </div>
                <p className="mt-2 text-[0.75rem] leading-relaxed text-cream-soft/65">{event.description}</p>
                <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-[0.65rem] text-cream-soft/50">
                  <span className="flex items-center gap-1"><Clock3 className="h-3 w-3" /> {formatTime(event.start_time)}–{formatTime(event.end_time)}</span>
                  <span>{formatDate(event.event_date)}</span>
                  <span>{event.sold_count}/{event.capacity} terisi</span>
                </div>
                <a
                  href={`https://wa.me/6281234567890?text=${encodeURIComponent(`Halo, saya ingin mendaftar event ${event.name}`)}`}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-3 inline-flex items-center gap-1 text-[0.72rem] font-semibold text-gold"
                >
                  Daftar / tanya event <ArrowRight className="h-3.5 w-3.5" />
                </a>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="container-page py-14">
        <div className="flex flex-col items-center rounded-[2rem] bg-gold-light/70 px-6 py-10 text-center">
          <Sparkles className="h-6 w-6 text-gold" />
          <h2 className="mt-2 text-2xl md:text-3xl">Meja favoritmu menunggu.</h2>
          <p className="mt-2 max-w-md text-sm text-ink-soft">
            Reservasi gratis, tanpa cover charge. Datang, pesan dari QR, dan nikmati waktu santai.
          </p>
          <ButtonLink href="/kafe/reservasi" className="mt-5">
            <CalendarHeart className="h-4 w-4" /> Reservasi sekarang
          </ButtonLink>
        </div>
      </section>
    </>
  );
}
