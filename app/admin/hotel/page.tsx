import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, BedDouble, CalendarCheck2, Hotel, Plus } from "lucide-react";

import { RealtimeRefresh } from "@/components/admin/realtime-refresh";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { PetVisual } from "@/components/ui/pet-visual";
import { requireAdminAccess } from "@/lib/auth";
import { BOOKING_STATUS_META } from "@/lib/constants";
import { getAdminHotelBookings } from "@/lib/data/admin";
import { cn, formatDate, formatIDR } from "@/lib/utils";

export const metadata: Metadata = { title: "Pet hotel" };
export const dynamic = "force-dynamic";

const tabs = [
  { value: "all", label: "Semua" },
  { value: "pending_payment", label: "Menunggu deposit" },
  { value: "confirmed", label: "Terkonfirmasi" },
  { value: "checked_in", label: "Menginap" },
  { value: "checked_out", label: "Selesai" },
  { value: "cancelled", label: "Batal" },
];

export default async function AdminHotelPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requireAdminAccess("hotel");
  const query = await searchParams;
  const tab = typeof query.status === "string" ? query.status : "all";
  const { bookings } = await getAdminHotelBookings();
  const filtered = tab === "all" ? bookings : bookings.filter((booking) => booking.status === tab);
  const staying = bookings.filter((booking) => booking.status === "checked_in").length;
  const upcoming = bookings.filter((booking) => booking.status === "confirmed").length;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="eyebrow mb-2">Pet hotel</p>
          <h1 className="text-3xl">Reservasi & kamar</h1>
          <p className="mt-1 text-sm text-ink-soft">
            Kelola kedatangan, check-in/out, laporan harian, dan ketersediaan kamar.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <RealtimeRefresh tables={["hotel_bookings", "daily_reports"]} />
          <ButtonLink href="/admin/hotel/kamar" size="sm" variant="secondary">
            <BedDouble className="h-4 w-4" /> Kelola kamar
          </ButtonLink>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        {[
          { label: "Sedang menginap", value: staying, icon: Hotel, tone: "bg-sky text-[#285463]" },
          { label: "Kedatangan terkonfirmasi", value: upcoming, icon: CalendarCheck2, tone: "bg-sage text-moss" },
          { label: "Total reservasi", value: bookings.length, icon: BedDouble, tone: "bg-gold-light text-[#7a5a0a]" },
        ].map((stat) => (
          <div key={stat.label} className="flex items-center gap-3 rounded-2xl border border-sand-dark/45 bg-cream-soft p-4">
            <span className={`grid h-9 w-9 place-items-center rounded-full ${stat.tone}`}>
              <stat.icon className="h-4 w-4" />
            </span>
            <div>
              <p className="text-lg font-bold text-ink">{stat.value}</p>
              <p className="text-[0.65rem] text-ink-soft/60">{stat.label}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap gap-1.5 rounded-2xl border border-sand-dark/45 bg-cream-soft p-2">
        {tabs.map((item) => (
          <Link
            key={item.value}
            href={item.value === "all" ? "/admin/hotel" : `/admin/hotel?status=${item.value}`}
            className={cn(
              "rounded-full px-3 py-1.5 text-[0.7rem] font-semibold transition",
              tab === item.value ? "bg-ink text-cream-soft" : "text-ink-soft hover:bg-ink/[0.04]",
            )}
          >
            {item.label}
          </Link>
        ))}
      </div>

      <div className="space-y-2.5">
        {filtered.length === 0 ? (
          <div className="rounded-[2rem] border border-dashed border-sand-dark bg-cream-soft px-6 py-14 text-center">
            <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-sand/50">
              <Hotel className="h-6 w-6 text-moss/50" />
            </span>
            <p className="mt-3 text-sm font-semibold text-ink">Belum ada reservasi pada filter ini</p>
          </div>
        ) : (
          filtered.map((booking) => {
            const meta = BOOKING_STATUS_META[booking.status] ?? BOOKING_STATUS_META.pending_payment;
            return (
              <Link
                key={booking.id}
                href={`/admin/hotel/${booking.id}`}
                className="group flex flex-col gap-3 rounded-[1.5rem] border border-sand-dark/50 bg-cream-soft p-4 transition hover:border-moss/30 md:flex-row md:items-center"
              >
                <PetVisual
                  name={booking.pet?.name ?? "Tamu"}
                  emoji={booking.pet?.species === "anjing" ? "🐶" : "🐱"}
                  className="h-14 w-14 shrink-0 rounded-2xl"
                  sizes="56px"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-[0.84rem] font-semibold text-ink">
                      {booking.pet?.name ?? "Tamu"} · {booking.room_type?.name ?? "Kamar"}
                    </p>
                    <Badge tone={meta.tone}>{meta.label}</Badge>
                  </div>
                  <p className="mt-0.5 text-[0.65rem] text-ink-soft/60">
                    {booking.booking_number} · {booking.customer_name ?? "Pelanggan"} · kamar {booking.room?.code ?? "—"}
                  </p>
                  <p className="mt-1 text-[0.7rem] text-ink-soft">
                    {formatDate(booking.check_in)} → {formatDate(booking.check_out)} · {booking.nights} malam
                  </p>
                </div>
                <div className="flex items-center justify-between gap-3 md:flex-col md:items-end">
                  <p className="text-[0.85rem] font-bold text-ink">{formatIDR(booking.total)}</p>
                  <span className="inline-flex items-center gap-1 text-[0.65rem] font-semibold text-ink-soft/55">
                    Detail <ArrowRight className="h-3 w-3" />
                  </span>
                </div>
              </Link>
            );
          })
        )}
      </div>
    </div>
  );
}
