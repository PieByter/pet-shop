"use client";

import { useActionState, useState, useTransition } from "react";
import Link from "next/link";
import {
  AlertCircle,
  Check,
  ChevronRight,
  CreditCard,
  Loader2,
  MapPin,
  ShieldCheck,
  Tag,
  Truck,
} from "lucide-react";

import {
  placeOrderAction,
  previewVoucherAction,
  type CheckoutState,
  type VoucherPreview,
} from "@/app/actions/checkout";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { COURIERS, PAYMENT_METHODS } from "@/lib/constants";
import type { Address } from "@/lib/types";
import { cn, formatIDR } from "@/lib/utils";

export function CheckoutForm({
  addresses,
  subtotal,
  shipping,
  itemCount,
  defaultName,
  defaultPhone,
  userEmail,
}: {
  addresses: Address[];
  subtotal: number;
  shipping: number;
  itemCount: number;
  defaultName: string;
  defaultPhone: string;
  userEmail: string;
}) {
  const defaultAddress = addresses.find((address) => address.is_default) ?? addresses[0];
  const [selectedAddress, setSelectedAddress] = useState<string>(
    defaultAddress?.id ?? "new",
  );
  const [voucherCode, setVoucherCode] = useState("");
  const [voucher, setVoucher] = useState<VoucherPreview | null>(null);
  const [voucherPending, startVoucher] = useTransition();
  const [state, formAction, pending] = useActionState<CheckoutState, FormData>(
    placeOrderAction,
    null,
  );

  const discount = voucher?.ok ? (voucher.discount ?? 0) : 0;
  const total = subtotal + shipping - discount;

  const applyVoucher = () => {
    if (!voucherCode.trim()) {
      setVoucher({ ok: false, message: "Masukkan kode voucher." });
      return;
    }
    startVoucher(async () => {
      const result = await previewVoucherAction(voucherCode, subtotal);
      setVoucher(result);
    });
  };

  return (
    <form action={formAction} className="grid gap-6 lg:grid-cols-[1fr_23rem]">
      <div className="space-y-5">
        {/* Address */}
        <section className="rounded-[1.75rem] border border-sand-dark/50 bg-cream-soft p-5 md:p-6">
          <div className="flex items-center gap-3">
            <span className="grid h-8 w-8 place-items-center rounded-full bg-moss text-[0.75rem] font-bold text-cream-soft">
              1
            </span>
            <div>
              <h2 className="text-xl">Alamat pengiriman</h2>
              <p className="text-[0.72rem] text-ink-soft/70">Ke mana pesanan ini kami antar?</p>
            </div>
          </div>

          {addresses.length > 0 ? (
            <div className="mt-4 grid gap-2.5">
              {addresses.map((address) => (
                <label key={address.id} className="cursor-pointer">
                  <input
                    type="radio"
                    name="address_pick"
                    value={address.id}
                    checked={selectedAddress === address.id}
                    onChange={() => setSelectedAddress(address.id)}
                    className="peer sr-only"
                  />
                  <span className="flex gap-3 rounded-2xl border border-sand-dark bg-white p-4 transition peer-checked:border-moss peer-checked:ring-2 peer-checked:ring-moss/15">
                    <span
                      className={cn(
                        "mt-0.5 grid h-4 w-4 shrink-0 place-items-center rounded-full border",
                        selectedAddress === address.id
                          ? "border-moss bg-moss text-cream-soft"
                          : "border-sand-dark",
                      )}
                    >
                      {selectedAddress === address.id ? <Check className="h-2.5 w-2.5" /> : null}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-semibold text-ink">{address.label}</span>
                        {address.is_default ? <Badge tone="sage">Utama</Badge> : null}
                      </span>
                      <span className="mt-1 block text-[0.78rem] text-ink-soft">
                        {address.recipient_name} · {address.phone}
                      </span>
                      <span className="mt-0.5 block text-[0.72rem] leading-relaxed text-ink-soft/70">
                        {address.address_line}, {address.city}, {address.province} {address.postal_code}
                      </span>
                    </span>
                  </span>
                </label>
              ))}

              <label className="cursor-pointer">
                <input
                  type="radio"
                  name="address_pick"
                  value="new"
                  checked={selectedAddress === "new"}
                  onChange={() => setSelectedAddress("new")}
                  className="peer sr-only"
                />
                <span className="flex items-center gap-3 rounded-2xl border border-dashed border-sand-dark bg-white/50 px-4 py-3 text-[0.8rem] font-semibold text-ink-soft transition peer-checked:border-moss peer-checked:text-moss">
                  <MapPin className="h-4 w-4" />
                  Kirim ke alamat lain
                </span>
              </label>
            </div>
          ) : null}

          {selectedAddress === "new" ? (
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label htmlFor="recipient_name" className="field-label">
                  Nama penerima
                </label>
                <input
                  id="recipient_name"
                  name="recipient_name"
                  defaultValue={defaultName}
                  className="field"
                  required
                  autoComplete="name"
                />
              </div>
              <div>
                <label htmlFor="phone" className="field-label">
                  Nomor HP
                </label>
                <input
                  id="phone"
                  name="phone"
                  type="tel"
                  defaultValue={defaultPhone}
                  className="field"
                  required
                  autoComplete="tel"
                />
              </div>
              <div>
                <label htmlFor="postal_code" className="field-label">
                  Kode pos
                </label>
                <input
                  id="postal_code"
                  name="postal_code"
                  className="field"
                  required
                  inputMode="numeric"
                  autoComplete="postal-code"
                />
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="address_line" className="field-label">
                  Alamat lengkap
                </label>
                <textarea
                  id="address_line"
                  name="address_line"
                  className="field min-h-20 resize-y"
                  placeholder="Nama jalan, nomor rumah, RT/RW, kelurahan, kecamatan"
                  required
                  autoComplete="street-address"
                />
              </div>
              <div>
                <label htmlFor="city" className="field-label">
                  Kota/kabupaten
                </label>
                <input id="city" name="city" className="field" required autoComplete="address-level2" />
              </div>
              <div>
                <label htmlFor="province" className="field-label">
                  Provinsi
                </label>
                <input id="province" name="province" className="field" required autoComplete="address-level1" />
              </div>
              <label className="flex items-center gap-2 text-[0.75rem] text-ink-soft sm:col-span-2">
                <input type="checkbox" name="save_address" className="h-4 w-4 accent-[#255c43]" />
                Simpan alamat ini untuk pesanan berikutnya
              </label>
            </div>
          ) : (
            <input type="hidden" name="address_id" value={selectedAddress} />
          )}
        </section>

        {/* Courier */}
        <section className="rounded-[1.75rem] border border-sand-dark/50 bg-cream-soft p-5 md:p-6">
          <div className="flex items-center gap-3">
            <span className="grid h-8 w-8 place-items-center rounded-full bg-moss text-[0.75rem] font-bold text-cream-soft">
              2
            </span>
            <div>
              <h2 className="text-xl">Kurir pengiriman</h2>
              <p className="text-[0.72rem] text-ink-soft/70">Ongkir dihitung dari berat & alamat.</p>
            </div>
          </div>
          <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
            {COURIERS.map((courier, index) => (
              <label key={courier.code} className="cursor-pointer">
                <input
                  type="radio"
                  name="courier"
                  value={courier.code}
                  defaultChecked={index === 0}
                  className="peer sr-only"
                />
                <span className="flex h-full flex-col rounded-2xl border border-sand-dark bg-white p-4 transition peer-checked:border-moss peer-checked:ring-2 peer-checked:ring-moss/15">
                  <span className="flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-ink">{courier.name}</span>
                    <Truck className="h-4 w-4 text-moss/60" />
                  </span>
                  <span className="mt-1 text-[0.7rem] text-ink-soft/70">Estimasi {courier.eta}</span>
                  <span className="mt-2 text-[0.72rem] font-semibold text-moss">
                    {shipping === 0 ? "Gratis" : formatIDR(shipping)}
                  </span>
                </span>
              </label>
            ))}
          </div>
        </section>

        {/* Payment */}
        <section className="rounded-[1.75rem] border border-sand-dark/50 bg-cream-soft p-5 md:p-6">
          <div className="flex items-center gap-3">
            <span className="grid h-8 w-8 place-items-center rounded-full bg-moss text-[0.75rem] font-bold text-cream-soft">
              3
            </span>
            <div>
              <h2 className="text-xl">Pembayaran</h2>
              <p className="text-[0.72rem] text-ink-soft/70">
                Diproses aman lewat Midtrans. Kami tidak menyimpan data kartu.
              </p>
            </div>
          </div>
          <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
            {PAYMENT_METHODS.filter((method) => method.id !== "cod").map((method, index) => (
              <label key={method.id} className="cursor-pointer">
                <input
                  type="radio"
                  name="payment_method"
                  value={method.id}
                  defaultChecked={index === 0}
                  className="peer sr-only"
                />
                <span className="flex h-full items-center gap-3 rounded-2xl border border-sand-dark bg-white p-4 transition peer-checked:border-moss peer-checked:ring-2 peer-checked:ring-moss/15">
                  <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-sand/60">
                    <CreditCard className="h-4 w-4 text-moss" />
                  </span>
                  <span>
                    <span className="block text-sm font-semibold text-ink">{method.name}</span>
                    <span className="mt-0.5 block text-[0.68rem] text-ink-soft/65">{method.note}</span>
                  </span>
                </span>
              </label>
            ))}
          </div>
        </section>

        {/* Voucher & notes */}
        <section className="rounded-[1.75rem] border border-sand-dark/50 bg-cream-soft p-5 md:p-6">
          <div className="flex items-center gap-3">
            <span className="grid h-8 w-8 place-items-center rounded-full bg-moss text-[0.75rem] font-bold text-cream-soft">
              4
            </span>
            <div>
              <h2 className="text-xl">Voucher & catatan</h2>
              <p className="text-[0.72rem] text-ink-soft/70">Ada kode promo? Pakai di sini.</p>
            </div>
          </div>

          <div className="mt-4">
            <label htmlFor="voucher_input" className="field-label">
              Kode voucher
            </label>
            <div className="flex gap-2">
              <input
                id="voucher_input"
                value={voucherCode}
                onChange={(event) => {
                  setVoucherCode(event.target.value.toUpperCase());
                  if (voucher) setVoucher(null);
                }}
                placeholder="Contoh: HEMAT10"
                className="field uppercase"
              />
              <Button type="button" variant="secondary" onClick={applyVoucher} disabled={voucherPending}>
                {voucherPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Tag className="h-4 w-4" />}
                Terapkan
              </Button>
            </div>
            <input type="hidden" name="voucher_code" value={voucher?.ok ? voucherCode : ""} />
            {voucher ? (
              <p
                className={cn(
                  "mt-2 flex items-start gap-1.5 text-[0.72rem]",
                  voucher.ok ? "text-moss" : "text-coral-dark",
                )}
              >
                {voucher.ok ? <Check className="mt-0.5 h-3.5 w-3.5" /> : <AlertCircle className="mt-0.5 h-3.5 w-3.5" />}
                {voucher.message}
              </p>
            ) : (
              <p className="mt-2 text-[0.68rem] text-ink-soft/60">
                Voucher akan divalidasi ulang saat pesanan dibuat.
              </p>
            )}
          </div>

          <div className="mt-4">
            <label htmlFor="notes" className="field-label">
              Catatan untuk pesanan <span className="font-normal text-ink-soft/50">(opsional)</span>
            </label>
            <textarea
              id="notes"
              name="notes"
              className="field min-h-20 resize-y"
              placeholder="Contoh: bungkus kado, titip di resepsionis, atau instruksi khusus"
            />
          </div>
        </section>

        {state?.error ? (
          <p className="flex items-start gap-2 rounded-2xl bg-coral-light px-4 py-3 text-sm font-medium text-coral-dark">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            {state.error}
          </p>
        ) : null}
      </div>

      <aside className="h-fit lg:sticky lg:top-36">
        <div className="rounded-[1.75rem] border border-sand-dark/50 bg-cream-soft p-5 shadow-card">
          <h2 className="text-xl">Ringkasan pesanan</h2>
          <p className="mt-1 text-[0.7rem] text-ink-soft/60">{itemCount} item · {userEmail}</p>

          <dl className="mt-4 space-y-3 text-sm">
            <div className="flex justify-between gap-3">
              <dt className="text-ink-soft">Subtotal</dt>
              <dd className="font-semibold text-ink">{formatIDR(subtotal)}</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-ink-soft">Ongkir</dt>
              <dd className="font-semibold text-ink">
                {shipping === 0 ? <span className="text-moss">Gratis</span> : formatIDR(shipping)}
              </dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-ink-soft">Diskon voucher</dt>
              <dd className={discount > 0 ? "font-semibold text-moss" : "text-ink-soft/50"}>
                {discount > 0 ? `− ${formatIDR(discount)}` : "—"}
              </dd>
            </div>
            <div className="border-t border-sand-dark/45 pt-3">
              <div className="flex items-end justify-between gap-3">
                <dt className="font-semibold text-ink">Total bayar</dt>
                <dd className="text-2xl font-bold tracking-tight text-ink">{formatIDR(total)}</dd>
              </div>
            </div>
          </dl>

          <Button type="submit" size="lg" className="mt-5 w-full" disabled={pending}>
            {pending ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" /> Memproses pesanan…
              </>
            ) : (
              <>
                Buat pesanan <ChevronRight className="h-4 w-4" />
              </>
            )}
          </Button>

          <div className="mt-3 flex items-center justify-center gap-1.5 text-center text-[0.65rem] text-ink-soft/60">
            <ShieldCheck className="h-3.5 w-3.5" />
            Transaksi terenkripsi & dilindungi
          </div>

          <p className="mt-4 border-t border-sand-dark/40 pt-3 text-[0.66rem] leading-relaxed text-ink-soft/60">
            Dengan membuat pesanan, kamu menyetujui syarat & ketentuan serta kebijakan privasi
            Pawnesia. Harga sudah termasuk pajak.
          </p>
        </div>

        <Link
          href="/keranjang"
          className="mt-3 flex items-center justify-center gap-1 text-center text-[0.72rem] font-semibold text-ink-soft/60 hover:text-moss"
        >
          Kembali ke keranjang
        </Link>
      </aside>
    </form>
  );
}
