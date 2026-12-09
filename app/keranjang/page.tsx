import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, LockKeyhole, ShoppingBag, Sparkles, Truck } from "lucide-react";

import { CartQuantity } from "@/components/cart/cart-quantity";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { PetVisual } from "@/components/ui/pet-visual";
import { getAuthContext } from "@/lib/auth";
import { FREE_SHIPPING_MIN, getProductEmoji, getShippingCost } from "@/lib/constants";
import { getCartSummary } from "@/lib/data/cart";
import { formatIDR } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Keranjang belanja",
};

export const dynamic = "force-dynamic";

export default async function CartPage() {
  const [cart, auth] = await Promise.all([getCartSummary(), getAuthContext()]);
  const shipping = getShippingCost(cart.subtotal, cart.weightGrams);
  const remainingForFree = Math.max(0, FREE_SHIPPING_MIN - cart.subtotal);
  const progress = Math.min(100, Math.round((cart.subtotal / FREE_SHIPPING_MIN) * 100));

  if (cart.lines.length === 0) {
    return (
      <section className="container-page py-16 md:py-24">
        <div className="mx-auto max-w-lg text-center">
          <span className="mx-auto grid h-24 w-24 place-items-center rounded-full bg-sand/60 text-5xl">🐾</span>
          <h1 className="mt-6 text-3xl md:text-4xl">Keranjangmu masih kosong</h1>
          <p className="mt-3 text-sm leading-relaxed text-ink-soft">
            Belum ada yang mengikuti pulang. Yuk cari makanan, mainan, atau perlengkapan yang
            cocok untuk sahabat berbulu.
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <ButtonLink href="/produk" size="lg">
              Mulai belanja <ArrowRight className="h-4 w-4" />
            </ButtonLink>
            <ButtonLink href="/adopsi" variant="secondary" size="lg">
              Lihat adopsi
            </ButtonLink>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="container-page py-8 md:py-12">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="eyebrow mb-2">Keranjang</p>
          <h1 className="text-3xl md:text-4xl">Siap dibawa pulang</h1>
          <p className="mt-1 text-sm text-ink-soft">
            {cart.count} item · {cart.lines.length} produk
          </p>
        </div>
        <Link href="/produk" className="text-sm font-semibold text-moss">
          Lanjut belanja →
        </Link>
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_22rem]">
        <div className="space-y-3">
          <div className="rounded-[1.5rem] border border-sand-dark/50 bg-cream-soft px-5 py-4">
            <div className="flex items-center gap-2 text-[0.8rem] font-semibold text-ink">
              <Truck className="h-4 w-4 text-moss" />
              {remainingForFree > 0 ? (
                <span>
                  Tambah <strong>{formatIDR(remainingForFree)}</strong> lagi untuk gratis ongkir
                </span>
              ) : (
                <span className="text-moss">Selamat! Pesanan ini gratis ongkir 🎉</span>
              )}
            </div>
            <div className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-sand">
              <div
                className="h-full rounded-full bg-moss transition-all duration-500"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>

          {cart.lines.map((line) => (
            <div
              key={line.variantId}
              className="flex gap-4 rounded-[1.5rem] border border-sand-dark/50 bg-cream-soft p-3.5 sm:p-4"
            >
              <Link href={`/produk/${line.productSlug}`} className="shrink-0">
                <PetVisual
                  name={line.productName}
                  emoji={getProductEmoji(line.productSlug, line.categoryEmoji ?? "🐾")}                  imageUrl={line.imageUrl}
                  className="h-24 w-24 rounded-2xl sm:h-28 sm:w-28"
                  sizes="112px"
                />
              </Link>
              <div className="flex min-w-0 flex-1 flex-col">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <p className="text-[0.63rem] font-bold uppercase tracking-[0.14em] text-moss/70">
                      {line.categoryName}
                    </p>
                    <Link
                      href={`/produk/${line.productSlug}`}
                      className="mt-1 block text-[0.95rem] font-semibold text-ink hover:text-moss"
                    >
                      {line.productName}
                    </Link>
                    <p className="mt-0.5 text-[0.72rem] text-ink-soft/70">Varian {line.variantName}</p>
                  </div>
                  <p className="text-[0.92rem] font-bold text-ink">{formatIDR(line.lineTotal)}</p>
                </div>
                <div className="mt-auto flex flex-wrap items-center justify-between gap-2 pt-3">
                  <CartQuantity variantId={line.variantId} quantity={line.quantity} stock={line.stock} />
                  <p className="text-[0.7rem] text-ink-soft/70">
                    {formatIDR(line.unitPrice)} / item
                    {line.quantity >= line.stock ? (
                      <span className="ml-2 text-coral">stok maks.</span>
                    ) : null}
                  </p>
                </div>
              </div>
            </div>
          ))}

          <div className="rounded-[1.5rem] border border-dashed border-sand-dark bg-sand/20 px-4 py-3 text-[0.72rem] leading-relaxed text-ink-soft">
            <Badge tone="sage" className="mr-2">
              <Sparkles className="h-3 w-3" /> Tips
            </Badge>
            Gunakan kode <strong>HEMAT10</strong> saat checkout untuk diskon 10% (min. belanja
            Rp100.000). Voucher lain bisa dilihat di halaman promo.
          </div>
        </div>

        <aside className="h-fit lg:sticky lg:top-36">
          <div className="rounded-[1.75rem] border border-sand-dark/50 bg-cream-soft p-5 shadow-card">
            <h2 className="text-xl">Ringkasan pesanan</h2>
            <dl className="mt-4 space-y-3 text-sm">
              <div className="flex justify-between gap-3">
                <dt className="text-ink-soft">Subtotal</dt>
                <dd className="font-semibold text-ink">{formatIDR(cart.subtotal)}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-ink-soft">Estimasi ongkir</dt>
                <dd className="font-semibold text-ink">
                  {shipping === 0 ? <span className="text-moss">Gratis</span> : formatIDR(shipping)}
                </dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-ink-soft">Berat</dt>
                <dd className="text-ink-soft">{(cart.weightGrams / 1000).toFixed(1).replace(".", ",")} kg</dd>
              </div>
              <div className="border-t border-sand-dark/45 pt-3">
                <div className="flex items-end justify-between gap-3">
                  <dt className="font-semibold text-ink">Total sementara</dt>
                  <dd className="text-xl font-bold text-ink">{formatIDR(cart.subtotal + shipping)}</dd>
                </div>
                <p className="mt-1 text-right text-[0.63rem] text-ink-soft/60">
                  Diskon voucher dihitung saat checkout
                </p>
              </div>
            </dl>

            <ButtonLink href="/checkout" size="lg" className="mt-5 w-full">
              <LockKeyhole className="h-4 w-4" />
              {auth.user ? "Lanjut ke checkout" : "Masuk & checkout"}
            </ButtonLink>
            <p className="mt-3 flex items-center justify-center gap-1.5 text-center text-[0.65rem] text-ink-soft/60">
              <LockKeyhole className="h-3 w-3" /> Pembayaran aman · data tidak disimpan di kartu
            </p>
          </div>

          <div className="mt-3 grid grid-cols-2 gap-2">
            <div className="rounded-2xl border border-sand-dark/40 bg-cream-soft px-3 py-3 text-center">
              <ShoppingBag className="mx-auto h-4 w-4 text-moss" />
              <p className="mt-1 text-[0.63rem] font-medium text-ink-soft">Dikemas hari ini</p>
            </div>
            <div className="rounded-2xl border border-sand-dark/40 bg-cream-soft px-3 py-3 text-center">
              <Truck className="mx-auto h-4 w-4 text-moss" />
              <p className="mt-1 text-[0.63rem] font-medium text-ink-soft">1–3 hari kerja</p>
            </div>
          </div>
        </aside>
      </div>
    </section>
  );
}
