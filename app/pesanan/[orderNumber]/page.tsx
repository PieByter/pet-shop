import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import {
  ArrowLeft,
  Check,
  ChevronRight,
  CircleDollarSign,
  CreditCard,
  MapPin,
  Package,
  Truck,
} from "lucide-react";

import { cancelOrderAction, submitProductReviewAction } from "@/app/actions/account";
import { ConfirmSubmit } from "@/components/ui/confirm-submit";
import { Badge } from "@/components/ui/badge";
import { Button, ButtonLink } from "@/components/ui/button";
import { PetVisual } from "@/components/ui/pet-visual";
import { getAuthContext } from "@/lib/auth";
import { ORDER_STATUS_META, PAYMENT_STATUS_META, getProductEmoji } from "@/lib/constants";
import { getOrderForUser } from "@/lib/data/account";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { cn, formatDate, formatDateTime, formatIDR } from "@/lib/utils";

export const metadata: Metadata = { title: "Detail pesanan" };
export const dynamic = "force-dynamic";

type Props = {
  params: Promise<{ orderNumber: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

const steps = [
  { key: "pending_payment", label: "Menunggu bayar" },
  { key: "paid", label: "Dibayar" },
  { key: "processing", label: "Diproses" },
  { key: "shipped", label: "Dikirim" },
  { key: "completed", label: "Selesai" },
];

export default async function OrderDetailPage({ params, searchParams }: Props) {
  const { orderNumber } = await params;
  const query = await searchParams;
  const auth = await getAuthContext();
  if (!auth.user) redirect(`/masuk?next=${encodeURIComponent(`/pesanan/${orderNumber}`)}`);

  const bundle = await getOrderForUser(auth.user.id, orderNumber);
  if (!bundle) notFound();

  const { order, items, payment } = bundle;
  const statusMeta = ORDER_STATUS_META[order.status] ?? ORDER_STATUS_META.pending_payment;
  const currentStep = steps.findIndex((step) => step.key === order.status);
  const cancelled = order.status === "cancelled";
  const newOrder = query.baru === "1";
  const address = (order.address_snapshot ?? {}) as Record<string, string>;
  const subtotal = Number(order.subtotal);
  const shipping = Number(order.shipping_cost);
  const discount = Number(order.discount);
  const total = Number(order.total);

  const productItems = items.filter((item) => item.product_id);
  const uniqueProducts = productItems.filter(
    (item, index, array) => array.findIndex((candidate) => candidate.product_id === item.product_id) === index,
  );
  const supabase = createSupabaseAdminClient();
  const reviewedIds = new Set<string>();
  if (supabase && uniqueProducts.length > 0 && auth.user) {
    const { data: existingReviews } = await supabase
      .from("reviews")
      .select("product_id")
      .eq("user_id", auth.user.id)
      .in(
        "product_id",
        uniqueProducts.map((item) => item.product_id as string),
      );
    for (const review of existingReviews ?? []) {
      if (review.product_id) reviewedIds.add(review.product_id as string);
    }
  }
  const reviewSent = query.ulasan === "terkirim";

  return (
    <section className="container-page py-8 md:py-12">
      <div className="mx-auto max-w-4xl">
        <Link href="/akun/pesanan" className="inline-flex items-center gap-2 text-sm font-semibold text-ink-soft hover:text-moss">
          <ArrowLeft className="h-4 w-4" /> Semua pesanan
        </Link>

        {newOrder && order.status !== "cancelled" ? (
          <div className="mt-5 flex items-start gap-3 rounded-2xl border border-moss/20 bg-sage/50 px-5 py-4">
            <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-moss text-cream-soft">
              <Check className="h-4 w-4" />
            </span>
            <div>
              <p className="text-sm font-semibold text-moss-dark">Pesanan berhasil dibuat!</p>
              <p className="mt-0.5 text-[0.76rem] leading-relaxed text-ink-soft">
                {order.status === "processing"
                  ? "Pembayaran COD dicatat. Kami akan segera menyiapkan pesananmu."
                  : "Kami sudah menyimpan pesananmu. Selesaikan pembayaran agar bisa segera diproses."}
              </p>
            </div>
          </div>
        ) : null}

        {query.batal === "1" ? (
          <div className="mt-5 flex items-start gap-3 rounded-2xl border border-coral/20 bg-coral-light/60 px-5 py-4">
            <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-coral text-white">
              <Check className="h-4 w-4" />
            </span>
            <div>
              <p className="text-sm font-semibold text-coral-dark">Pesanan dibatalkan</p>
              <p className="mt-0.5 text-[0.76rem] text-ink-soft">
                Stok sudah dikembalikan. Kamu bisa membuat pesanan baru kapan saja.
              </p>
            </div>
          </div>
        ) : null}

        {reviewSent ? (
          <div className="mt-5 flex items-start gap-3 rounded-2xl border border-moss/20 bg-sage/50 px-5 py-4">
            <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-moss text-cream-soft">
              <Check className="h-4 w-4" />
            </span>
            <div>
              <p className="text-sm font-semibold text-moss-dark">Ulasan terkirim</p>
              <p className="mt-0.5 text-[0.76rem] text-ink-soft">
                Terima kasih! Ulasanmu membantu pawrents lain memilih.
              </p>
            </div>
          </div>
        ) : null}

        <div className="mt-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="eyebrow mb-2">Pesanan</p>
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="text-3xl md:text-4xl">{order.order_number}</h1>
              <Badge tone={statusMeta.tone}>{statusMeta.label}</Badge>
            </div>
            <p className="mt-2 text-sm text-ink-soft">
              Dibuat {formatDateTime(order.created_at)} · {items.reduce((sum, item) => sum + item.quantity, 0)} item
            </p>
          </div>
          {order.status === "pending_payment" && payment ? (
            <ButtonLink href={`/pembayaran/${order.order_number}`} size="lg">
              <CreditCard className="h-4 w-4" /> Bayar sekarang
            </ButtonLink>
          ) : null}
        </div>

        <div className="mt-7 rounded-[1.75rem] border border-sand-dark/50 bg-cream-soft p-5 md:p-6">
          {cancelled ? (
            <div className="flex items-center gap-3 rounded-xl bg-coral-light px-4 py-3 text-sm text-coral-dark">
              <CircleDollarSign className="h-5 w-5" />
              Pesanan ini dibatalkan. Stok sudah dikembalikan dan tidak ada tagihan aktif.
            </div>
          ) : (
            <div className="flex items-start">
              {steps.map((step, index) => {
                const done = currentStep >= index;
                const active = currentStep === index;
                return (
                  <div key={step.key} className="flex flex-1 flex-col items-center text-center last:flex-none">
                    <div className="flex w-full items-center">
                      <span
                        className={cn(
                          "grid h-8 w-8 shrink-0 place-items-center rounded-full border-2 text-[0.7rem] font-bold",
                          done
                            ? "border-moss bg-moss text-cream-soft"
                            : "border-sand-dark bg-cream-soft text-ink-soft/50",
                        )}
                      >
                        {done ? <Check className="h-4 w-4" /> : index + 1}
                      </span>
                      {index < steps.length - 1 ? (
                        <span className={cn("mx-1 h-0.5 flex-1", currentStep > index ? "bg-moss" : "bg-sand-dark/50")} />
                      ) : null}
                    </div>
                    <p
                      className={cn(
                        "mt-2 text-[0.65rem] font-medium leading-tight sm:text-[0.7rem]",
                        active ? "text-moss" : done ? "text-ink-soft" : "text-ink-soft/45",
                      )}
                    >
                      {step.label}
                    </p>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="mt-5 grid gap-5 lg:grid-cols-[1fr_20rem]">
          <div className="space-y-5">
            <div className="rounded-[1.75rem] border border-sand-dark/50 bg-cream-soft p-5 md:p-6">
              <div className="flex items-center justify-between">
                <h2 className="text-xl">Produk</h2>
                <span className="text-[0.7rem] text-ink-soft/60">{items.length} produk</span>
              </div>
              <div className="mt-4 divide-y divide-sand-dark/35">
                {items.map((item) => (
                  <div key={item.id} className="flex gap-3 py-3 first:pt-0 last:pb-0">
                    <PetVisual
                      name={item.product_name}
                      emoji={getProductEmoji(item.product_slug)}
                      imageUrl={item.image_url}
                      className="h-16 w-16 shrink-0 rounded-xl"
                      sizes="64px"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="text-[0.85rem] font-semibold leading-snug text-ink">{item.product_name}</p>
                      <p className="mt-0.5 text-[0.7rem] text-ink-soft/65">
                        {item.variant_name} · {item.quantity}× {formatIDR(item.unit_price)}
                      </p>
                    </div>
                    <p className="text-[0.82rem] font-bold text-ink">{formatIDR(item.line_total)}</p>
                  </div>
                ))}
              </div>
            </div>

            {order.status === "completed" && uniqueProducts.length > 0 ? (
              <div id="ulasan" className="rounded-[1.75rem] border border-sand-dark/50 bg-cream-soft p-5 md:p-6">
                <h2 className="text-xl">Beri ulasan</h2>
                <p className="mt-1 text-[0.72rem] text-ink-soft/65">
                  Ceritakan pengalamanmu — ulasan asli membantu pawrents lain.
                </p>
                <div className="mt-4 space-y-3">
                  {uniqueProducts.map((item) => {
                    const reviewed = reviewedIds.has(item.product_id as string);
                    return (
                      <div key={item.product_id} className="rounded-2xl border border-sand-dark/40 bg-white/50 p-4">
                        <div className="flex items-center gap-3">
                          <PetVisual
                            name={item.product_name}
                            emoji="🐾"
                            imageUrl={item.image_url}
                            className="h-10 w-10 shrink-0 rounded-lg"
                            sizes="40px"
                          />
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-[0.8rem] font-semibold text-ink">{item.product_name}</p>
                            <p className="text-[0.62rem] text-ink-soft/55">Varian {item.variant_name}</p>
                          </div>
                          {reviewed ? <Badge tone="sage">Sudah diulas</Badge> : null}
                        </div>
                        {!reviewed ? (
                          <form action={submitProductReviewAction} className="mt-3 grid gap-2 sm:grid-cols-[auto_1fr_auto] sm:items-end">
                            <input type="hidden" name="order_number" value={order.order_number} />
                            <input type="hidden" name="product_id" value={item.product_id as string} />
                            <div>
                              <label className="field-label">Rating</label>
                              <select name="rating" required className="field h-10">
                                <option value="5">5 · Sangat puas</option>
                                <option value="4">4 · Puas</option>
                                <option value="3">3 · Cukup</option>
                                <option value="2">2 · Kurang</option>
                                <option value="1">1 · Kecewa</option>
                              </select>
                            </div>
                            <div>
                              <label className="field-label">Ulasan</label>
                              <input name="comment" className="field h-10" placeholder="Makanan disukai, pengiriman cepat…" />
                            </div>
                            <Button type="submit" size="sm" className="h-10">Kirim</Button>
                          </form>
                        ) : null}
                      </div>
                    );
                  })}
                </div>
              </div>
            ) : null}

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-[1.75rem] border border-sand-dark/50 bg-cream-soft p-5">
                <p className="flex items-center gap-2 text-sm font-semibold text-ink">
                  <MapPin className="h-4 w-4 text-moss" /> Alamat pengiriman
                </p>
                <div className="mt-3 text-[0.76rem] leading-relaxed text-ink-soft">
                  <p className="font-semibold text-ink">{address.recipient_name}</p>
                  <p>{address.phone}</p>
                  <p className="mt-1">{address.address_line}</p>
                  <p>
                    {address.city}, {address.province} {address.postal_code}
                  </p>
                </div>
              </div>

              <div className="rounded-[1.75rem] border border-sand-dark/50 bg-cream-soft p-5">
                <p className="flex items-center gap-2 text-sm font-semibold text-ink">
                  <Truck className="h-4 w-4 text-moss" /> Pengiriman
                </p>
                <div className="mt-3 space-y-1.5 text-[0.76rem] text-ink-soft">
                  <p className="font-semibold text-ink">{order.courier ?? "Kurir belum dipilih"}</p>
                  <p>{order.tracking_number ? `Resi: ${order.tracking_number}` : "Resi akan muncul setelah paket dikirim."}</p>
                  {order.notes ? <p className="mt-2 rounded-lg bg-sand/40 px-3 py-2">Catatan: {order.notes}</p> : null}
                </div>
              </div>
            </div>
          </div>

          <aside className="space-y-4">
            <div className="rounded-[1.75rem] border border-sand-dark/50 bg-cream-soft p-5">
              <h2 className="text-xl">Ringkasan</h2>
              <dl className="mt-4 space-y-2.5 text-[0.8rem]">
                <div className="flex justify-between">
                  <dt className="text-ink-soft">Subtotal</dt>
                  <dd className="font-semibold text-ink">{formatIDR(subtotal)}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-ink-soft">Ongkir</dt>
                  <dd className="font-semibold text-ink">{shipping === 0 ? "Gratis" : formatIDR(shipping)}</dd>
                </div>
                {discount > 0 ? (
                  <div className="flex justify-between">
                    <dt className="text-ink-soft">Diskon</dt>
                    <dd className="font-semibold text-moss">− {formatIDR(discount)}</dd>
                  </div>
                ) : null}
                <div className="flex items-end justify-between border-t border-sand-dark/45 pt-3">
                  <dt className="font-semibold text-ink">Total</dt>
                  <dd className="text-xl font-bold text-ink">{formatIDR(total)}</dd>
                </div>
              </dl>

              {payment ? (
                <div className="mt-4 rounded-xl bg-sand/30 px-3 py-2.5 text-[0.7rem]">
                  <div className="flex justify-between">
                    <span className="text-ink-soft">Pembayaran</span>
                    <Badge tone={PAYMENT_STATUS_META[payment.status]?.tone ?? "neutral"}>
                      {PAYMENT_STATUS_META[payment.status]?.label ?? payment.status}
                    </Badge>
                  </div>
                  <p className="mt-1.5 text-ink-soft/70">{payment.method ?? "Midtrans"}</p>
                  {payment.paid_at ? <p className="text-ink-soft/60">{formatDate(payment.paid_at)}</p> : null}
                </div>
              ) : null}

              {order.status === "pending_payment" && payment ? (
                <ButtonLink href={`/pembayaran/${order.order_number}`} size="sm" className="mt-4 w-full">
                  <CreditCard className="h-3.5 w-3.5" /> Selesaikan pembayaran
                </ButtonLink>
              ) : null}
              {order.status === "pending_payment" ? (
                <form action={cancelOrderAction} className="mt-2">
                  <input type="hidden" name="order_number" value={order.order_number} />
                  <ConfirmSubmit
                    message="Batalkan pesanan ini? Stok akan dikembalikan."
                    className="w-full rounded-full px-4 py-2 text-[0.7rem] font-semibold text-ink-soft/55 transition hover:bg-coral-light hover:text-coral-dark"
                  >
                    Batalkan pesanan
                  </ConfirmSubmit>
                </form>
              ) : null}
              <Link
                href="/bantuan"
                className="mt-3 flex items-center justify-center gap-1 text-[0.7rem] font-semibold text-ink-soft/60 hover:text-moss"
              >
                Butuh bantuan? <ChevronRight className="h-3 w-3" />
              </Link>
            </div>

            <div className="rounded-[1.5rem] border border-sand-dark/40 bg-sand/25 px-4 py-3 text-[0.68rem] leading-relaxed text-ink-soft/70">
              <p className="flex items-center gap-1.5 font-semibold text-ink">
                <Package className="h-3.5 w-3.5 text-moss" /> Belanja lagi yuk
              </p>
              <p className="mt-1">Stok produk favoritmu sudah diperbarui hari ini.</p>
              <Link href="/produk" className="mt-2 inline-flex font-semibold text-moss">
                Ke katalog →
              </Link>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}
