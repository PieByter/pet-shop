import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Package, ReceiptText } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { PetVisual } from "@/components/ui/pet-visual";
import { requireUser } from "@/lib/auth";
import { ORDER_STATUS_META } from "@/lib/constants";
import { getUserOrders } from "@/lib/data/account";
import { cn, formatDate, formatIDR } from "@/lib/utils";

export const metadata: Metadata = { title: "Pesanan saya" };
export const dynamic = "force-dynamic";

const tabs = [
  { value: "all", label: "Semua" },
  { value: "pending", label: "Menunggu bayar" },
  { value: "active", label: "Diproses" },
  { value: "shipped", label: "Dikirim" },
  { value: "completed", label: "Selesai" },
  { value: "cancelled", label: "Dibatalkan" },
];

export default async function OrdersPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { user } = await requireUser("/akun/pesanan");
  const query = await searchParams;
  const tab = typeof query.tab === "string" ? query.tab : "all";
  const bundles = await getUserOrders(user.id);

  const filtered = bundles.filter(({ order }) => {
    if (tab === "all") return true;
    if (tab === "pending") return order.status === "pending_payment";
    if (tab === "active") return ["paid", "processing"].includes(order.status);
    if (tab === "shipped") return order.status === "shipped";
    if (tab === "completed") return order.status === "completed";
    if (tab === "cancelled") return order.status === "cancelled";
    return true;
  });

  return (
    <div className="space-y-5">
      <div>
        <p className="eyebrow mb-2">Pesanan</p>
        <h1 className="text-3xl">Riwayat belanja</h1>
        <p className="mt-1 text-sm text-ink-soft">Semua pesanan dan statusnya, dalam satu tempat.</p>
      </div>

      <div className="flex flex-wrap gap-1.5 rounded-2xl border border-sand-dark/45 bg-cream-soft p-2">
        {tabs.map((item) => {
          const active = tab === item.value;
          return (
            <Link
              key={item.value}
              href={item.value === "all" ? "/akun/pesanan" : `/akun/pesanan?tab=${item.value}`}
              className={cn(
                "rounded-full px-3.5 py-2 text-[0.72rem] font-semibold transition",
                active ? "bg-moss text-cream-soft" : "text-ink-soft hover:bg-ink/[0.04]",
              )}
            >
              {item.label}
            </Link>
          );
        })}
      </div>

      {filtered.length === 0 ? (
        <div className="flex flex-col items-center rounded-[2rem] border border-dashed border-sand-dark bg-cream-soft px-6 py-16 text-center">
          <span className="grid h-20 w-20 place-items-center rounded-full bg-sand/50">
            <ReceiptText className="h-8 w-8 text-moss/60" />
          </span>
          <h2 className="mt-4 text-2xl">Belum ada pesanan di sini</h2>
          <p className="mt-2 max-w-sm text-sm leading-relaxed text-ink-soft">
            Pesanan yang kamu buat akan muncul beserta status pembayaran dan pengirimannya.
          </p>
          <ButtonLink href="/produk" className="mt-5">
            Mulai belanja <ArrowRight className="h-4 w-4" />
          </ButtonLink>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map(({ order, items, payment }) => {
            const status = ORDER_STATUS_META[order.status] ?? ORDER_STATUS_META.pending_payment;
            return (
              <article key={order.id} className="rounded-[1.75rem] border border-sand-dark/50 bg-cream-soft p-4 md:p-5">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-sand-dark/35 pb-3">
                  <div>
                    <p className="text-[0.68rem] text-ink-soft/60">{formatDate(order.created_at)}</p>
                    <p className="mt-0.5 font-mono text-[0.78rem] font-semibold text-ink">{order.order_number}</p>
                  </div>
                  <Badge tone={status.tone}>{status.label}</Badge>
                </div>

                <div className="flex flex-wrap items-center gap-4 py-4">
                  <div className="flex -space-x-2">
                    {items.slice(0, 3).map((item) => (
                      <PetVisual
                        key={item.id}
                        name={item.product_name}
                        emoji="🐾"
                        imageUrl={item.image_url}
                        className="h-12 w-12 rounded-full border-2 border-cream-soft"
                        sizes="48px"
                      />
                    ))}
                    {items.length > 3 ? (
                      <span className="grid h-12 w-12 place-items-center rounded-full border-2 border-cream-soft bg-sand text-[0.65rem] font-bold text-ink-soft">
                        +{items.length - 3}
                      </span>
                    ) : null}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="line-clamp-1 text-[0.82rem] font-semibold text-ink">
                      {items.map((item) => item.product_name).join(", ") || "Pesanan"}
                    </p>
                    <p className="mt-0.5 text-[0.68rem] text-ink-soft/65">
                      {items.reduce((sum, item) => sum + item.quantity, 0)} item · {order.courier ?? "kurir"}
                      {order.tracking_number ? ` · resi ${order.tracking_number}` : ""}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-[0.65rem] text-ink-soft/55">Total</p>
                    <p className="text-[0.95rem] font-bold text-ink">{formatIDR(order.total)}</p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="flex items-center gap-1 text-[0.66rem] text-ink-soft/60">
                    <Package className="h-3.5 w-3.5" />
                    {order.status === "shipped"
                      ? "Paket sedang dalam perjalanan"
                      : order.status === "completed"
                        ? "Pesanan selesai"
                        : order.status === "pending_payment"
                          ? "Selesaikan pembayaran untuk memproses"
                          : "Kami siapkan pesananmu"}
                  </p>
                  <div className="flex gap-2">
                    {order.status === "pending_payment" && payment ? (
                      <Link
                        href={`/pembayaran/${order.order_number}`}
                        className="inline-flex h-9 items-center rounded-full bg-coral px-4 text-[0.72rem] font-semibold text-white transition hover:bg-coral-dark"
                      >
                        Bayar
                      </Link>
                    ) : null}
                    <Link
                      href={`/pesanan/${order.order_number}`}
                      className="inline-flex h-9 items-center gap-1 rounded-full border border-sand-dark bg-white px-4 text-[0.72rem] font-semibold text-ink-soft transition hover:border-moss/30 hover:text-moss"
                    >
                      Detail <ArrowRight className="h-3 w-3" />
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
