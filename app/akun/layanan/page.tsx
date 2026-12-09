import type { Metadata } from "next";
import { CalendarCheck2, Scissors, Clock3, Timer } from "lucide-react";

import { AccountFlash, readAccountQuery } from "@/components/account/flash";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { requireUser } from "@/lib/auth";
import { BOOKING_STATUS_META } from "@/lib/constants";
import { getUserServiceBookings } from "@/lib/data/account";
import { cn, formatDateTime, formatIDR, todayJakarta } from "@/lib/utils";

export const metadata: Metadata = { title: "Jadwal layanan" };
export const dynamic = "force-dynamic";

function timeWIB(value: string | null | undefined): string {
  if (!value) return "—";
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Jakarta",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  })
    .format(new Date(value))
    .replace(":", ".");
}

export default async function AccountServicesPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { user } = await requireUser("/akun/layanan");
  const query = await searchParams;
  const flash = readAccountQuery(query);
  const bookings = await getUserServiceBookings(user.id);
  const queueNumber = typeof query.antrean === "string" ? query.antrean : null;
  const today = todayJakarta();

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="eyebrow mb-2">Grooming & klinik</p>
          <h1 className="text-3xl">Jadwal layanan</h1>
          <p className="mt-1 text-sm text-ink-soft">
            Semua jadwal grooming, konsultasi, dan vaksinasi hewanmu.
          </p>
        </div>
        <ButtonLink href="/layanan" size="sm">
          <Scissors className="h-4 w-4" /> Booking layanan
        </ButtonLink>
      </div>

      <AccountFlash
        status={flash.status}
        error={flash.error}
        labels={{
          "booking-dibuat": queueNumber
            ? `Booking berhasil! Nomor antreanmu #${queueNumber}. Estimasi tampil di kartu layanan.`
            : "Booking layanan berhasil dibuat. Sampai jumpa di jadwalmu!",
        }}
      />

      {bookings.some((booking) => booking.service?.category === "grooming") ? (
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 rounded-2xl border border-sand-dark/45 bg-sand/25 px-4 py-3 text-[0.7rem] text-ink-soft/75">
          <span className="flex items-center gap-1.5 font-semibold text-ink">
            <Scissors className="h-3.5 w-3.5 text-moss" /> Cara kerja antrean
          </span>
          <span>Datang 10 menit sebelum jadwal.</span>
          <span>Nomor antrean mengikuti jam booking.</span>
          <span>Estimasi selesai dihitung dari durasi layanan.</span>
        </div>
      ) : null}

      {bookings.length === 0 ? (
        <div className="flex flex-col items-center rounded-[2rem] border border-dashed border-sand-dark bg-cream-soft px-6 py-16 text-center">
          <span className="grid h-20 w-20 place-items-center rounded-full bg-sand/50">
            <CalendarCheck2 className="h-8 w-8 text-moss/60" />
          </span>
          <h2 className="mt-4 text-2xl">Belum ada jadwal layanan</h2>
          <p className="mt-2 max-w-sm text-sm leading-relaxed text-ink-soft">
            Pilih grooming atau konsultasi dokter hewan, lalu tentukan tanggal dan staf favoritmu.
          </p>
          <ButtonLink href="/layanan" className="mt-5">
            Lihat layanan
          </ButtonLink>
        </div>
      ) : (
        <div className="space-y-3">
          {bookings.map((booking) => {
            const status = BOOKING_STATUS_META[booking.status] ?? BOOKING_STATUS_META.confirmed;
            const isGrooming = booking.service?.category === "grooming";
            const bookingDate = booking.queue_date ?? booking.scheduled_at.slice(0, 10);
            const isToday = bookingDate === today;
            const stepIndex =
              booking.status === "completed"
                ? 2
                : booking.status === "in_progress"
                  ? 1
                  : 0;
            return (
              <article
                key={booking.id}
                className={cn(
                  "rounded-[1.75rem] border bg-cream-soft p-5",
                  booking.status === "in_progress"
                    ? "border-moss/40"
                    : "border-sand-dark/50",
                )}
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <span
                      className={cn(
                        "grid h-11 w-11 shrink-0 place-items-center rounded-full text-xl",
                        isGrooming && booking.queue_number
                          ? "bg-gold-light font-display text-[0.8rem] font-bold text-[#7a5a0a]"
                          : "bg-sage",
                      )}
                    >
                      {isGrooming && booking.queue_number
                        ? `#${booking.queue_number}`
                        : booking.service?.category === "klinik"
                          ? "🩺"
                          : booking.service?.category === "vaksin"
                            ? "💉"
                            : "🛁"}
                    </span>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="text-[0.95rem] font-semibold text-ink">
                          {booking.service?.name ?? "Layanan Pawnesia"}
                        </h2>
                        {isGrooming && booking.queue_number ? (
                          <Badge tone={isToday ? "gold" : "outline"}>Antrean #{booking.queue_number}</Badge>
                        ) : null}
                      </div>
                      <p className="mt-0.5 text-[0.72rem] text-ink-soft/70">
                        {booking.booking_number} · {booking.pet?.name ?? "hewanmu"}
                      </p>
                      <p className="mt-1.5 flex items-center gap-1.5 text-[0.78rem] font-medium text-ink-soft">
                        <CalendarCheck2 className="h-3.5 w-3.5 text-moss" />
                        {formatDateTime(booking.scheduled_at)}
                      </p>
                      <p className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-[0.7rem] text-ink-soft/65">
                        <span className="flex items-center gap-1">
                          <Clock3 className="h-3 w-3" />
                          {booking.service?.duration_minutes ?? 60} menit · {booking.staff?.name ?? "staf tersedia"}
                        </span>
                        {booking.estimated_start && booking.estimated_end ? (
                          <span className="flex items-center gap-1 font-medium text-moss">
                            <Timer className="h-3 w-3" />
                            Estimasi {timeWIB(booking.estimated_start)}–{timeWIB(booking.estimated_end)} WIB
                          </span>
                        ) : null}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <Badge tone={status.tone}>
                      {isGrooming && booking.status === "confirmed" ? "Menunggu antrean" : status.label}
                    </Badge>
                    <p className="mt-2 text-sm font-bold text-ink">{formatIDR(booking.price)}</p>
                  </div>
                </div>

                {isGrooming ? (
                  <div className="mt-3 flex items-center gap-1">
                    {["Menunggu", "Dikerjakan", "Selesai"].map((label, index) => {
                      const done = stepIndex >= index;
                      return (
                        <div key={label} className="flex flex-1 items-center gap-1 last:flex-none">
                          <div className="flex flex-col items-center gap-0.5">
                            <span
                              className={cn(
                                "grid h-4 w-4 place-items-center rounded-full border text-[0.5rem] font-bold",
                                done
                                  ? "border-moss bg-moss text-cream-soft"
                                  : "border-sand-dark bg-cream-soft text-ink-soft/35",
                              )}
                            >
                              {done ? "✓" : index + 1}
                            </span>
                            <span className={cn("text-[0.52rem]", done ? "text-ink-soft" : "text-ink-soft/35")}>
                              {label}
                            </span>
                          </div>
                          {index < 2 ? (
                            <span className={cn("mb-3 h-px flex-1", stepIndex > index ? "bg-moss" : "bg-sand-dark/50")} />
                          ) : null}
                        </div>
                      );
                    })}
                    {booking.started_at ? (
                      <p className="ml-2 shrink-0 text-[0.6rem] text-ink-soft/60">
                        {booking.finished_at
                          ? `Selesai ${timeWIB(booking.finished_at)}`
                          : `Mulai ${timeWIB(booking.started_at)}`}
                      </p>
                    ) : null}
                  </div>
                ) : null}

                {booking.notes ? (
                  <p className="mt-3 rounded-xl bg-sand/30 px-3 py-2 text-[0.7rem] text-ink-soft">
                    Catatan: {booking.notes}
                  </p>
                ) : null}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
