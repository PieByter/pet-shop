import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  CalendarHeart,
  HeartHandshake,
  PawPrint,
  ReceiptText,
  Sparkles,
  Wallet,
} from "lucide-react";

import { AdoptionPetCard } from "@/components/adoption-pet-card";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { PetVisual } from "@/components/ui/pet-visual";
import { displayName, requireUser } from "@/lib/auth";
import {
  APPLICATION_STATUS_META,
  BOOKING_STATUS_META,
  ORDER_STATUS_META,
  SPECIES_EMOJI,
} from "@/lib/constants";
import { getAccountOverview } from "@/lib/data/account";
import { formatDate, formatIDR, formatPetAge } from "@/lib/utils";

export const metadata: Metadata = { title: "Akun saya" };
export const dynamic = "force-dynamic";

function greeting(): string {
  const hour = Number(
    new Intl.DateTimeFormat("id-ID", { timeZone: "Asia/Jakarta", hour: "2-digit", hour12: false }).format(
      new Date(),
    ),
  );
  if (hour < 11) return "Selamat pagi";
  if (hour < 15) return "Selamat siang";
  if (hour < 19) return "Selamat sore";
  return "Selamat malam";
}

export default async function AccountOverviewPage() {
  const { user, profile } = await requireUser("/akun");
  const overview = await getAccountOverview(user.id);
  const name = displayName(profile, user);
  const firstName = name.split(" ")[0];
  const upcomingHotel = overview.hotelBookings
    .filter((booking) => ["confirmed", "checked_in"].includes(booking.status))
    .sort((a, b) => a.check_in.localeCompare(b.check_in))[0];
  const activeApplication = overview.applications.find((application) =>
    ["submitted", "reviewing", "interview", "approved"].includes(application.status),
  );
  const recentOrders = overview.orders.slice(0, 3);
  const activeReservation = overview.reservations.find((reservation) =>
    ["pending", "confirmed"].includes(reservation.status),
  );

  return (
    <div className="space-y-6">
      <div className="relative overflow-hidden rounded-[2rem] bg-moss px-6 py-7 text-cream-soft md:px-8">
        <div className="paw-pattern pointer-events-none absolute inset-0 opacity-10" />
        <div className="relative flex flex-col justify-between gap-5 md:flex-row md:items-center">
          <div>
            <p className="text-[0.68rem] font-bold uppercase tracking-[0.2em] text-gold">
              {greeting()}, {firstName}
            </p>
            <h1 className="mt-2 text-3xl text-cream-soft md:text-4xl">
              Ada yang bisa kami bantu hari ini?
            </h1>
            <p className="mt-2 max-w-lg text-[0.82rem] leading-relaxed text-cream-soft/65">
              Semua pesanan, jadwal, dan cerita sahabat berbulu ada di sini. Mulai dari hal kecil,
              kami temani sampai tuntas.
            </p>
          </div>
          <div className="flex gap-2">
            <ButtonLink href="/produk" variant="gold" size="sm">
              Belanja
            </ButtonLink>
            <ButtonLink href="/hotel" variant="secondary" size="sm" className="border-cream-soft/20 bg-cream-soft/10 text-cream-soft hover:bg-cream-soft/20">
              Booking hotel
            </ButtonLink>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          { icon: ReceiptText, label: "Pesanan", value: overview.counts.orders, href: "/akun/pesanan", tone: "bg-sand/45 text-ink" },
          { icon: PawPrint, label: "Hewan", value: overview.counts.pets, href: "/akun/hewan", tone: "bg-sage/70 text-moss-dark" },
          { icon: CalendarHeart, label: "Jadwal aktif", value: overview.counts.activeBookings, href: "/akun/hotel", tone: "bg-sky/70 text-[#285463]" },
          { icon: Wallet, label: "Total belanja", value: formatIDR(overview.counts.totalSpent), href: "/akun/pesanan", tone: "bg-gold-light text-[#7a5a0a]", compact: true },
        ].map((stat) => (
          <Link
            key={stat.label}
            href={stat.href}
            className="rounded-[1.5rem] border border-sand-dark/45 bg-cream-soft p-4 transition hover:-translate-y-0.5 hover:border-moss/25"
          >
            <span className={`grid h-9 w-9 place-items-center rounded-full ${stat.tone}`}>
              <stat.icon className="h-4 w-4" />
            </span>
            <p className={`mt-3 font-bold tracking-tight text-ink ${stat.compact ? "text-base leading-tight" : "text-2xl"}`}>
              {stat.value}
            </p>
            <p className="text-[0.68rem] text-ink-soft/65">{stat.label}</p>
          </Link>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.15fr_0.85fr]">
        <div className="space-y-4">
          <div className="rounded-[1.75rem] border border-sand-dark/50 bg-cream-soft p-5 md:p-6">
            <div className="flex items-center justify-between">
              <h2 className="text-xl">Sahabat berbulu</h2>
              <Link href="/akun/hewan" className="text-[0.72rem] font-semibold text-moss">
                Kelola profil →
              </Link>
            </div>
            {overview.pets.length === 0 ? (
              <div className="mt-4 flex flex-col items-start gap-3 rounded-2xl bg-sand/30 px-4 py-5 sm:flex-row sm:items-center">
                <span className="text-3xl">🐾</span>
                <div className="flex-1">
                  <p className="text-sm font-semibold text-ink">Belum ada profil hewan</p>
                  <p className="mt-0.5 text-[0.72rem] text-ink-soft/75">
                    Tambahkan profil agar rekomendasi produk dan layanan lebih tepat.
                  </p>
                </div>
                <ButtonLink href="/akun/hewan" size="sm" variant="secondary">
                  Tambah hewan
                </ButtonLink>
              </div>
            ) : (
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {overview.pets.slice(0, 4).map((pet) => (
                  <div key={pet.id} className="flex items-center gap-3 rounded-2xl bg-sand/30 p-3">
                    <PetVisual
                      name={pet.name}
                      emoji={SPECIES_EMOJI[pet.species] ?? "🐾"}
                      imageUrl={pet.photo_url}
                      className="h-14 w-14 shrink-0 rounded-full"
                      sizes="56px"
                    />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-ink">{pet.name}</p>
                      <p className="truncate text-[0.68rem] text-ink-soft/65">
                        {pet.breed ?? pet.species} · {formatPetAge((pet.age_years ?? 0) * 12)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="rounded-[1.75rem] border border-sand-dark/50 bg-cream-soft p-5 md:p-6">
            <div className="flex items-center justify-between">
              <h2 className="text-xl">Pesanan terakhir</h2>
              <Link href="/akun/pesanan" className="text-[0.72rem] font-semibold text-moss">
                Semua →
              </Link>
            </div>
            {recentOrders.length === 0 ? (
              <div className="mt-4 rounded-2xl bg-sand/25 px-4 py-6 text-center">
                <span className="text-2xl">📦</span>
                <p className="mt-2 text-sm font-semibold text-ink">Belum ada pesanan</p>
                <p className="mt-1 text-[0.72rem] text-ink-soft/70">
                  Yuk cari kebutuhan pertama untuk sahabat berbulu.
                </p>
                <ButtonLink href="/produk" size="sm" className="mt-3">
                  Mulai belanja
                </ButtonLink>
              </div>
            ) : (
              <div className="mt-4 space-y-2.5">
                {recentOrders.map(({ order, items }) => {
                  const status = ORDER_STATUS_META[order.status] ?? ORDER_STATUS_META.pending_payment;
                  return (
                    <Link
                      key={order.id}
                      href={`/pesanan/${order.order_number}`}
                      className="flex items-center gap-3 rounded-2xl border border-sand-dark/40 bg-white/40 p-3 transition hover:border-moss/25"
                    >
                      <PetVisual
                        name={items[0]?.product_name ?? order.order_number}
                        emoji="🐾"
                        imageUrl={items[0]?.image_url}
                        className="h-12 w-12 shrink-0 rounded-xl"
                        sizes="48px"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[0.78rem] font-semibold text-ink">
                          {items.map((item) => item.product_name).slice(0, 2).join(", ") || order.order_number}
                        </p>
                        <p className="mt-0.5 text-[0.65rem] text-ink-soft/60">
                          {formatDate(order.created_at)} · {formatIDR(order.total)}
                        </p>
                      </div>
                      <Badge tone={status.tone}>{status.label}</Badge>
                    </Link>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        <div className="space-y-4">
          {upcomingHotel ? (
            <div className="rounded-[1.75rem] border border-sand-dark/50 bg-sky/35 p-5">
              <div className="flex items-center justify-between">
                <p className="text-[0.65rem] font-bold uppercase tracking-[0.14em] text-[#285463]">Jadwal hotel</p>
                <Badge tone={BOOKING_STATUS_META[upcomingHotel.status]?.tone ?? "sage"}>
                  {BOOKING_STATUS_META[upcomingHotel.status]?.label ?? upcomingHotel.status}
                </Badge>
              </div>
              <p className="mt-3 font-display text-xl text-ink">{upcomingHotel.room_type?.name ?? "Pet Hotel"}</p>
              <p className="mt-1 text-[0.75rem] text-ink-soft">
                {formatDate(upcomingHotel.check_in)} → {formatDate(upcomingHotel.check_out)}
              </p>
              <p className="mt-0.5 text-[0.7rem] text-ink-soft/65">
                {upcomingHotel.pet?.name ? `Untuk ${upcomingHotel.pet.name}` : "Untuk hewanmu"} · {upcomingHotel.nights} malam
              </p>
              <ButtonLink href={`/akun/hotel/${upcomingHotel.id}`} size="sm" variant="secondary" className="mt-3">
                Lihat detail <ArrowRight className="h-3.5 w-3.5" />
              </ButtonLink>
            </div>
          ) : (
            <div className="rounded-[1.75rem] border border-sand-dark/50 bg-cream-soft p-5">
              <p className="flex items-center gap-2 text-sm font-semibold text-ink">
                <CalendarHeart className="h-4 w-4 text-moss" /> Belum ada jadwal hotel
              </p>
              <p className="mt-1.5 text-[0.72rem] leading-relaxed text-ink-soft/70">
                Lagi ada rencana pergi? Titipkan mereka di kamar yang nyaman dengan laporan harian.
              </p>
              <ButtonLink href="/hotel" size="sm" variant="secondary" className="mt-3">
                Cek kamar
              </ButtonLink>
            </div>
          )}

          {activeApplication ? (
            <div className="rounded-[1.75rem] border border-sand-dark/50 bg-coral-light/45 p-5">
              <div className="flex items-center justify-between">
                <p className="text-[0.65rem] font-bold uppercase tracking-[0.14em] text-coral-dark">Proses adopsi</p>
                <Badge tone={APPLICATION_STATUS_META[activeApplication.status]?.tone ?? "gold"}>
                  {APPLICATION_STATUS_META[activeApplication.status]?.label ?? activeApplication.status}
                </Badge>
              </div>
              <p className="mt-3 font-display text-xl text-ink">
                {activeApplication.pet?.name ?? "Hewan adopsi"}
              </p>
              <p className="mt-1 text-[0.72rem] leading-relaxed text-ink-soft/80">
                {activeApplication.pet?.breed ?? ""} · {activeApplication.application_number}
              </p>
              <ButtonLink href={`/akun/adopsi/${activeApplication.id}`} size="sm" variant="secondary" className="mt-3">
                Lihat pengajuan
              </ButtonLink>
            </div>
          ) : (
            <div className="rounded-[1.75rem] border border-sand-dark/50 bg-cream-soft p-5">
              <p className="flex items-center gap-2 text-sm font-semibold text-ink">
                <HeartHandshake className="h-4 w-4 text-coral" /> Belum ada pengajuan adopsi
              </p>
              <p className="mt-1.5 text-[0.72rem] leading-relaxed text-ink-soft/70">
                Ada sahabat berbulu yang sedang mencari rumah. Kenalan dulu, siapa tahu cocok.
              </p>
              <ButtonLink href="/adopsi" size="sm" variant="secondary" className="mt-3">
                Lihat adopsi
              </ButtonLink>
            </div>
          )}

          {activeReservation ? (
            <div className="rounded-[1.75rem] border border-sand-dark/50 bg-gold-light/50 p-5">
              <p className="text-[0.65rem] font-bold uppercase tracking-[0.14em] text-[#7a5a0a]">Reservasi kafe</p>
              <p className="mt-3 font-display text-xl text-ink">
                {activeReservation.slot ? formatDate(activeReservation.slot.date) : "Pet cafe"}
              </p>
              <p className="mt-1 text-[0.72rem] text-ink-soft">
                {activeReservation.party_size} orang · {activeReservation.slot?.start_time.slice(0, 5)} WIB
              </p>
              <Badge tone={activeReservation.status === "confirmed" ? "sage" : "gold"} className="mt-2">
                {activeReservation.status === "confirmed" ? "Terkonfirmasi" : "Menunggu konfirmasi"}
              </Badge>
            </div>
          ) : null}

          <div className="rounded-[1.75rem] bg-ink p-5 text-cream-soft">
            <p className="flex items-center gap-1.5 text-[0.66rem] font-bold uppercase tracking-[0.16em] text-gold">
              <Sparkles className="h-3 w-3" /> Untukmu
            </p>
            <p className="mt-2 font-display text-xl text-cream-soft">
              Profil lengkap = rekomendasi lebih tepat.
            </p>
            <p className="mt-1.5 text-[0.72rem] leading-relaxed text-cream-soft/60">
              Isi alergi dan usia hewan agar kami bisa menyarankan produk yang lebih aman.
            </p>
            <Link href="/akun/hewan" className="mt-3 inline-flex items-center gap-1 text-[0.72rem] font-semibold text-gold">
              Lengkapi profil <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </div>

      {overview.applications.some((application) => application.status === "approved") ? (
        <div className="rounded-[1.75rem] border border-sand-dark/50 bg-cream-soft p-5 md:p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="eyebrow mb-1">Selamat!</p>
              <h2 className="text-2xl">Pengajuan adopsimu disetujui</h2>
            </div>
            <HeartHandshake className="hidden h-8 w-8 text-coral sm:block" />
          </div>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {overview.applications
              .filter((application) => application.status === "approved")
              .map((application) => (
                <div key={application.id} className="rounded-2xl bg-sand/30 p-4">
                  <p className="text-sm font-semibold text-ink">{application.pet?.name}</p>
                  <p className="mt-1 text-[0.7rem] text-ink-soft/70">
                    {application.agreement?.signed_at
                      ? "Perjanjian sudah ditandatangani. Menunggu serah terima."
                      : "Tandatangani perjanjian digital untuk melanjutkan."}
                  </p>
                  <ButtonLink href={`/akun/adopsi/${application.id}`} size="sm" variant="secondary" className="mt-2.5">
                    Buka pengajuan
                  </ButtonLink>
                </div>
              ))}
          </div>
        </div>
      ) : null}
    </div>
  );
}
