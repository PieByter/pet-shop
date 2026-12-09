import type { Metadata } from "next";
import { CalendarHeart, Coffee } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { requireUser } from "@/lib/auth";
import { getUserCafeReservations } from "@/lib/data/account";
import { formatDate, formatNumber, formatTime } from "@/lib/utils";

export const metadata: Metadata = { title: "Reservasi kafe" };
export const dynamic = "force-dynamic";

const statusMeta: Record<string, { label: string; tone: "gold" | "sage" | "sky" | "coral" | "neutral" }> = {
  pending: { label: "Menunggu konfirmasi", tone: "gold" },
  confirmed: { label: "Terkonfirmasi", tone: "sage" },
  checked_in: { label: "Check-in", tone: "sky" },
  completed: { label: "Selesai", tone: "neutral" },
  cancelled: { label: "Dibatalkan", tone: "coral" },
};

export default async function AccountCafePage() {
  const { user } = await requireUser("/akun/kafe");
  const reservations = await getUserCafeReservations(user.id);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="eyebrow mb-2">Pet cafe</p>
          <h1 className="text-3xl">Reservasi kunjungan</h1>
          <p className="mt-1 text-sm text-ink-soft">
            Slot kunjungan, cover charge, dan pesanan meja di pet cafe kami.
          </p>
        </div>
        <ButtonLink href="/kafe" size="sm">
          <Coffee className="h-4 w-4" /> Reservasi baru
        </ButtonLink>
      </div>

      {reservations.length === 0 ? (
        <div className="flex flex-col items-center rounded-[2rem] border border-dashed border-sand-dark bg-cream-soft px-6 py-16 text-center">
          <span className="grid h-20 w-20 place-items-center rounded-full bg-sand/50">
            <Coffee className="h-8 w-8 text-moss/60" />
          </span>
          <h2 className="mt-4 text-2xl">Belum ada reservasi kafe</h2>
          <p className="mt-2 max-w-sm text-sm leading-relaxed text-ink-soft">
            Nikmati kopi dan camilan sambil bermain dengan hewan. Kapasitas tiap slot dibatasi
            agar semua nyaman.
          </p>
          <ButtonLink href="/kafe" className="mt-5">
            Lihat slot kunjungan
          </ButtonLink>
        </div>
      ) : (
        <div className="space-y-3">
          {reservations.map((reservation) => {
            const status = statusMeta[reservation.status] ?? statusMeta.pending;
            return (
              <article key={reservation.id} className="rounded-[1.75rem] border border-sand-dark/50 bg-cream-soft p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex gap-3">
                    <span className="grid h-11 w-11 place-items-center rounded-full bg-[#e6edf0] text-xl">☕</span>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="text-[0.95rem] font-semibold text-ink">{reservation.reservation_number}</h2>
                        <Badge tone={status.tone}>{status.label}</Badge>
                      </div>
                      <p className="mt-1 flex items-center gap-1.5 text-[0.78rem] text-ink-soft">
                        <CalendarHeart className="h-3.5 w-3.5 text-moss" />
                        {reservation.slot ? formatDate(reservation.slot.date) : "Tanggal"}
                        {reservation.slot ? ` · ${formatTime(reservation.slot.start_time)}–${formatTime(reservation.slot.end_time)} WIB` : ""}
                      </p>
                      <p className="mt-0.5 text-[0.7rem] text-ink-soft/65">
                        {formatNumber(reservation.party_size)} orang · {formatNumber(reservation.pet_count)} hewan
                      </p>
                    </div>
                  </div>
                  <p className="text-[0.7rem] text-ink-soft/55">{reservation.name}</p>
                </div>
                {reservation.notes ? (
                  <p className="mt-3 rounded-xl bg-sand/30 px-3 py-2 text-[0.7rem] text-ink-soft">{reservation.notes}</p>
                ) : null}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
