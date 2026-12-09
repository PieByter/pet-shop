import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, CalendarHeart, Hotel, Plus } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { PetVisual } from "@/components/ui/pet-visual";
import { requireUser } from "@/lib/auth";
import { BOOKING_STATUS_META } from "@/lib/constants";
import { getUserHotelBookings } from "@/lib/data/account";
import { formatDate, formatIDR } from "@/lib/utils";

export const metadata: Metadata = { title: "Pet hotel saya" };
export const dynamic = "force-dynamic";

export default async function AccountHotelPage() {
  const { user } = await requireUser("/akun/hotel");
  const bookings = await getUserHotelBookings(user.id);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="eyebrow mb-2">Pet hotel</p>
          <h1 className="text-3xl">Menginap dengan nyaman</h1>
          <p className="mt-1 text-sm text-ink-soft">
            Reservasi, laporan harian, dan detail kamar semua ada di sini.
          </p>
        </div>
        <ButtonLink href="/hotel" size="sm">
          <Plus className="h-4 w-4" /> Reservasi baru
        </ButtonLink>
      </div>

      {bookings.length === 0 ? (
        <div className="flex flex-col items-center rounded-[2rem] border border-dashed border-sand-dark bg-cream-soft px-6 py-16 text-center">
          <span className="grid h-20 w-20 place-items-center rounded-full bg-sand/50">
            <Hotel className="h-8 w-8 text-moss/60" />
          </span>
          <h2 className="mt-4 text-2xl">Belum ada reservasi hotel</h2>
          <p className="mt-2 max-w-sm text-sm leading-relaxed text-ink-soft">
            Saat kamu pergi, mereka tetap dapat rutinitas, main, dan perhatian. Cek kamar yang
            tersedia untuk tanggalmu.
          </p>
          <ButtonLink href="/hotel" className="mt-5">
            Cek ketersediaan <ArrowRight className="h-4 w-4" />
          </ButtonLink>
        </div>
      ) : (
        <div className="space-y-3">
          {bookings.map((booking) => {
            const status = BOOKING_STATUS_META[booking.status] ?? BOOKING_STATUS_META.pending_payment;
            return (
              <Link
                key={booking.id}
                href={`/akun/hotel/${booking.id}`}
                className="flex flex-col gap-4 rounded-[1.75rem] border border-sand-dark/50 bg-cream-soft p-4 transition hover:border-moss/30 md:flex-row md:items-center md:p-5"
              >
                <PetVisual
                  name={booking.room_type?.name ?? "Hotel"}
                  emoji={booking.pet?.species === "anjing" ? "🐶" : "🐱"}
                  imageUrl={booking.room_type?.image_url}
                  className="h-20 w-20 shrink-0 rounded-2xl"
                  sizes="80px"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-[0.95rem] font-semibold text-ink">{booking.room_type?.name ?? "Pet Hotel"}</h2>
                    <Badge tone={status.tone}>{status.label}</Badge>
                  </div>
                  <p className="mt-1 text-[0.72rem] text-ink-soft/70">
                    {booking.pet?.name ?? "Hewanmu"} · {booking.booking_number}
                  </p>
                  <p className="mt-1 flex items-center gap-1.5 text-[0.75rem] text-ink-soft">
                    <CalendarHeart className="h-3.5 w-3.5 text-moss" />
                    {formatDate(booking.check_in)} → {formatDate(booking.check_out)} · {booking.nights} malam
                  </p>
                </div>
                <div className="flex items-center justify-between gap-3 md:flex-col md:items-end">
                  <div className="text-right">
                    <p className="text-[0.62rem] text-ink-soft/55">Total</p>
                    <p className="text-sm font-bold text-ink">{formatIDR(booking.total)}</p>
                  </div>
                  {booking.status === "pending_payment" ? (
                    <span className="rounded-full bg-coral px-3 py-1.5 text-[0.65rem] font-semibold text-white">
                      Bayar deposit
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-[0.65rem] font-semibold text-ink-soft/60">
                      Detail <ArrowRight className="h-3 w-3" />
                    </span>
                  )}
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
