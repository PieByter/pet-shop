"use client";

import { useActionState, useMemo, useState } from "react";
import {
  AlertCircle,
  Check,
  Clock3,
  Loader2,
  MapPin,
  Minus,
  Plus,
  Users,
} from "lucide-react";

import { reserveCafeSlotAction, type CafeReservationState } from "@/app/actions/cafe";
import { Button } from "@/components/ui/button";
import type { CafeSlot } from "@/lib/types";
import { cn, formatDate, formatNumber, formatTime } from "@/lib/utils";

export function CafeReservationForm({
  slots,
  defaultName,
  defaultPhone,
}: {
  slots: CafeSlot[];
  defaultName: string;
  defaultPhone: string;
}) {
  const dates = useMemo(() => [...new Set(slots.map((slot) => slot.date))], [slots]);
  const [date, setDate] = useState(dates[0] ?? "");
  const [slotId, setSlotId] = useState(
    slots.find((slot) => slot.date === (dates[0] ?? ""))?.id ?? "",
  );
  const [partySize, setPartySize] = useState(2);
  const [petCount, setPetCount] = useState(0);
  const [state, action, pending] = useActionState<CafeReservationState, FormData>(
    reserveCafeSlotAction,
    null,
  );

  const dateSlots = slots.filter((slot) => slot.date === date);
  const selectedSlot = slots.find((slot) => slot.id === slotId);

  return (
    <form action={action} className="grid gap-5 lg:grid-cols-[1fr_20rem]">
      <div className="space-y-4">
        <section className="rounded-[1.75rem] border border-sand-dark/50 bg-cream-soft p-5">
          <h2 className="flex items-center gap-2 text-xl">
            <Clock3 className="h-4 w-4 text-moss" /> Pilih slot kunjungan
          </h2>
          <div className="mt-4 flex gap-2 overflow-x-auto pb-1 hide-scrollbar">
            {dates.map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => {
                  setDate(item);
                  setSlotId(slots.find((slot) => slot.date === item)?.id ?? "");
                }}
                className={cn(
                  "flex min-w-16 shrink-0 flex-col items-center rounded-2xl border px-3 py-2.5 text-center transition",
                  date === item
                    ? "border-moss bg-moss text-cream-soft"
                    : "border-sand-dark bg-white text-ink-soft hover:border-moss/40",
                )}
              >
                <span className="text-[0.6rem] font-medium uppercase">
                  {new Date(`${item}T00:00:00+07:00`).toLocaleDateString("id-ID", { weekday: "short" })}
                </span>
                <span className="text-lg font-bold leading-tight">
                  {new Date(`${item}T00:00:00+07:00`).getDate()}
                </span>
                <span className="text-[0.58rem]">
                  {new Date(`${item}T00:00:00+07:00`).toLocaleDateString("id-ID", { month: "short" })}
                </span>
              </button>
            ))}
          </div>

          <div className="mt-4 grid gap-2 sm:grid-cols-2">
            {dateSlots.map((slot) => {
              const remaining = Number(slot.capacity) - Number(slot.booked_count);
              const full = remaining <= 0;
              return (
                <label key={slot.id} className="cursor-pointer">
                  <input
                    type="radio"
                    name="slot_id"
                    value={slot.id}
                    checked={slotId === slot.id}
                    onChange={() => setSlotId(slot.id)}
                    disabled={full}
                    className="peer sr-only"
                  />
                  <span
                    className={cn(
                      "flex items-center justify-between rounded-2xl border border-sand-dark bg-white px-4 py-3 transition peer-checked:border-moss peer-checked:bg-sage/30",
                      full && "cursor-not-allowed opacity-40",
                    )}
                  >
                    <span>
                      <span className="block text-[0.82rem] font-semibold text-ink">
                        {formatTime(slot.start_time)}–{formatTime(slot.end_time)}
                      </span>
                      <span className="mt-0.5 block text-[0.62rem] text-ink-soft/60">
                        {full ? "Slot penuh" : `${remaining} tempat tersisa`}
                      </span>
                    </span>
                    <span className={cn("grid h-5 w-5 place-items-center rounded-full border", slotId === slot.id ? "border-moss bg-moss text-cream-soft" : "border-sand-dark")}>
                      {slotId === slot.id ? <Check className="h-3 w-3" /> : null}
                    </span>
                  </span>
                </label>
              );
            })}
          </div>
          <p className="mt-3 text-[0.65rem] text-ink-soft/55">
            Slot dikunci saat kamu mengirim reservasi. Kapasitas dibatasi untuk kenyamanan hewan.
          </p>
        </section>

        <section className="rounded-[1.75rem] border border-sand-dark/50 bg-cream-soft p-5">
          <h2 className="text-xl">Detail pengunjung</h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <div>
              <label className="field-label">Nama</label>
              <input name="name" defaultValue={defaultName} required className="field" placeholder="Nama lengkap" />
            </div>
            <div>
              <label className="field-label">Nomor HP / WhatsApp</label>
              <input name="phone" defaultValue={defaultPhone} required className="field" placeholder="08xxxxxxxxxx" />
            </div>
            <div>
              <label className="field-label">Jumlah orang</label>
              <div className="flex h-11 items-center justify-between rounded-xl border border-sand-dark bg-white px-2">
                <button type="button" onClick={() => setPartySize((value) => Math.max(1, value - 1))} className="grid h-8 w-8 place-items-center rounded-full text-ink-soft hover:text-moss" aria-label="Kurangi orang">
                  <Minus className="h-4 w-4" />
                </button>
                <span className="flex items-center gap-1.5 text-sm font-semibold text-ink">
                  <Users className="h-3.5 w-3.5 text-moss" /> {partySize}
                </span>
                <button type="button" onClick={() => setPartySize((value) => Math.min(12, value + 1))} className="grid h-8 w-8 place-items-center rounded-full text-ink-soft hover:text-moss" aria-label="Tambah orang">
                  <Plus className="h-4 w-4" />
                </button>
              </div>
              <input type="hidden" name="party_size" value={partySize} />
            </div>
            <div>
              <label className="field-label">Jumlah hewan</label>
              <div className="flex h-11 items-center justify-between rounded-xl border border-sand-dark bg-white px-2">
                <button type="button" onClick={() => setPetCount((value) => Math.max(0, value - 1))} className="grid h-8 w-8 place-items-center rounded-full text-ink-soft hover:text-moss" aria-label="Kurangi hewan">
                  <Minus className="h-4 w-4" />
                </button>
                <span className="flex items-center gap-1.5 text-sm font-semibold text-ink">
                  🐾 {petCount}
                </span>
                <button type="button" onClick={() => setPetCount((value) => Math.min(4, value + 1))} className="grid h-8 w-8 place-items-center rounded-full text-ink-soft hover:text-moss" aria-label="Tambah hewan">
                  <Plus className="h-4 w-4" />
                </button>
              </div>
              <input type="hidden" name="pet_count" value={petCount} />
            </div>
            <div className="sm:col-span-2">
              <label className="field-label">Catatan (opsional)</label>
              <textarea name="notes" className="field min-h-20 resize-y" placeholder="Bawa hewan sendiri, kebutuhan khusus, alergi, atau perayaan." />
            </div>
          </div>

          <div className="mt-4 space-y-1.5 rounded-2xl bg-sand/30 px-4 py-3 text-[0.66rem] leading-relaxed text-ink-soft/70">
            <p className="flex items-center gap-1.5 font-semibold text-ink"><MapPin className="h-3 w-3 text-moss" /> Pawnesia Cafe · Kebayoran Baru</p>
            <p>Anak di bawah 12 tahun harus didampingi orang tua. Hewan wajib jinak dan sehat.</p>
          </div>

          <label className="mt-4 flex items-start gap-2 text-[0.7rem] leading-relaxed text-ink-soft">
            <input type="checkbox" name="terms" required className="mt-0.5 h-4 w-4 accent-[#255c43]" />
            Saya menyetujui aturan kunjungan, kebijakan kebersihan, risiko interaksi hewan, dan
            pembatasan kapasitas untuk kesejahteraan hewan.
          </label>
        </section>

        {state?.error ? (
          <p className="flex items-start gap-2 rounded-2xl bg-coral-light px-4 py-3 text-sm font-medium text-coral-dark">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" /> {state.error}
          </p>
        ) : null}
      </div>

      <aside className="h-fit lg:sticky lg:top-36">
        <div className="rounded-[1.75rem] border border-sand-dark/50 bg-cream-soft p-5 shadow-card">
          <h2 className="text-xl">Ringkasan kunjungan</h2>
          <dl className="mt-4 space-y-2.5 text-[0.8rem]">
            <div className="flex justify-between">
              <dt className="text-ink-soft">Tanggal</dt>
              <dd className="font-semibold text-ink">{date ? formatDate(date) : "—"}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-ink-soft">Slot</dt>
              <dd className="font-semibold text-ink">
                {selectedSlot ? `${formatTime(selectedSlot.start_time)}–${formatTime(selectedSlot.end_time)}` : "—"}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-ink-soft">Tamu</dt>
              <dd className="text-ink">{formatNumber(partySize)} orang · {formatNumber(petCount)} hewan</dd>
            </div>
            <div className="flex justify-between border-t border-sand-dark/40 pt-2.5">
              <dt className="font-semibold text-ink">Reservasi</dt>
              <dd className="text-lg font-bold text-moss">Gratis</dd>
            </div>
          </dl>
          <p className="mt-2 rounded-xl bg-sage/50 px-3 py-2 text-[0.66rem] leading-relaxed text-moss-dark">
            <Check className="mr-1 inline h-3 w-3" /> Tidak ada cover charge. Pesanan menu dibayar
            di kasir atau dari meja.
          </p>
          <Button type="submit" size="lg" className="mt-4 w-full" disabled={pending || !slotId}>
            {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />}
            {pending ? "Mengirim reservasi…" : "Kirim reservasi"}
          </Button>
        </div>
      </aside>
    </form>
  );
}
