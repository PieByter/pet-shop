import type { Metadata } from "next";
import { MapPin, Plus, Star } from "lucide-react";

import {
  deleteAddressAction,
  saveAddressAction,
  setDefaultAddressAction,
} from "@/app/actions/account";
import { AccountFlash, readAccountQuery } from "@/components/account/flash";
import { ConfirmSubmit } from "@/components/ui/confirm-submit";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { requireUser } from "@/lib/auth";
import { getUserAddresses } from "@/lib/data/account";
import type { Address } from "@/lib/types";

export const metadata: Metadata = { title: "Alamat" };
export const dynamic = "force-dynamic";

const flashLabels: Record<string, string> = {
  "alamat-ditambahkan": "Alamat berhasil ditambahkan.",
  "alamat-diperbarui": "Alamat berhasil diperbarui.",
  "alamat-dihapus": "Alamat telah dihapus.",
  "alamat-utama": "Alamat utama berhasil diubah.",
};

function AddressFields({ address }: { address?: Address }) {
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <div>
        <label className="field-label">Label alamat</label>
        <input name="label" defaultValue={address?.label ?? "Rumah"} required className="field" placeholder="Rumah, Kantor, dll." />
      </div>
      <div>
        <label className="field-label">Nama penerima</label>
        <input name="recipient_name" defaultValue={address?.recipient_name} required className="field" placeholder="Nama lengkap" />
      </div>
      <div>
        <label className="field-label">Nomor HP</label>
        <input name="phone" defaultValue={address?.phone} required className="field" placeholder="08xxxxxxxxxx" />
      </div>
      <div>
        <label className="field-label">Kode pos</label>
        <input name="postal_code" defaultValue={address?.postal_code} required className="field" placeholder="12130" inputMode="numeric" />
      </div>
      <div className="sm:col-span-2">
        <label className="field-label">Alamat lengkap</label>
        <textarea
          name="address_line"
          defaultValue={address?.address_line}
          required
          className="field min-h-20 resize-y"
          placeholder="Jalan, nomor rumah, RT/RW, kelurahan, kecamatan"
        />
      </div>
      <div>
        <label className="field-label">Kota/kabupaten</label>
        <input name="city" defaultValue={address?.city} required className="field" placeholder="Jakarta Selatan" />
      </div>
      <div>
        <label className="field-label">Provinsi</label>
        <input name="province" defaultValue={address?.province} required className="field" placeholder="DKI Jakarta" />
      </div>
      <label className="flex items-center gap-2 text-[0.75rem] text-ink-soft sm:col-span-2">
        <input
          type="checkbox"
          name="is_default"
          defaultChecked={address?.is_default}
          className="h-4 w-4 accent-[#255c43]"
        />
        Jadikan alamat utama untuk checkout
      </label>
    </div>
  );
}

export default async function AddressPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { user } = await requireUser("/akun/alamat");
  const query = await searchParams;
  const flash = readAccountQuery(query);
  const addresses = await getUserAddresses(user.id);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="eyebrow mb-2">Alamat</p>
          <h1 className="text-3xl">Kemana kami antar?</h1>
          <p className="mt-1 max-w-xl text-sm text-ink-soft">
            Simpan beberapa alamat agar checkout berikutnya lebih cepat.
          </p>
        </div>
        <details className="group relative">
          <summary className="inline-flex h-11 cursor-pointer list-none items-center gap-2 rounded-full bg-moss px-5 text-sm font-semibold text-cream-soft transition hover:bg-moss-dark [&::-webkit-details-marker]:hidden">
            <Plus className="h-4 w-4" /> Tambah alamat
          </summary>
          <div className="mt-3 rounded-[1.5rem] border border-sand-dark/50 bg-cream-soft p-5 shadow-card lg:absolute lg:right-0 lg:z-20 lg:w-[36rem]">
            <h2 className="text-xl">Alamat baru</h2>
            <form action={saveAddressAction} className="mt-4">
              <AddressFields />
              <Button type="submit" className="mt-4 w-full">
                Simpan alamat
              </Button>
            </form>
          </div>
        </details>
      </div>

      <AccountFlash status={flash.status} error={flash.error} labels={flashLabels} />

      {addresses.length === 0 ? (
        <div className="flex flex-col items-center rounded-[2rem] border border-dashed border-sand-dark bg-cream-soft px-6 py-16 text-center">
          <span className="grid h-20 w-20 place-items-center rounded-full bg-sand/50">
            <MapPin className="h-8 w-8 text-moss/60" />
          </span>
          <h2 className="mt-4 text-2xl">Belum ada alamat tersimpan</h2>
          <p className="mt-2 max-w-sm text-sm leading-relaxed text-ink-soft">
            Tambahkan alamat lewat tombol di atas. Alamat ini akan muncul otomatis saat checkout.
          </p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {addresses.map((address) => (
            <article key={address.id} className="rounded-[1.75rem] border border-sand-dark/50 bg-cream-soft p-5">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-sage text-moss">
                    <MapPin className="h-4 w-4" />
                  </span>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-sm font-semibold text-ink">{address.label}</h2>
                      {address.is_default ? <Badge tone="sage">Utama</Badge> : null}
                    </div>
                    <p className="mt-1 text-[0.75rem] text-ink-soft">
                      {address.recipient_name} · {address.phone}
                    </p>
                  </div>
                </div>
              </div>

              <p className="mt-3 text-[0.78rem] leading-relaxed text-ink-soft/80">
                {address.address_line}
                <br />
                {address.city}, {address.province} {address.postal_code}
              </p>

              <div className="mt-4 flex flex-wrap items-center gap-2">
                {!address.is_default ? (
                  <form action={setDefaultAddressAction}>
                    <input type="hidden" name="id" value={address.id} />
                    <Button type="submit" size="sm" variant="secondary">
                      <Star className="h-3.5 w-3.5" /> Jadikan utama
                    </Button>
                  </form>
                ) : null}
                <details className="group">
                  <summary className="inline-flex h-9 cursor-pointer list-none items-center rounded-full border border-sand-dark bg-white px-4 text-[0.78rem] font-semibold text-ink-soft transition hover:border-moss/30 [&::-webkit-details-marker]:hidden">
                    Edit
                  </summary>
                  <form action={saveAddressAction} className="mt-3 rounded-2xl bg-sand/25 p-4">
                    <input type="hidden" name="id" value={address.id} />
                    <AddressFields address={address} />
                    <Button type="submit" size="sm" className="mt-3 w-full">
                      Simpan perubahan
                    </Button>
                  </form>
                </details>
                <form action={deleteAddressAction}>
                  <input type="hidden" name="id" value={address.id} />
                  <ConfirmSubmit
                    message="Hapus alamat ini?"
                    className="inline-flex h-9 items-center rounded-full px-3 text-[0.75rem] font-semibold text-coral-dark transition hover:bg-coral-light"
                  >
                    Hapus
                  </ConfirmSubmit>
                </form>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
