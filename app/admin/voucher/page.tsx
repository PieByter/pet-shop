import type { Metadata } from "next";
import { BadgePercent, Plus, Ticket } from "lucide-react";

import { saveVoucherAction, toggleVoucherAction } from "@/app/actions/admin-vouchers";
import { AdminFlash, readAdminQuery } from "@/components/admin/flash";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { requireAdminAccess } from "@/lib/auth";
import { getAdminVouchers } from "@/lib/data/admin";
import { formatDate, formatIDR, formatNumber } from "@/lib/utils";

export const metadata: Metadata = { title: "Voucher & promo" };
export const dynamic = "force-dynamic";

export default async function AdminVouchersPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requireAdminAccess("vouchers");
  const query = await searchParams;
  const flash = readAdminQuery(query);
  const { vouchers } = await getAdminVouchers();

  return (
    <div className="space-y-5">
      <div>
        <p className="eyebrow mb-2">Promo</p>
        <h1 className="text-3xl">Voucher & promo</h1>
        <p className="mt-1 text-sm text-ink-soft">
          Buat kode diskon, atur minimum belanja, batas pemakaian, dan masa berlaku.
        </p>
      </div>

      <AdminFlash status={flash.status} error={flash.error} labels={{
        "voucher-ditambahkan": "Voucher ditambahkan.",
        "voucher-diperbarui": "Voucher diperbarui.",
        "voucher-diaktifkan": "Voucher diaktifkan.",
        "voucher-disembunyikan": "Voucher dinonaktifkan.",
      }} />

      <details className="rounded-[1.75rem] border border-sand-dark/50 bg-cream-soft p-4">
        <summary className="flex cursor-pointer list-none items-center gap-2 text-[0.8rem] font-semibold text-ink [&::-webkit-details-marker]:hidden">
          <Plus className="h-4 w-4 text-moss" /> Buat voucher baru
        </summary>
        <form action={saveVoucherAction} className="mt-4 grid gap-2.5 border-t border-sand-dark/40 pt-4 sm:grid-cols-2">
          <div>
            <label className="field-label">Kode voucher</label>
            <input name="code" required className="field uppercase" placeholder="HEMAT10" />
          </div>
          <div>
            <label className="field-label">Tipe diskon</label>
            <select name="discount_type" className="field">
              <option value="percent">Persen (%)</option>
              <option value="fixed">Nominal (Rp)</option>
            </select>
          </div>
          <div>
            <label className="field-label">Nilai diskon</label>
            <input name="discount_value" type="number" min={1} required className="field" placeholder="10" />
          </div>
          <div>
            <label className="field-label">Minimum belanja</label>
            <input name="min_spend" type="number" min={0} defaultValue={100000} className="field" />
          </div>
          <div>
            <label className="field-label">Maksimal diskon (opsional)</label>
            <input name="max_discount" type="number" min={0} className="field" placeholder="50000" />
          </div>
          <div>
            <label className="field-label">Batas pemakaian (opsional)</label>
            <input name="usage_limit" type="number" min={0} className="field" placeholder="100" />
          </div>
          <div>
            <label className="field-label">Mulai berlaku</label>
            <input name="starts_at" type="date" className="field" />
          </div>
          <div>
            <label className="field-label">Berakhir</label>
            <input name="ends_at" type="date" className="field" />
          </div>
          <div className="sm:col-span-2">
            <label className="field-label">Deskripsi</label>
            <input name="description" className="field" placeholder="Diskon 10% untuk belanja min. Rp100.000" />
          </div>
          <Button type="submit" className="sm:col-span-2">Simpan voucher</Button>
        </form>
      </details>

      <div className="grid gap-3 md:grid-cols-2">
        {vouchers.map((voucher) => (
          <article key={voucher.id} className="rounded-[1.75rem] border border-sand-dark/50 bg-cream-soft p-5">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="grid h-10 w-10 place-items-center rounded-full bg-gold-light text-gold">
                  <Ticket className="h-4 w-4" />
                </span>
                <div>
                  <p className="font-mono text-[0.9rem] font-bold text-ink">{voucher.code}</p>
                  <p className="text-[0.62rem] text-ink-soft/55">{voucher.description ?? "—"}</p>
                </div>
              </div>
              <Badge tone={voucher.is_active ? "sage" : "neutral"}>{voucher.is_active ? "Aktif" : "Off"}</Badge>
            </div>

            <div className="mt-3 grid grid-cols-3 gap-2 text-center">
              <div className="rounded-xl bg-sand/30 px-2 py-2">
                <p className="text-[0.55rem] uppercase text-ink-soft/50">Diskon</p>
                <p className="mt-0.5 text-[0.75rem] font-bold text-ink">
                  {voucher.discount_type === "percent" ? `${voucher.discount_value}%` : formatIDR(voucher.discount_value)}
                </p>
              </div>
              <div className="rounded-xl bg-sand/30 px-2 py-2">
                <p className="text-[0.55rem] uppercase text-ink-soft/50">Min. belanja</p>
                <p className="mt-0.5 text-[0.7rem] font-semibold text-ink">{formatIDR(voucher.min_spend)}</p>
              </div>
              <div className="rounded-xl bg-sand/30 px-2 py-2">
                <p className="text-[0.55rem] uppercase text-ink-soft/50">Terpakai</p>
                <p className="mt-0.5 text-[0.75rem] font-semibold text-ink">
                  {formatNumber(voucher.used_count)}{voucher.usage_limit ? `/${voucher.usage_limit}` : ""}
                </p>
              </div>
            </div>
            <div className="mt-2 flex items-center justify-between text-[0.62rem] text-ink-soft/55">
              <span>{formatDate(voucher.starts_at)} {voucher.ends_at ? `– ${formatDate(voucher.ends_at)}` : "– seterusnya"}</span>
              <form action={toggleVoucherAction}>
                <input type="hidden" name="id" value={voucher.id} />
                <input type="hidden" name="active" value={voucher.is_active ? "0" : "1"} />
                <button type="submit" className="font-semibold text-ink-soft underline">
                  {voucher.is_active ? "Nonaktifkan" : "Aktifkan"}
                </button>
              </form>
            </div>
            <p className="mt-2 flex items-center gap-1 text-[0.6rem] text-ink-soft/45">
              <BadgePercent className="h-3 w-3" /> Berlaku untuk belanja toko; validasi dilakukan saat checkout.
            </p>
          </article>
        ))}
      </div>
    </div>
  );
}
