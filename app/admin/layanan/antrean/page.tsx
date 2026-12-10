import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowLeft,
  CalendarDays,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Play,
  Scissors,
  Users,
} from "lucide-react";

import { updateServiceBookingStatusAction } from "@/app/actions/admin-services";
import { RealtimeRefresh } from "@/components/admin/realtime-refresh";
import { AdminFlash, readAdminQuery } from "@/components/admin/flash";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { requireAdminAccess } from "@/lib/auth";
import { getGroomingQueue, summarizeGroomingQueue } from "@/lib/data/services";
import type { AdminGroomingBooking } from "@/lib/data/services";
import {
  addDaysToDateString,
  cn,
  formatDate,
  formatIDR,
  todayJakarta,
} from "@/lib/utils";

export const metadata: Metadata = { title: "Antrean grooming" };
export const dynamic = "force-dynamic";

function timeOf(iso: string | null | undefined): string {
  if (!iso) return "—";
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Jakarta",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(new Date(iso)).replace(":", ".");
}

function QueueCard({
  booking,
  date,
  tone,
}: {
  booking: AdminGroomingBooking;
  date: string;
  tone: "waiting" | "active" | "done";
}) {
  const start = booking.estimated_start ?? booking.scheduled_at;
  const end = booking.estimated_end;
  const returnTo = `/admin/layanan/antrean?date=${date}`;

  return (
    <article
      className={cn(
        "rounded-[1.4rem] border bg-cream-soft p-4",
        tone === "active"
          ? "border-moss/40 shadow-[0_18px_35px_-30px_rgba(37,92,67,0.7)]"
          : tone === "done"
            ? "border-sand-dark/35 opacity-80"
            : "border-sand-dark/50",
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <span
            className={cn(
              "grid h-12 w-12 place-items-center rounded-2xl font-display text-lg font-bold",
              tone === "active"
                ? "bg-moss text-cream-soft"
                : tone === "done"
                  ? "bg-sand/50 text-ink-soft"
                  : "bg-gold-light text-[#7a5a0a]",
            )}
          >
            #{booking.queue_number ?? "—"}
          </span>
          <div>
            <p className="text-[0.85rem] font-semibold text-ink">{booking.pet?.name ?? "Hewan"}</p>
            <p className="text-[0.65rem] text-ink-soft/60">{booking.service?.name ?? "Grooming"}</p>
          </div>
        </div>
        <Badge tone={tone === "active" ? "sage" : tone === "done" ? "neutral" : "gold"}>
          {tone === "active" ? "Dikerjakan" : tone === "done" ? "Selesai" : "Menunggu"}
        </Badge>
      </div>

      <div className="mt-3 grid grid-cols-2 gap-2 text-[0.68rem]">
        <div className="rounded-xl bg-sand/30 px-2.5 py-2">
          <p className="text-[0.55rem] uppercase tracking-wide text-ink-soft/50">Jadwal</p>
          <p className="mt-0.5 font-semibold text-ink">{timeOf(start)} WIB</p>
        </div>
        <div className="rounded-xl bg-sand/30 px-2.5 py-2">
          <p className="text-[0.55rem] uppercase tracking-wide text-ink-soft/50">Estimasi selesai</p>
          <p className="mt-0.5 font-semibold text-ink">{timeOf(end)} WIB</p>
        </div>
      </div>

      <div className="mt-3 space-y-1 text-[0.68rem] leading-relaxed text-ink-soft/75">
        <p className="flex items-center gap-1.5">
          <Scissors className="h-3 w-3 text-moss" />
          {booking.staff?.name ?? "Groomer otomatis"}
        </p>
        <p className="flex items-center gap-1.5">
          <Users className="h-3 w-3 text-moss" />
          {booking.customer_name ?? "Pelanggan"}
          {booking.customer_phone ? ` · ${booking.customer_phone}` : ""}
        </p>
        {booking.notes ? <p className="rounded-lg bg-sand/30 px-2 py-1.5">Catatan: {booking.notes}</p> : null}
      </div>

      <div className="mt-3 flex items-center justify-between border-t border-sand-dark/35 pt-2.5">
        <p className="text-[0.62rem] text-ink-soft/50">
          {tone === "active" && booking.started_at
            ? `Mulai ${timeOf(booking.started_at)}`
            : tone === "done" && booking.finished_at
              ? `Selesai ${timeOf(booking.finished_at)}`
              : formatIDR(booking.price)}
        </p>
        <div className="flex items-center gap-1.5">
          {tone === "waiting" ? (
            <>
              <form action={updateServiceBookingStatusAction}>
                <input type="hidden" name="id" value={booking.id} />
                <input type="hidden" name="status" value="in_progress" />
                <input type="hidden" name="return_to" value={returnTo} />
                <Button type="submit" size="sm">
                  <Play className="h-3 w-3" /> Mulai
                </Button>
              </form>
            </>
          ) : null}
          {tone === "active" ? (
            <form action={updateServiceBookingStatusAction}>
              <input type="hidden" name="id" value={booking.id} />
              <input type="hidden" name="status" value="completed" />
              <input type="hidden" name="return_to" value={returnTo} />
              <Button type="submit" size="sm" variant="secondary">
                <Check className="h-3 w-3" /> Selesai
              </Button>
            </form>
          ) : null}
          {tone !== "done" ? (
            <form action={updateServiceBookingStatusAction}>
              <input type="hidden" name="id" value={booking.id} />
              <input type="hidden" name="status" value="cancelled" />
              <input type="hidden" name="return_to" value={returnTo} />
              <button
                type="submit"
                className="inline-flex h-8 items-center rounded-full px-2.5 text-[0.62rem] font-semibold text-ink-soft/55 transition hover:bg-coral-light hover:text-coral-dark"
              >
                Batal
              </button>
            </form>
          ) : null}
        </div>
      </div>
    </article>
  );
}

function QueueColumn({
  title,
  count,
  tone,
  children,
}: {
  title: string;
  count: number;
  tone: "waiting" | "active" | "done";
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-[1.75rem] border border-sand-dark/45 bg-[#f4f0e6]/80 p-4">
      <div className="flex items-center justify-between">
        <h2 className="flex items-center gap-2 text-[0.88rem] font-semibold text-ink">
          <span
            className={cn(
              "h-2 w-2 rounded-full",
              tone === "active" ? "bg-moss" : tone === "done" ? "bg-ink-soft/30" : "bg-gold",
            )}
          />
          {title}
        </h2>
        <span className="rounded-full bg-cream-soft px-2 py-0.5 text-[0.62rem] font-bold text-ink-soft">
          {count}
        </span>
      </div>
      <div className="mt-3 space-y-2.5">{children}</div>
    </section>
  );
}

export default async function AdminGroomingQueuePage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requireAdminAccess("services");
  const query = await searchParams;
  const requestedDate = typeof query.date === "string" ? query.date : "";
  const date =
    /^\d{4}-\d{2}-\d{2}$/.test(requestedDate) &&
    !Number.isNaN(new Date(`${requestedDate}T00:00:00Z`).getTime())
      ? requestedDate
      : todayJakarta();
  const flash = readAdminQuery(query);
  const { bookings, demo } = await getGroomingQueue(date);
  const summary = summarizeGroomingQueue(bookings);

  const waiting = bookings.filter((booking) => booking.status === "confirmed");
  const active = bookings.filter((booking) => booking.status === "in_progress");
  const done = bookings.filter((booking) => booking.status === "completed");
  const cancelled = bookings.filter((booking) => booking.status === "cancelled");
  const isToday = date === todayJakarta();

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Link href="/admin/layanan" className="inline-flex items-center gap-2 text-[0.75rem] font-semibold text-ink-soft hover:text-moss">
          <ArrowLeft className="h-4 w-4" /> Layanan & booking
        </Link>
        <RealtimeRefresh tables={["service_bookings"]} intervalSeconds={20} />
      </div>

      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="eyebrow mb-2">Antrean grooming</p>
          <h1 className="text-3xl">Papan antrean</h1>
          <p className="mt-1 max-w-xl text-sm text-ink-soft">
            Urutkan pengerjaan berdasarkan nomor antrean. Estimasi dihitung dari durasi layanan
            yang dipilih.
          </p>
        </div>
        <div className="flex items-center gap-2">
          {demo ? <Badge tone="neutral">Demo</Badge> : null}
          <Link
            href={`/admin/layanan/antrean?date=${addDaysToDateString(date, -1)}`}
            className="grid h-9 w-9 place-items-center rounded-full border border-sand-dark bg-cream-soft text-ink-soft"
            aria-label="Hari sebelumnya"
          >
            <ChevronLeft className="h-4 w-4" />
          </Link>
          <div className="rounded-xl border border-sand-dark/50 bg-cream-soft px-3 py-1.5 text-center">
            <p className="flex items-center gap-1.5 text-[0.7rem] font-semibold text-ink">
              <CalendarDays className="h-3.5 w-3.5 text-moss" />
              {isToday ? "Hari ini" : formatDate(date)}
            </p>
            <p className="text-[0.58rem] text-ink-soft/55">{formatDate(date)}</p>
          </div>
          <Link
            href={`/admin/layanan/antrean?date=${addDaysToDateString(date, 1)}`}
            className="grid h-9 w-9 place-items-center rounded-full border border-sand-dark bg-cream-soft text-ink-soft"
            aria-label="Hari berikutnya"
          >
            <ChevronRight className="h-4 w-4" />
          </Link>
          {!isToday ? (
            <Link href="/admin/layanan/antrean" className="text-[0.65rem] font-semibold text-moss underline">
              Hari ini
            </Link>
          ) : null}
        </div>
      </div>

      <AdminFlash
        status={flash.status}
        error={flash.error}
        labels={{ "status-booking-diperbarui": "Status antrean diperbarui." }}
      />

      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {[
          { label: "Menunggu", value: summary.waiting, icon: Clock3, tone: "bg-gold-light text-[#7a5a0a]" },
          { label: "Dikerjakan", value: summary.inProgress, icon: Scissors, tone: "bg-sage text-moss" },
          { label: "Selesai", value: summary.completed, icon: Check, tone: "bg-sky text-[#285463]" },
          { label: "Rata-rata durasi", value: `${summary.averageDuration} mnt`, icon: Clock3, tone: "bg-coral-light text-coral-dark" },
        ].map((stat) => (
          <div key={stat.label} className="flex items-center gap-2.5 rounded-2xl border border-sand-dark/45 bg-cream-soft p-3.5">
            <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-full ${stat.tone}`}>
              <stat.icon className="h-4 w-4" />
            </span>
            <div>
              <p className="text-lg font-bold leading-tight text-ink">{stat.value}</p>
              <p className="text-[0.6rem] text-ink-soft/60">{stat.label}</p>
            </div>
          </div>
        ))}
      </div>

      {bookings.length === 0 ? (
        <div className="rounded-[2rem] border border-dashed border-sand-dark bg-cream-soft px-6 py-16 text-center">
          <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-sand/50">
            <Scissors className="h-7 w-7 text-moss/50" />
          </span>
          <h2 className="mt-4 text-xl">Belum ada antrean untuk tanggal ini</h2>
          <p className="mt-1 text-[0.72rem] text-ink-soft/60">
            Booking grooming yang masuk akan muncul di sini secara otomatis.
          </p>
        </div>
      ) : (
        <div className="grid gap-3 lg:grid-cols-3">
          <QueueColumn title="Menunggu" count={waiting.length} tone="waiting">
            {waiting.length === 0 ? (
              <p className="rounded-xl bg-cream-soft px-3 py-5 text-center text-[0.68rem] text-ink-soft/55">
                Tidak ada antrean menunggu.
              </p>
            ) : (
              waiting.map((booking) => (
                <QueueCard key={booking.id} booking={booking} date={date} tone="waiting" />
              ))
            )}
          </QueueColumn>
          <QueueColumn title="Sedang dikerjakan" count={active.length} tone="active">
            {active.length === 0 ? (
              <p className="rounded-xl bg-cream-soft px-3 py-5 text-center text-[0.68rem] text-ink-soft/55">
                Belum ada yang dikerjakan.
              </p>
            ) : (
              active.map((booking) => (
                <QueueCard key={booking.id} booking={booking} date={date} tone="active" />
              ))
            )}
          </QueueColumn>
          <QueueColumn title="Selesai" count={done.length + cancelled.length} tone="done">
            {done.length === 0 && cancelled.length === 0 ? (
              <p className="rounded-xl bg-cream-soft px-3 py-5 text-center text-[0.68rem] text-ink-soft/55">
                Belum ada layanan selesai.
              </p>
            ) : (
              <>
                {done.map((booking) => (
                  <QueueCard key={booking.id} booking={booking} date={date} tone="done" />
                ))}
                {cancelled.map((booking) => (
                  <div key={booking.id} className="rounded-[1.4rem] border border-coral/20 bg-coral-light/30 px-3 py-2.5 text-[0.68rem]">
                    <p className="font-semibold text-coral-dark">
                      #{booking.queue_number ?? "—"} · {booking.pet?.name ?? "Hewan"} dibatalkan
                    </p>
                    <p className="text-[0.6rem] text-ink-soft/55">{booking.service?.name}</p>
                  </div>
                ))}
              </>
            )}
          </QueueColumn>
        </div>
      )}

      <div className="rounded-2xl border border-sand-dark/40 bg-cream-soft px-4 py-3 text-[0.68rem] leading-relaxed text-ink-soft/70">
        <p className="font-semibold text-ink">Alur singkat</p>
        <p className="mt-0.5">
          Pelanggan datang → staf menekan “Mulai” saat hewan masuk meja → “Selesai” setelah
          grooming rampung. Nomor antrean dan estimasi otomatis terlihat di akun pelanggan.
        </p>
      </div>
    </div>
  );
}
