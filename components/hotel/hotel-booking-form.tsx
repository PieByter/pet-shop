"use client";

import { useActionState, useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  CalendarDays,
  Check,
  FileHeart,
  Loader2,
  ShieldCheck,
  Sparkles,
  Upload,
} from "lucide-react";

import { createHotelBookingAction, type HotelBookingState } from "@/app/actions/hotel";
import { Button } from "@/components/ui/button";
import { HOTEL_ADDONS } from "@/lib/constants";
import type { Pet, RoomType } from "@/lib/types";
import { addDaysToDateString, cn, formatIDR, nightsBetween, todayJakarta } from "@/lib/utils";

export function HotelBookingForm({
  roomTypes,
  pets,
  defaultName,
  defaultPhone,
  preselectedRoom,
}: {
  roomTypes: RoomType[];
  pets: Pet[];
  defaultName: string;
  defaultPhone: string;
  preselectedRoom?: string;
}) {
  const today = todayJakarta();
  const [petId, setPetId] = useState(pets[0]?.id ?? "");
  const selectedPet = pets.find((item) => item.id === petId) ?? pets[0];
  const compatibleRooms = roomTypes.filter((room) =>
    selectedPet?.species === "anjing" ? room.species === "anjing" : room.species !== "anjing",
  );
  const [roomTypeId, setRoomTypeId] = useState(
    compatibleRooms.find((room) => room.slug === preselectedRoom)?.id ?? compatibleRooms[0]?.id ?? "",
  );
  const [checkIn, setCheckIn] = useState(addDaysToDateString(today, 1));
  const [checkOut, setCheckOut] = useState(addDaysToDateString(today, 3));
  const [addons, setAddons] = useState<string[]>([]);
  const [state, formAction, pending] = useActionState<HotelBookingState, FormData>(
    createHotelBookingAction,
    null,
  );

  const room = roomTypes.find((item) => item.id === roomTypeId) ?? compatibleRooms[0];
  const nights = Math.max(0, nightsBetween(checkIn, checkOut));
  const addonsTotal = useMemo(
    () =>
      HOTEL_ADDONS.filter((addon) => addons.includes(addon.id)).reduce(
        (total, addon) => total + addon.price * (addon.unit === "malam" ? nights : 1),
        0,
      ),
    [addons, nights],
  );
  const total = (room ? Number(room.price_per_night) * nights : 0) + addonsTotal;
  const deposit = Math.max(50_000, Math.round((total * 0.3) / 1000) * 1000);

  if (pets.length === 0) {
    return (
      <div className="rounded-[2rem] border border-dashed border-sand-dark bg-cream-soft px-6 py-14 text-center">
        <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-sand/60 text-3xl">🐾</span>
        <h2 className="mt-4 text-2xl">Tambahkan profil hewan dulu</h2>
        <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-ink-soft">
          Kami perlu tahu siapa yang akan menginap agar kamar, kebutuhan makan, dan catatan
          kesehatannya sesuai.
        </p>
        <Link
          href="/akun/hewan"
          className="mt-5 inline-flex h-11 items-center rounded-full bg-moss px-5 text-sm font-semibold text-cream-soft"
        >
          Tambah profil hewan
        </Link>
      </div>
    );
  }

  return (
    <form action={formAction} className="grid gap-5 lg:grid-cols-[1fr_22rem]">
      <div className="space-y-4">
        <section className="rounded-[1.75rem] border border-sand-dark/50 bg-cream-soft p-5">
          <div className="flex items-center gap-2.5">
            <span className="grid h-8 w-8 place-items-center rounded-full bg-moss text-[0.72rem] font-bold text-cream-soft">1</span>
            <div>
              <h2 className="text-xl">Hewan & tanggal</h2>
              <p className="text-[0.7rem] text-ink-soft/65">Pilih siapa yang menginap dan kapan.</p>
            </div>
          </div>

          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="field-label">Hewan</label>
              <select
                name="pet_id"
                className="field"
                required
                value={petId}
                onChange={(event) => {
                  const nextPetId = event.target.value;
                  setPetId(nextPetId);
                  const nextPet = pets.find((item) => item.id === nextPetId);
                  const roomsForPet = roomTypes.filter((item) =>
                    nextPet?.species === "anjing" ? item.species === "anjing" : item.species !== "anjing",
                  );
                  if (!roomsForPet.some((item) => item.id === roomTypeId)) {
                    setRoomTypeId(roomsForPet[0]?.id ?? "");
                  }
                }}
              >
                {pets.map((pet) => (
                  <option key={pet.id} value={pet.id}>
                    {pet.name} · {pet.breed ?? pet.species}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="check_in" className="field-label">Check-in</label>
              <input
                id="check_in"
                name="check_in"
                type="date"
                min={today}
                value={checkIn}
                onChange={(event) => {
                  const value = event.target.value;
                  setCheckIn(value);
                  if (nightsBetween(value, checkOut) <= 0) {
                    setCheckOut(addDaysToDateString(value, 2));
                  }
                }}
                required
                className="field"
              />
            </div>
            <div>
              <label htmlFor="check_out" className="field-label">Check-out</label>
              <input
                id="check_out"
                name="check_out"
                type="date"
                min={addDaysToDateString(checkIn, 1)}
                value={checkOut}
                onChange={(event) => setCheckOut(event.target.value)}
                required
                className="field"
              />
            </div>
          </div>
          <p className="mt-2 flex items-center gap-1.5 text-[0.68rem] text-ink-soft/60">
            <CalendarDays className="h-3.5 w-3.5" /> {nights} malam
            {nights > 0 ? ` · check-out ${new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "long" }).format(new Date(`${checkOut}T00:00:00+07:00`))}` : ""}
          </p>
        </section>

        <section className="rounded-[1.75rem] border border-sand-dark/50 bg-cream-soft p-5">
          <div className="flex items-center gap-2.5">
            <span className="grid h-8 w-8 place-items-center rounded-full bg-moss text-[0.72rem] font-bold text-cream-soft">2</span>
            <div>
              <h2 className="text-xl">Pilih kamar</h2>
              <p className="text-[0.7rem] text-ink-soft/65">Tarif per malam, sudah termasuk fasilitas dasar.</p>
            </div>
          </div>

          <div className="mt-4 grid gap-2.5">
            {compatibleRooms.map((roomType) => (
              <label key={roomType.id} className="cursor-pointer">
                <input
                  type="radio"
                  name="room_type_id"
                  value={roomType.id}
                  checked={roomTypeId === roomType.id}
                  onChange={() => setRoomTypeId(roomType.id)}
                  className="peer sr-only"
                  required
                />
                <span className="flex gap-3 rounded-2xl border border-sand-dark bg-white p-4 transition peer-checked:border-moss peer-checked:ring-2 peer-checked:ring-moss/15">
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-sand/45 text-xl">
                    {roomType.species === "anjing" ? "🐶" : "🐱"}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-sm font-semibold text-ink">{roomType.name}</span>
                      <span className="text-[0.78rem] font-bold text-moss">
                        {formatIDR(roomType.price_per_night)}<span className="text-[0.62rem] font-normal text-ink-soft/60">/malam</span>
                      </span>
                    </span>
                    <span className="mt-0.5 block text-[0.68rem] text-ink-soft/65">{roomType.size_label}</span>
                    <span className="mt-1.5 flex flex-wrap gap-1">
                      {roomType.facilities.slice(0, 3).map((facility) => (
                        <span key={facility} className="rounded-full bg-sand/45 px-2 py-0.5 text-[0.58rem] text-ink-soft/70">
                          {facility}
                        </span>
                      ))}
                    </span>
                  </span>
                </span>
              </label>
            ))}
          </div>
        </section>

        <section className="rounded-[1.75rem] border border-sand-dark/50 bg-cream-soft p-5">
          <div className="flex items-center gap-2.5">
            <span className="grid h-8 w-8 place-items-center rounded-full bg-moss text-[0.72rem] font-bold text-cream-soft">3</span>
            <div>
              <h2 className="text-xl">Add-on (opsional)</h2>
              <p className="text-[0.7rem] text-ink-soft/65">Biar mereka makin nyaman selama menginap.</p>
            </div>
          </div>
          <div className="mt-4 grid gap-2 sm:grid-cols-2">
            {HOTEL_ADDONS.map((addon) => {
              const checked = addons.includes(addon.id);
              return (
                <label key={addon.id} className="cursor-pointer">
                  <input
                    type="checkbox"
                    name={`addon_${addon.id}`}
                    checked={checked}
                    onChange={() =>
                      setAddons((current) =>
                        current.includes(addon.id)
                          ? current.filter((item) => item !== addon.id)
                          : [...current, addon.id],
                      )
                    }
                    className="peer sr-only"
                  />
                  <span className="flex h-full items-start justify-between gap-2 rounded-2xl border border-sand-dark bg-white px-3.5 py-3 transition peer-checked:border-moss peer-checked:bg-sage/20">
                    <span>
                      <span className="block text-[0.78rem] font-semibold text-ink">{addon.name}</span>
                      <span className="mt-0.5 block text-[0.62rem] text-ink-soft/60">per {addon.unit}</span>
                    </span>
                    <span className="text-[0.72rem] font-semibold text-moss">{formatIDR(addon.price)}</span>
                  </span>
                </label>
              );
            })}
          </div>
        </section>

        <section className="rounded-[1.75rem] border border-sand-dark/50 bg-cream-soft p-5">
          <div className="flex items-center gap-2.5">
            <span className="grid h-8 w-8 place-items-center rounded-full bg-moss text-[0.72rem] font-bold text-cream-soft">4</span>
            <div>
              <h2 className="text-xl">Syarat & kontak darurat</h2>
              <p className="text-[0.7rem] text-ink-soft/65">Wajib untuk keamanan selama penitipan.</p>
            </div>
          </div>

          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <div>
              <label className="field-label">Nama kontak darurat</label>
              <input name="emergency_name" defaultValue={defaultName} required className="field" placeholder="Nama" />
            </div>
            <div>
              <label className="field-label">Nomor HP kontak darurat</label>
              <input name="emergency_phone" defaultValue={defaultPhone} required className="field" placeholder="08xxxxxxxxxx" />
            </div>
            <div className="sm:col-span-2">
              <label className="field-label">Catatan kesehatan / kebiasaan</label>
              <textarea
                name="notes"
                className="field min-h-20 resize-y"
                placeholder="Alergi, obat rutin, makanan khusus, perilaku saat stres, dll."
              />
            </div>
            <div className="sm:col-span-2">
              <label className="field-label">Kartu vaksin (wajib)</label>
              <label className="flex cursor-pointer items-center gap-3 rounded-2xl border border-dashed border-sand-dark bg-white px-4 py-4 transition hover:border-moss/40">
                <span className="grid h-10 w-10 place-items-center rounded-full bg-sage text-moss">
                  <Upload className="h-4 w-4" />
                </span>
                <span className="flex-1">
                  <span className="block text-[0.78rem] font-semibold text-ink">Unggah kartu vaksin</span>
                  <span className="mt-0.5 block text-[0.65rem] text-ink-soft/60">JPG, PNG, atau PDF · maks. 5 MB</span>
                </span>
                <input type="file" name="vaccine_card" accept="image/jpeg,image/png,image/webp,application/pdf" required className="sr-only" />
              </label>
            </div>
          </div>

          <label className="mt-4 flex items-start gap-2 text-[0.7rem] leading-relaxed text-ink-soft">
            <input type="checkbox" name="terms" required className="mt-0.5 h-4 w-4 accent-[#255c43]" />
            Saya menyetujui syarat penitipan, kebijakan pembatalan, dan mengizinkan tindakan darurat
            oleh dokter hewan mitra bila diperlukan.
          </label>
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
          <h2 className="text-xl">Ringkasan menginap</h2>
          <div className="mt-3 rounded-2xl bg-sand/30 px-3.5 py-3">
            <p className="text-[0.7rem] font-semibold text-ink">{room?.name ?? "Pilih kamar"}</p>
            <p className="mt-0.5 text-[0.65rem] text-ink-soft/65">{nights} malam · {new Date(`${checkIn}T00:00:00+07:00`).toLocaleDateString("id-ID", { day: "numeric", month: "short" })} – {new Date(`${checkOut}T00:00:00+07:00`).toLocaleDateString("id-ID", { day: "numeric", month: "short" })}</p>
          </div>
          <dl className="mt-4 space-y-2.5 text-[0.8rem]">
            <div className="flex justify-between">
              <dt className="text-ink-soft">Kamar × {nights}</dt>
              <dd className="font-semibold text-ink">{formatIDR((room ? Number(room.price_per_night) : 0) * nights)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-ink-soft">Add-on</dt>
              <dd className="font-semibold text-ink">{addonsTotal > 0 ? formatIDR(addonsTotal) : "—"}</dd>
            </div>
            <div className="flex justify-between border-t border-sand-dark/40 pt-2.5">
              <dt className="font-semibold text-ink">Total</dt>
              <dd className="text-lg font-bold text-ink">{formatIDR(total)}</dd>
            </div>
            <div className="flex justify-between rounded-xl bg-gold-light/70 px-3 py-2">
              <dt className="text-[0.7rem] text-ink-soft">Deposit 30%</dt>
              <dd className="text-[0.78rem] font-bold text-ink">{formatIDR(deposit)}</dd>
            </div>
          </dl>

          <Button type="submit" size="lg" className="mt-4 w-full" disabled={pending || nights <= 0}>
            {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />}
            {pending ? "Memproses reservasi…" : "Lanjut bayar deposit"}
          </Button>

          <div className="mt-3 space-y-1.5 text-[0.64rem] text-ink-soft/60">
            <p className="flex items-center gap-1.5"><ShieldCheck className="h-3 w-3" /> Pembayaran aman via Midtrans</p>
            <p className="flex items-center gap-1.5"><FileHeart className="h-3 w-3" /> Kartu vaksin diverifikasi staf</p>
            <p className="flex items-center gap-1.5"><Sparkles className="h-3 w-3" /> Laporan harian setelah check-in</p>
          </div>
        </div>
      </aside>
    </form>
  );
}
