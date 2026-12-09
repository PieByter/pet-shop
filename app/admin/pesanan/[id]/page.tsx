import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  CreditCard,
  MapPin,
  Package,
  Printer,
  Truck,
  UserRound,
} from "lucide-react";

import { refundOrderPaymentAction, updateOrderAction } from "@/app/actions/admin-orders";
import { AdminFlash, readAdminQuery } from "@/components/admin/flash";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PetVisual } from "@/components/ui/pet-visual";
import { requireAdminAccess } from "@/lib/auth";
import { COURIERS, ORDER_STATUS_META, PAYMENT_STATUS_META } from "@/lib/constants";
import { getAdminOrder } from "@/lib/data/admin";
import { formatDateTime, formatIDR } from "@/lib/utils";

export const metadata: Metadata = { title: "Detail pesanan" };
export const dynamic = "force-dynamic";

export default async function AdminOrderDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requireAdminAccess("orders");
  const { id } = await params;
  const query = await searchParams;
  const flash = readAdminQuery(query);
  const { order, demo } = await getAdminOrder(id);
  if (!order) notFound();

  const status = ORDER_STATUS_META[order.status] ?? ORDER_STATUS_META.pending_payment;
  const address = (order.address_snapshot ?? {}) as Record<string, string>;
  const items = order.items ?? [];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Link href="/admin/pesanan" className="inline-flex items-center gap-2 text-[0.75rem] font-semibold text-ink-soft hover:text-moss">
          <ArrowLeft className="h-4 w-4" /> Semua pesanan
        </Link>
        <Link
          href={`/admin/pesanan/${order.id}/label`}
          className="inline-flex h-9 items-center gap-1.5 rounded-full border border-sand-dark bg-cream-soft px-4 text-[0.7rem] font-semibold text-ink-soft hover:border-moss/30"
        >
          <Printer className="h-3.5 w-3.5" /> Label pengiriman
        </Link>
      </div>

      <AdminFlash status={flash.status} error={flash.error} />

      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="eyebrow mb-2">Pesanan</p>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-3xl">{order.order_number}</h1>
            <Badge tone={status.tone}>{status.label}</Badge>
            {demo ? <Badge tone="neutral">Demo</Badge> : null}
          </div>
          <p className="mt-1 text-sm text-ink-soft">Dibuat {formatDateTime(order.created_at)}</p>
        </div>
        <p className="text-2xl font-bold tracking-tight text-ink">{formatIDR(order.total)}</p>
      </div>

      <div className="grid gap-4 xl:grid-cols-[1fr_21rem]">
        <div className="space-y-4">
          <div className="rounded-[1.75rem] border border-sand-dark/50 bg-cream-soft p-5">
            <h2 className="flex items-center gap-2 text-lg">
              <Package className="h-4 w-4 text-moss" /> Item pesanan
            </h2>
            <div className="mt-3 divide-y divide-sand-dark/35">
              {items.length === 0 ? (
                <p className="py-6 text-center text-[0.72rem] text-ink-soft/60">
                  Detail item tidak tersedia pada data demo.
                </p>
              ) : (
                items.map((item) => (
                  <div key={item.id} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
                    <PetVisual
                      name={item.product_name}
                      emoji="🐾"
                      imageUrl={item.image_url}
                      className="h-12 w-12 shrink-0 rounded-xl"
                      sizes="48px"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[0.8rem] font-semibold text-ink">{item.product_name}</p>
                      <p className="text-[0.65rem] text-ink-soft/55">
                        {item.variant_name} · {item.sku} · {item.quantity}×
                      </p>
                    </div>
                    <p className="text-[0.78rem] font-semibold text-ink">{formatIDR(item.line_total)}</p>
                  </div>
                ))
              )}
            </div>

            <dl className="mt-4 space-y-2 border-t border-sand-dark/40 pt-3 text-[0.75rem]">
              <div className="flex justify-between">
                <dt className="text-ink-soft">Subtotal</dt>
                <dd className="font-semibold text-ink">{formatIDR(order.subtotal)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-ink-soft">Ongkir</dt>
                <dd className="text-ink">{formatIDR(order.shipping_cost)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-ink-soft">Diskon</dt>
                <dd className="text-moss">− {formatIDR(order.discount)}</dd>
              </div>
              <div className="flex justify-between border-t border-sand-dark/40 pt-2">
                <dt className="font-semibold text-ink">Total</dt>
                <dd className="text-base font-bold text-ink">{formatIDR(order.total)}</dd>
              </div>
            </dl>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-[1.75rem] border border-sand-dark/50 bg-cream-soft p-5">
              <h2 className="flex items-center gap-2 text-sm font-semibold text-ink">
                <UserRound className="h-4 w-4 text-moss" /> Pelanggan
              </h2>
              <div className="mt-2.5 text-[0.75rem] leading-relaxed text-ink-soft">
                <p className="font-semibold text-ink">{order.customer_name ?? address.recipient_name ?? "—"}</p>
                <p>{order.customer_phone ?? address.phone ?? "—"}</p>
                {order.notes ? (
                  <p className="mt-2 rounded-lg bg-sand/35 px-3 py-2">Catatan: {order.notes}</p>
                ) : null}
              </div>
            </div>
            <div className="rounded-[1.75rem] border border-sand-dark/50 bg-cream-soft p-5">
              <h2 className="flex items-center gap-2 text-sm font-semibold text-ink">
                <MapPin className="h-4 w-4 text-moss" /> Alamat pengiriman
              </h2>
              <div className="mt-2.5 text-[0.75rem] leading-relaxed text-ink-soft">
                <p className="font-semibold text-ink">{address.recipient_name ?? "—"}</p>
                <p>{address.phone ?? ""}</p>
                <p className="mt-1">{address.address_line ?? "Alamat tidak tersedia"}</p>
                <p>
                  {address.city ?? ""}{address.province ? `, ${address.province}` : ""} {address.postal_code ?? ""}
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-[1.75rem] border border-sand-dark/50 bg-cream-soft p-5">
            <h2 className="flex items-center gap-2 text-lg">
              <CreditCard className="h-4 w-4 text-moss" /> Pembayaran
            </h2>
            {order.payment ? (
              <div className="mt-3 grid gap-2 sm:grid-cols-2">
                <div className="rounded-xl bg-sand/30 px-3 py-2.5">
                  <p className="text-[0.6rem] uppercase tracking-wide text-ink-soft/50">Status</p>
                  <Badge tone={PAYMENT_STATUS_META[order.payment.status]?.tone ?? "neutral"} className="mt-1">
                    {PAYMENT_STATUS_META[order.payment.status]?.label ?? order.payment.status}
                  </Badge>
                </div>
                <div className="rounded-xl bg-sand/30 px-3 py-2.5">
                  <p className="text-[0.6rem] uppercase tracking-wide text-ink-soft/50">Metode</p>
                  <p className="mt-1 text-[0.75rem] font-semibold text-ink">{order.payment.method ?? "—"}</p>
                  <p className="text-[0.62rem] text-ink-soft/55">{order.payment.provider}</p>
                </div>
                <div className="rounded-xl bg-sand/30 px-3 py-2.5">
                  <p className="text-[0.6rem] uppercase tracking-wide text-ink-soft/50">Referensi</p>
                  <p className="mt-1 font-mono text-[0.68rem] text-ink">{order.payment.reference_number}</p>
                </div>
                <div className="rounded-xl bg-sand/30 px-3 py-2.5">
                  <p className="text-[0.6rem] uppercase tracking-wide text-ink-soft/50">Dibayar</p>
                  <p className="mt-1 text-[0.7rem] text-ink">{order.payment.paid_at ? formatDateTime(order.payment.paid_at) : "—"}</p>
                </div>
                {order.payment.status === "paid" ? (
                  <form action={refundOrderPaymentAction} className="sm:col-span-2">
                    <input type="hidden" name="id" value={order.id} />
                    <Button type="submit" size="sm" variant="secondary">Catat refund manual</Button>
                  </form>
                ) : null}
              </div>
            ) : (
              <p className="mt-3 rounded-xl bg-sand/30 px-3 py-4 text-center text-[0.72rem] text-ink-soft">
                Belum ada data pembayaran.
              </p>
            )}
          </div>
        </div>

        <aside className="h-fit space-y-4 xl:sticky xl:top-6">
          <form action={updateOrderAction} className="rounded-[1.75rem] border border-sand-dark/50 bg-cream-soft p-5">
            <h2 className="text-lg">Update pesanan</h2>
            <input type="hidden" name="id" value={order.id} />
            <div className="mt-3 space-y-3">
              <div>
                <label className="field-label">Status</label>
                <select name="status" defaultValue={order.status} className="field">
                  <option value="pending_payment">Menunggu pembayaran</option>
                  <option value="paid">Dibayar</option>
                  <option value="processing">Diproses</option>
                  <option value="shipped">Dikirim</option>
                  <option value="completed">Selesai</option>
                  <option value="cancelled">Dibatalkan</option>
                </select>
              </div>
              <div>
                <label className="field-label">Kurir</label>
                <select name="courier" defaultValue={order.courier ?? "jne-reg"} className="field">
                  {COURIERS.map((courier) => (
                    <option key={courier.code} value={courier.name}>{courier.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="field-label">Nomor resi</label>
                <input name="tracking_number" defaultValue={order.tracking_number ?? ""} className="field" placeholder="Input setelah paket dikirim" />
              </div>
              <Button type="submit" className="w-full">Simpan status</Button>
              <p className="text-[0.62rem] leading-relaxed text-ink-soft/55">
                Membatalkan pesanan akan mengembalikan stok secara otomatis.
              </p>
            </div>
          </form>

          <div className="rounded-[1.75rem] border border-sand-dark/50 bg-cream-soft p-5">
            <h2 className="flex items-center gap-2 text-sm font-semibold text-ink">
              <Truck className="h-4 w-4 text-moss" /> Pengiriman
            </h2>
            <p className="mt-2 text-[0.72rem] text-ink-soft">
              {order.tracking_number ? `Resi ${order.tracking_number}` : "Resi belum diinput."}
            </p>
            <p className="text-[0.65rem] text-ink-soft/55">{order.courier ?? "Kurir belum dipilih"}</p>
          </div>
        </aside>
      </div>
    </div>
  );
}
