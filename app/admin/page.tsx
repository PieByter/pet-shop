import Link from "next/link";
import type { Metadata } from "next";
import {
  AlertTriangle,
  ArrowRight,
  ArrowUpRight,
  Bell,
  CalendarCheck2,
  Coffee,
  HeartHandshake,
  Hotel,
  ListOrdered,
  Package,
  ReceiptText,
  ShoppingBag,
  TrendingUp,
  Wallet,
} from "lucide-react";

import { RealtimeRefresh } from "@/components/admin/realtime-refresh";
import { Badge } from "@/components/ui/badge";
import { PetVisual } from "@/components/ui/pet-visual";
import { requireAdminAccess } from "@/lib/auth";
import {
  APPLICATION_STATUS_META,
  BOOKING_STATUS_META,
  ORDER_STATUS_META,
} from "@/lib/constants";
import { getAdminDashboard } from "@/lib/data/admin";
import { formatDate, formatIDR, formatNumber } from "@/lib/utils";

export const metadata: Metadata = { title: "Panel admin" };
export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const [access, data] = await Promise.all([requireAdminAccess(), getAdminDashboard()]);
  const { metrics, revenueSeries } = data;
  const maxRevenue = Math.max(...revenueSeries.map((point) => point.value), 1);
  const todayLabel = new Intl.DateTimeFormat("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Jakarta",
  }).format(new Date());

  const statCards = [
    {
      label: "Pendapatan tercatat",
      value: formatIDR(metrics.revenue),
      icon: Wallet,
      tone: "bg-moss text-cream-soft",
      hint: "Pesanan aktif & selesai",
    },
    {
      label: "Pesanan hari ini",
      value: formatNumber(metrics.ordersToday),
      icon: ShoppingBag,
      tone: "bg-gold-light text-[#7a5a0a]",
      hint: `${metrics.pendingOrders} menunggu bayar`,
    },
    {
      label: "Tamu hotel mendatang",
      value: formatNumber(metrics.hotelUpcoming),
      icon: Hotel,
      tone: "bg-sky text-[#285463]",
      hint: "Check-in terdekat",
    },
    {
      label: "Pengajuan adopsi",
      value: formatNumber(metrics.adoptionPending),
      icon: HeartHandshake,
      tone: "bg-coral-light text-coral-dark",
      hint: "Perlu ditinjau",
    },
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="eyebrow mb-2">Panel operasional · {todayLabel}</p>
          <h1 className="text-3xl md:text-[2.2rem]">
            Halo, {access.profile.full_name?.split(" ")[0] ?? "Admin"} 👋
          </h1>
          <p className="mt-1 text-sm text-ink-soft">
            Ringkasan toko, hotel, layanan, adopsi, dan cafe dalam satu tampilan.
          </p>
        </div>
        <RealtimeRefresh tables={["orders", "hotel_bookings", "adoption_applications", "cafe_orders"]} />
      </div>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {statCards.map((stat) => (
          <div key={stat.label} className="rounded-[1.5rem] border border-sand-dark/50 bg-cream-soft p-4">
            <div className="flex items-start justify-between">
              <span className={`grid h-10 w-10 place-items-center rounded-full ${stat.tone}`}>
                <stat.icon className="h-4 w-4" />
              </span>
              <TrendingUp className="h-4 w-4 text-moss/30" />
            </div>
            <p className="mt-3 text-xl font-bold tracking-tight text-ink md:text-[1.35rem]">{stat.value}</p>
            <p className="text-[0.68rem] font-medium text-ink-soft/65">{stat.label}</p>
            <p className="mt-1 text-[0.6rem] text-ink-soft/45">{stat.hint}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-4 xl:grid-cols-[1.35fr_0.65fr]">
        <div className="rounded-[1.75rem] border border-sand-dark/50 bg-cream-soft p-5">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl">Penjualan 7 hari</h2>
              <p className="text-[0.68rem] text-ink-soft/60">Nilai pesanan per hari (WIB)</p>
            </div>
            <Badge tone="sage">
              <ArrowUpRight className="h-3 w-3" /> Tren
            </Badge>
          </div>
          <div className="mt-6 flex h-48 items-stretch gap-2 sm:gap-3">
            {revenueSeries.map((point) => (
              <div key={point.label} className="group flex flex-1 flex-col items-center gap-2">
                <span className="invisible text-[0.55rem] font-semibold text-ink-soft transition group-hover:visible">
                  {formatIDR(point.value)}
                </span>
                <div className="flex w-full flex-1 items-end">
                  <div
                    className="w-full rounded-t-lg bg-moss/80 transition duration-300 group-hover:bg-moss"
                    style={{ height: `${Math.max(6, (point.value / maxRevenue) * 100)}%` }}
                    title={`${point.label}: ${formatIDR(point.value)}`}
                  />
                </div>
                <span className="text-[0.6rem] font-medium text-ink-soft/55">{point.label}</span>
              </div>
            ))}
          </div>
          <div className="mt-4 grid grid-cols-3 gap-2 border-t border-sand-dark/40 pt-4">
            <div>
              <p className="text-[0.6rem] text-ink-soft/55">Pesanan menunggu</p>
              <p className="text-lg font-bold text-ink">{metrics.pendingOrders}</p>
            </div>
            <div>
              <p className="text-[0.6rem] text-ink-soft/55">Antrean kafe</p>
              <p className="text-lg font-bold text-ink">{metrics.activeCafeOrders}</p>
            </div>
            <div>
              <p className="text-[0.6rem] text-ink-soft/55">Stok menipis</p>
              <p className={`text-lg font-bold ${metrics.lowStock > 0 ? "text-coral-dark" : "text-ink"}`}>
                {metrics.lowStock}
              </p>
            </div>
          </div>
        </div>

        <div className="space-y-4">
        <div className="rounded-[1.75rem] border border-coral/20 bg-coral-light/40 p-5">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-lg">
              <AlertTriangle className="h-4 w-4 text-coral-dark" /> Perlu perhatian
            </h2>
            <Link href="/admin/produk" className="text-[0.65rem] font-semibold text-coral-dark underline">
              Kelola stok
            </Link>
          </div>
          <div className="mt-3 space-y-2">
            {data.lowStockVariants.length === 0 ? (
              <p className="rounded-xl bg-white/50 px-3 py-4 text-center text-[0.72rem] text-ink-soft">
                Semua stok aman. Kerja bagus!
              </p>
            ) : (
              data.lowStockVariants.slice(0, 5).map((variant) => (
                <div key={variant.id} className="flex items-center justify-between gap-2 rounded-xl bg-white/60 px-3 py-2">
                  <div className="min-w-0">
                    <p className="truncate text-[0.73rem] font-semibold text-ink">{variant.product_name}</p>
                    <p className="text-[0.6rem] text-ink-soft/60">Varian {variant.name}</p>
                  </div>
                  <span className="shrink-0 rounded-full bg-coral px-2 py-0.5 text-[0.62rem] font-bold text-white">
                    {variant.stock} left
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="rounded-[1.75rem] border border-sand-dark/50 bg-cream-soft p-5">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-lg">
              <Bell className="h-4 w-4 text-moss" /> Notifikasi admin
            </h2>
            <span className="rounded-full bg-moss/8 px-2 py-0.5 text-[0.6rem] font-semibold text-moss">
              {data.notifications.filter((item) => !item.is_read).length} baru
            </span>
          </div>
          <div className="mt-3 space-y-2">
            {data.notifications.length === 0 ? (
              <p className="rounded-xl bg-sand/25 px-3 py-4 text-center text-[0.7rem] text-ink-soft">
                Belum ada notifikasi operasional.
              </p>
            ) : (
              data.notifications.slice(0, 4).map((item) => (
                <Link
                  key={item.id}
                  href={item.link ?? "/admin"}
                  className="block rounded-xl bg-sand/25 px-3 py-2 transition hover:bg-sand/40"
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-[0.72rem] font-semibold text-ink">{item.title}</p>
                    {!item.is_read ? <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-coral" /> : null}
                  </div>
                  <p className="mt-0.5 line-clamp-2 text-[0.64rem] leading-relaxed text-ink-soft/70">
                    {item.body}
                  </p>
                  <p className="mt-0.5 text-[0.55rem] text-ink-soft/45">{formatDate(item.created_at)}</p>
                </Link>
              ))
            )}
          </div>
        </div>
        </div>
      </div>

      <div className="grid gap-4 xl:grid-cols-[1.3fr_0.7fr]">
        <div className="rounded-[1.75rem] border border-sand-dark/50 bg-cream-soft p-5">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl">Pesanan terbaru</h2>
              <p className="text-[0.68rem] text-ink-soft/60">Update real-time dari toko</p>
            </div>
            <Link href="/admin/pesanan" className="text-[0.68rem] font-semibold text-moss">
              Semua pesanan →
            </Link>
          </div>
          <div className="mt-4 divide-y divide-sand-dark/35">
            {data.recentOrders.slice(0, 5).map((order) => {
              const status = ORDER_STATUS_META[order.status] ?? ORDER_STATUS_META.pending_payment;
              return (
                <Link
                  key={order.id}
                  href={`/admin/pesanan/${order.id}`}
                  className="flex items-center gap-3 py-2.5 transition hover:bg-sand/20"
                >
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-sand/50">
                    <ReceiptText className="h-3.5 w-3.5 text-moss" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[0.76rem] font-semibold text-ink">
                      {order.customer_name ?? "Pelanggan"}
                    </p>
                    <p className="text-[0.62rem] text-ink-soft/55">
                      {order.order_number} · {formatDate(order.created_at)}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-[0.76rem] font-bold text-ink">{formatIDR(order.total)}</p>
                    <Badge tone={status.tone} className="mt-0.5 scale-90">{status.label}</Badge>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>

        <div className="space-y-4">
          <div className="rounded-[1.75rem] border border-sand-dark/50 bg-cream-soft p-5">
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-lg">
                <CalendarCheck2 className="h-4 w-4 text-moss" /> Tamu hotel
              </h2>
              <Link href="/admin/hotel" className="text-[0.65rem] font-semibold text-moss">Semua →</Link>
            </div>
            {data.hotelArrivals.length === 0 ? (
              <p className="mt-3 rounded-xl bg-sand/25 px-3 py-4 text-center text-[0.7rem] text-ink-soft">
                Belum ada kedatangan terdekat.
              </p>
            ) : (
              <div className="mt-3 space-y-2">
                {data.hotelArrivals.slice(0, 3).map((booking) => (
                  <Link
                    key={booking.id}
                    href={`/admin/hotel/${booking.id}`}
                    className="flex items-center gap-2.5 rounded-xl bg-sand/25 px-3 py-2"
                  >
                    <PetVisual
                      name={booking.pet?.name ?? "Tamu"}
                      emoji={booking.pet?.species === "anjing" ? "🐶" : "🐱"}
                      className="h-9 w-9 rounded-full"
                      sizes="36px"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[0.72rem] font-semibold text-ink">
                        {booking.pet?.name ?? "Tamu"} · {booking.room_type?.name ?? "Kamar"}
                      </p>
                      <p className="text-[0.6rem] text-ink-soft/55">
                        {formatDate(booking.check_in)} · {booking.nights} malam
                      </p>
                    </div>
                    <Badge tone="sage" className="scale-90">
                      {BOOKING_STATUS_META[booking.status]?.label ?? booking.status}
                    </Badge>
                  </Link>
                ))}
              </div>
            )}
          </div>

          <div className="rounded-[1.75rem] border border-sand-dark/50 bg-cream-soft p-5">
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-lg">
                <HeartHandshake className="h-4 w-4 text-coral" /> Adopsi
              </h2>
              <Link href="/admin/adopsi" className="text-[0.65rem] font-semibold text-moss">Semua →</Link>
            </div>
            {data.recentApplications.length === 0 ? (
              <p className="mt-3 rounded-xl bg-sand/25 px-3 py-4 text-center text-[0.7rem] text-ink-soft">
                Tidak ada pengajuan baru.
              </p>
            ) : (
              <div className="mt-3 space-y-2">
                {data.recentApplications.slice(0, 3).map((application) => (
                  <Link
                    key={application.id}
                    href={`/admin/adopsi/${application.id}`}
                    className="flex items-center justify-between gap-2 rounded-xl bg-sand/25 px-3 py-2"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-[0.72rem] font-semibold text-ink">
                        {application.pet?.name ?? application.pet_name ?? "Hewan"}
                      </p>
                      <p className="truncate text-[0.6rem] text-ink-soft/55">
                        {application.full_name}
                      </p>
                    </div>
                    <Badge tone={APPLICATION_STATUS_META[application.status]?.tone ?? "gold"} className="scale-90">
                      {APPLICATION_STATUS_META[application.status]?.label ?? application.status}
                    </Badge>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {[
          { href: "/admin/produk/baru", label: "Tambah produk", text: "Katalog & stok", icon: Package },
          { href: "/admin/pesanan", label: "Proses pesanan", text: "Pembayaran & resi", icon: ReceiptText },
          { href: "/admin/layanan/antrean", label: "Antrean grooming", text: "Mulai & selesaikan", icon: ListOrdered },
          { href: "/admin/kafe/pesanan", label: "Antrean cafe", text: "Dapur real-time", icon: Coffee },
        ].map((action) => (
          <Link
            key={action.href}
            href={action.href}
            className="group flex items-center gap-3 rounded-2xl border border-sand-dark/50 bg-cream-soft p-4 transition hover:border-moss/30"
          >
            <span className="grid h-10 w-10 place-items-center rounded-full bg-sage text-moss">
              <action.icon className="h-4 w-4" />
            </span>
            <div className="flex-1">
              <p className="text-[0.78rem] font-semibold text-ink">{action.label}</p>
              <p className="text-[0.62rem] text-ink-soft/60">{action.text}</p>
            </div>
            <ArrowRight className="h-4 w-4 text-ink-soft/30 transition group-hover:translate-x-0.5 group-hover:text-moss" />
          </Link>
        ))}
      </div>
    </div>
  );
}
