import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ReceiptText, Search } from "lucide-react";

import { RealtimeRefresh } from "@/components/admin/realtime-refresh";
import { Badge } from "@/components/ui/badge";
import { requireAdminAccess } from "@/lib/auth";
import { ORDER_STATUS_META } from "@/lib/constants";
import { getAdminOrders } from "@/lib/data/admin";
import { cn, formatDate, formatIDR } from "@/lib/utils";

export const metadata: Metadata = { title: "Pesanan" };
export const dynamic = "force-dynamic";

const tabs = [
  { value: "all", label: "Semua" },
  { value: "pending_payment", label: "Menunggu bayar" },
  { value: "paid", label: "Dibayar" },
  { value: "processing", label: "Diproses" },
  { value: "shipped", label: "Dikirim" },
  { value: "completed", label: "Selesai" },
  { value: "cancelled", label: "Batal" },
];

export default async function AdminOrdersPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requireAdminAccess("orders");
  const query = await searchParams;
  const status = typeof query.status === "string" ? query.status : "all";
  const q = typeof query.q === "string" ? query.q.toLowerCase() : "";
  const { orders } = await getAdminOrders(status);
  const filtered = orders.filter(
    (order) =>
      !q ||
      order.order_number.toLowerCase().includes(q) ||
      (order.customer_name ?? "").toLowerCase().includes(q),
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="eyebrow mb-2">Transaksi</p>
          <h1 className="text-3xl">Pesanan</h1>
          <p className="mt-1 text-sm text-ink-soft">
            Verifikasi pembayaran, proses, kirim, dan selesaikan pesanan.
          </p>
        </div>
        <RealtimeRefresh tables={["orders", "payments"]} />
      </div>

      <div className="flex flex-wrap gap-1.5 rounded-2xl border border-sand-dark/45 bg-cream-soft p-2">
        {tabs.map((tab) => (
          <Link
            key={tab.value}
            href={tab.value === "all" ? "/admin/pesanan" : `/admin/pesanan?status=${tab.value}`}
            className={cn(
              "rounded-full px-3 py-1.5 text-[0.7rem] font-semibold transition",
              status === tab.value ? "bg-ink text-cream-soft" : "text-ink-soft hover:bg-ink/[0.04]",
            )}
          >
            {tab.label}
          </Link>
        ))}
      </div>

      <form action="/admin/pesanan" method="get" className="flex gap-2 rounded-2xl border border-sand-dark/45 bg-cream-soft p-3">
        {status !== "all" ? <input type="hidden" name="status" value={status} /> : null}
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-soft/40" />
          <input name="q" type="search" defaultValue={q} placeholder="Cari nomor pesanan atau pelanggan…" className="field pl-9" />
        </div>
        <button type="submit" className="inline-flex h-10 items-center rounded-full bg-moss px-4 text-[0.73rem] font-semibold text-cream-soft">
          Cari
        </button>
      </form>

      <div className="space-y-2.5">
        {filtered.length === 0 ? (
          <div className="rounded-[2rem] border border-dashed border-sand-dark bg-cream-soft px-6 py-14 text-center">
            <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-sand/50">
              <ReceiptText className="h-6 w-6 text-moss/50" />
            </span>
            <p className="mt-3 text-sm font-semibold text-ink">Tidak ada pesanan</p>
            <p className="text-[0.72rem] text-ink-soft/60">Coba status atau kata kunci lain.</p>
          </div>
        ) : (
          filtered.map((order) => {
            const meta = ORDER_STATUS_META[order.status] ?? ORDER_STATUS_META.pending_payment;
            return (
              <Link
                key={order.id}
                href={`/admin/pesanan/${order.id}`}
                className="group grid gap-3 rounded-[1.5rem] border border-sand-dark/50 bg-cream-soft p-4 transition hover:border-moss/30 md:grid-cols-[1.5fr_0.8fr_0.7fr_auto] md:items-center"
              >
                <div className="flex items-center gap-3">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-sand/50">
                    <ReceiptText className="h-4 w-4 text-moss" />
                  </span>
                  <div className="min-w-0">
                    <p className="font-mono text-[0.76rem] font-semibold text-ink">{order.order_number}</p>
                    <p className="truncate text-[0.65rem] text-ink-soft/60">
                      {order.customer_name ?? "Pelanggan"} · {formatDate(order.created_at)}
                    </p>
                  </div>
                </div>
                <div className="text-[0.7rem] text-ink-soft">
                  <p className="font-semibold text-ink">{formatIDR(order.total)}</p>
                  <p>{order.items?.length ?? 0} item · {order.courier ?? "kurir"}</p>
                </div>
                <div>
                  <Badge tone={meta.tone}>{meta.label}</Badge>
                </div>
                <div className="flex items-center justify-between gap-2 md:justify-end">
                  {order.tracking_number ? (
                    <span className="text-[0.62rem] text-ink-soft/55">Resi {order.tracking_number}</span>
                  ) : null}
                  <ArrowRight className="h-4 w-4 text-ink-soft/30 transition group-hover:translate-x-0.5 group-hover:text-moss" />
                </div>
              </Link>
            );
          })
        )}
      </div>
    </div>
  );
}
