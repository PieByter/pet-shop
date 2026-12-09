import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, BedDouble, Plus, Star } from "lucide-react";

import {
  addRoomAction,
  saveRoomTypeAction,
  toggleRoomTypeAction,
} from "@/app/actions/admin-hotel";
import { AdminFlash, readAdminQuery } from "@/components/admin/flash";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { requireAdminAccess } from "@/lib/auth";
import { getAdminRoomTypes } from "@/lib/data/admin";
import { formatIDR } from "@/lib/utils";

export const metadata: Metadata = { title: "Kamar hotel" };
export const dynamic = "force-dynamic";

function RoomTypeFields({
  room,
}: {
  room?: {
    name: string;
    species: string;
    size_label: string | null;
    capacity: number;
    price_per_night: number;
    description: string | null;
    facilities: string[];
  };
}) {
  return (
    <div className="grid gap-2.5 sm:grid-cols-2">
      <div>
        <label className="field-label">Nama tipe kamar</label>
        <input name="name" defaultValue={room?.name} required className="field" placeholder="Cat Suite" />
      </div>
      <div>
        <label className="field-label">Jenis hewan</label>
        <select name="species" defaultValue={room?.species ?? "kucing"} className="field">
          <option value="kucing">Kucing</option>
          <option value="anjing">Anjing</option>
          <option value="hewan_kecil">Hewan kecil</option>
        </select>
      </div>
      <div>
        <label className="field-label">Keterangan ukuran</label>
        <input name="size_label" defaultValue={room?.size_label ?? ""} className="field" placeholder="Anjing < 10 kg" />
      </div>
      <div>
        <label className="field-label">Kapasitas</label>
        <input name="capacity" type="number" min={1} max={10} defaultValue={room?.capacity ?? 1} required className="field" />
      </div>
      <div>
        <label className="field-label">Harga / malam</label>
        <input name="price_per_night" type="number" min={0} defaultValue={room?.price_per_night ?? 175000} required className="field" />
      </div>
      <div>
        <label className="field-label">Fasilitas (pisahkan koma)</label>
        <input name="facilities" defaultValue={room?.facilities.join(", ") ?? ""} className="field" placeholder="AC, kamera, main harian" />
      </div>
      <div className="sm:col-span-2">
        <label className="field-label">Deskripsi</label>
        <textarea name="description" defaultValue={room?.description ?? ""} className="field min-h-16 resize-y" />
      </div>
    </div>
  );
}

export default async function AdminRoomsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requireAdminAccess("hotel");
  const query = await searchParams;
  const flash = readAdminQuery(query);
  const { roomTypes, demo } = await getAdminRoomTypes();

  return (
    <div className="space-y-5">
      <Link href="/admin/hotel" className="inline-flex items-center gap-2 text-[0.75rem] font-semibold text-ink-soft hover:text-moss">
        <ArrowLeft className="h-4 w-4" /> Reservasi hotel
      </Link>

      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="eyebrow mb-2">Kamar hotel</p>
          <h1 className="text-3xl">Tipe kamar & unit</h1>
          <p className="mt-1 text-sm text-ink-soft">
            Atur kapasitas, tarif, fasilitas, dan jumlah unit kamar.
          </p>
        </div>
        {demo ? <Badge tone="neutral">Demo</Badge> : null}
      </div>

      <AdminFlash status={flash.status} error={flash.error} labels={{ "kamar-ditambahkan": "Tipe kamar ditambahkan.", "kamar-diperbarui": "Tipe kamar diperbarui.", "unit-kamar-ditambahkan": "Unit kamar ditambahkan.", "kamar-diaktifkan": "Kamar diaktifkan.", "kamar-disembunyikan": "Kamar dinonaktifkan." }} />

      <details className="rounded-[1.75rem] border border-sand-dark/50 bg-cream-soft p-4">
        <summary className="flex cursor-pointer list-none items-center gap-2 text-[0.8rem] font-semibold text-ink [&::-webkit-details-marker]:hidden">
          <Plus className="h-4 w-4 text-moss" /> Tambah tipe kamar
        </summary>
        <form action={saveRoomTypeAction} className="mt-4 border-t border-sand-dark/40 pt-4">
          <RoomTypeFields />
          <Button type="submit" className="mt-3">Simpan tipe kamar</Button>
        </form>
      </details>

      <div className="space-y-3">
        {roomTypes.map((room) => (
          <article key={room.id} className="rounded-[1.75rem] border border-sand-dark/50 bg-cream-soft p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="flex items-start gap-3">
                <span className="grid h-11 w-11 place-items-center rounded-full bg-sage text-xl">
                  {room.species === "anjing" ? "🐶" : "🐱"}
                </span>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-lg text-ink">{room.name}</h2>
                    <Badge tone={room.is_active ? "sage" : "neutral"}>{room.is_active ? "Aktif" : "Nonaktif"}</Badge>
                  </div>
                  <p className="text-[0.68rem] text-ink-soft/60">
                    {room.size_label ?? room.species} · kapasitas {room.capacity} · {room.rooms?.length ?? 0} unit
                  </p>
                </div>
              </div>
              <p className="text-[0.9rem] font-bold text-ink">{formatIDR(room.price_per_night)}<span className="text-[0.62rem] font-normal text-ink-soft/55">/malam</span></p>
            </div>

            <div className="mt-3 flex flex-wrap gap-1.5">
              {room.facilities.map((facility) => (
                <span key={facility} className="inline-flex items-center gap-1 rounded-full bg-sand/45 px-2.5 py-1 text-[0.62rem] text-ink-soft">
                  <Star className="h-2.5 w-2.5 text-gold" /> {facility}
                </span>
              ))}
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
              {(room.rooms ?? []).map((unit) => (
                <span key={unit.id} className="inline-flex items-center gap-1 rounded-full border border-sand-dark bg-white px-2.5 py-1 text-[0.62rem] font-mono text-ink-soft">
                  <BedDouble className="h-3 w-3 text-moss" /> {unit.code}
                </span>
              ))}
              <form action={addRoomAction} className="inline-flex items-center gap-1">
                <input type="hidden" name="room_type_id" value={room.id} />
                <input name="code" placeholder="Kode unit" className="field h-8 w-28 px-2 text-[0.65rem]" required />
                <button type="submit" className="inline-flex h-8 items-center gap-1 rounded-full bg-moss px-3 text-[0.65rem] font-semibold text-cream-soft">
                  <Plus className="h-3 w-3" /> Unit
                </button>
              </form>
            </div>

            <details className="group mt-3">
              <summary className="inline-flex cursor-pointer list-none items-center gap-1 text-[0.68rem] font-semibold text-moss [&::-webkit-details-marker]:hidden">
                Edit tipe kamar
              </summary>
              <form action={saveRoomTypeAction} className="mt-3 rounded-2xl bg-sand/25 p-3">
                <input type="hidden" name="id" value={room.id} />
                <RoomTypeFields room={room} />
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <Button type="submit" size="sm">Simpan perubahan</Button>
                </div>
              </form>
            </details>

            <form action={toggleRoomTypeAction} className="mt-2">
              <input type="hidden" name="id" value={room.id} />
              <input type="hidden" name="active" value={room.is_active ? "0" : "1"} />
              <button type="submit" className="text-[0.64rem] font-semibold text-ink-soft/55 underline">
                {room.is_active ? "Nonaktifkan tipe kamar" : "Aktifkan tipe kamar"}
              </button>
            </form>
          </article>
        ))}
      </div>
    </div>
  );
}
