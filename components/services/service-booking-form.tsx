"use client";

import { useActionState, useMemo, useState } from "react";
import {
  AlertCircle,
  CalendarCheck2,
  Check,
  Clock3,
  Loader2,
  Scissors,
  Sparkles,
  Timer,
  Users,
} from "lucide-react";

import {
  createServiceBookingAction,
  type ServiceBookingState,
} from "@/app/actions/services";
import { Button } from "@/components/ui/button";
import type {
  Pet,
  Service,
  ServiceAvailabilityBooking,
  Staff,
} from "@/lib/types";
import {
  addDaysToDateString,
  cn,
  formatDate,
  formatIDR,
  todayJakarta,
} from "@/lib/utils";

const TIME_SLOTS = [
  "09:00", "09:30", "10:00", "10:30", "11:00", "11:30",
  "13:00", "13:30", "14:00", "14:30", "15:00", "15:30", "16:00", "16:30",
];

const ACTIVE_STATUSES = ["confirmed", "in_progress"];

function minutesFromTime(time: string): number {
  const [hours, minutes] = time.split(":").map(Number);
  return (hours ?? 0) * 60 + (minutes ?? 0);
}

function timeFromMinutes(total: number): string {
  const hours = Math.floor(total / 60) % 24;
  const minutes = total % 60;
  return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}`;
}

function jakartaDateKey(iso: string): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date(iso));
}

function jakartaMinutes(iso: string): number {
  const time = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Jakarta",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(new Date(iso));
  return minutesFromTime(time);
}

export function ServiceBookingForm({
  services,
  staff,
  pets,
  bookings,
  preselectedService,
}: {
  services: Service[];
  staff: Staff[];
  pets: Pet[];
  bookings: ServiceAvailabilityBooking[];
  preselectedService?: string;
}) {
  const initialService = services.find((service) => service.slug === preselectedService) ?? services[0];
  const todayDate = todayJakarta();
  const initialDate =
    jakartaMinutes(new Date().toISOString()) + 60 <= 16 * 60 + 30
      ? todayDate
      : addDaysToDateString(todayDate, 1);
  const [serviceId, setServiceId] = useState(initialService?.id ?? "");
  const [petId, setPetId] = useState(pets[0]?.id ?? "");
  const [staffId, setStaffId] = useState("");
  const [date, setDate] = useState(initialDate);
  const [time, setTime] = useState("10:00");
  const [state, formAction, pending] = useActionState<ServiceBookingState, FormData>(
    createServiceBookingAction,
    null,
  );

  const selectedPet = pets.find((pet) => pet.id === petId) ?? pets[0];
  const availableServices = selectedPet
    ? services.filter((service) => service.species.includes(selectedPet.species))
    : services;
  const service =
    availableServices.find((item) => item.id === serviceId) ??
    availableServices[0];
  const isGrooming = service?.category === "grooming";
  const groomers = useMemo(
    () =>
      staff.filter(
        (person) => person.is_active && person.role_title.toLowerCase().includes("groomer"),
      ),
    [staff],
  );
  const eligibleStaff = useMemo(() => {
    const active = staff.filter((person) => person.is_active);
    if (isGrooming) return groomers;
    const doctors = active.filter((person) =>
      person.role_title.toLowerCase().includes("dokter"),
    );
    return doctors.length > 0 ? doctors : active;
  }, [staff, isGrooming, groomers]);
  const capacity = isGrooming ? Math.max(1, groomers.length) : Math.max(1, eligibleStaff.length);

  const dateBookings = useMemo(
    () =>
      bookings.filter(
        (booking) =>
          jakartaDateKey(booking.scheduled_at) === date &&
          ACTIVE_STATUSES.includes(booking.status) &&
          booking.category === service?.category,
      ),
    [bookings, date, service?.category],
  );

  const today = todayJakarta();
  const nowMinutes = jakartaMinutes(new Date().toISOString());
  const dateOptions = Array.from({ length: 7 }, (_, index) =>
    addDaysToDateString(today, index),
  );
  const slotStates = useMemo(() => {
    if (!service) return [];
    return TIME_SLOTS.map((slot) => {
      const slotStart = minutesFromTime(slot);
      const slotEnd = slotStart + service.duration_minutes;
      const overlapping = dateBookings.filter((booking) => {
        const bookingStart = jakartaMinutes(booking.scheduled_at);
        const bookingEnd = bookingStart + booking.duration_minutes;
        return slotStart < bookingEnd && slotEnd > bookingStart;
      });
      const staffBusy = staffId
        ? overlapping.some((booking) => booking.staff_id === staffId)
        : false;
      const remaining = staffId
        ? staffBusy
          ? 0
          : 1
        : Math.max(0, capacity - overlapping.length);
      const tooSoon = date === today && slotStart < nowMinutes + 60;
      return {
        time: slot,
        start: slotStart,
        end: slotEnd,
        remaining,
        staffBusy,
        disabled: tooSoon || remaining <= 0,
        tooSoon,
      };
    });
  }, [dateBookings, service, staffId, capacity, date, today, nowMinutes]);

  const selectedSlot = slotStates.find((slot) => slot.time === time && !slot.disabled);
  const activeSlot = selectedSlot ?? slotStates.find((slot) => !slot.disabled);
  const activeTime = activeSlot?.time ?? "";
  const finishTime = service && activeSlot ? timeFromMinutes(activeSlot.end) : null;

  const waitingCount = dateBookings.filter((booking) => booking.status === "confirmed").length;
  const inProgressCount = dateBookings.filter((booking) => booking.status === "in_progress").length;

  const queuePreview = useMemo(() => {
    if (!isGrooming || !activeSlot) return null;
    const earlier = bookings.filter(
      (booking) =>
        jakartaDateKey(booking.scheduled_at) === date &&
        booking.category === "grooming" &&
        ACTIVE_STATUSES.includes(booking.status) &&
        jakartaMinutes(booking.scheduled_at) <= activeSlot.start,
    ).length;
    return earlier + 1;
  }, [bookings, date, isGrooming, activeSlot]);

  if (pets.length === 0) {
    return (
      <div className="rounded-[2rem] border border-dashed border-sand-dark bg-cream-soft px-6 py-14 text-center">
        <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-sand/60 text-3xl">🐾</span>
        <h2 className="mt-4 text-2xl">Tambahkan profil hewan dulu</h2>
        <p className="mx-auto mt-2 max-w-md text-sm text-ink-soft">
          Kami perlu tahu kondisi dan jenis hewan untuk menyesuaikan layanan.
        </p>
        <a href="/akun/hewan" className="mt-5 inline-flex h-11 items-center rounded-full bg-moss px-5 text-sm font-semibold text-cream-soft">
          Tambah profil hewan
        </a>
      </div>
    );
  }

  if (!service) {
    return (
      <div className="rounded-[2rem] border border-dashed border-sand-dark bg-cream-soft px-6 py-14 text-center">
        <h2 className="text-2xl">Belum ada layanan untuk {selectedPet?.name}</h2>
        <p className="mt-2 text-sm text-ink-soft">
          Silakan hubungi kami atau pilih hewan lain.
        </p>
      </div>
    );
  }

  const staffName = staff.find((person) => person.id === staffId)?.name;

  return (
    <form action={formAction} className="grid gap-5 lg:grid-cols-[1fr_22rem]">
      <input type="hidden" name="service_id" value={service.id} />
      <input type="hidden" name="time" value={activeTime} />
      <div className="space-y-4">
        <section className="rounded-[1.75rem] border border-sand-dark/50 bg-cream-soft p-5">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="text-xl">Pilih layanan & hewan</h2>
              <p className="text-[0.7rem] text-ink-soft/65">
                Mandi, grooming, klinik, atau vaksin — pilih sesuai kebutuhan.
              </p>
            </div>
            {isGrooming ? (
              <span className="shrink-0 rounded-full bg-sage px-2.5 py-1 text-[0.62rem] font-semibold text-moss">
                {groomers.length} groomer aktif
              </span>
            ) : null}
          </div>

          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="field-label">Layanan</label>
              <select
                value={service.id}
                onChange={(event) => setServiceId(event.target.value)}
                className="field"
                required
              >
                {availableServices.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name} · {formatIDR(item.price)} · {item.duration_minutes} menit
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="field-label">Hewan</label>
              <select
                name="pet_id"
                value={selectedPet?.id ?? ""}
                onChange={(event) => {
                  const nextId = event.target.value;
                  setPetId(nextId);
                  const nextPet = pets.find((pet) => pet.id === nextId);
                  const matching = services.filter((item) =>
                    item.species.includes(nextPet?.species ?? ""),
                  );
                  if (!matching.some((item) => item.id === service.id)) {
                    setServiceId(matching[0]?.id ?? "");
                  }
                }}
                className="field"
                required
              >
                {pets.map((pet) => (
                  <option key={pet.id} value={pet.id}>
                    {pet.name} · {pet.breed ?? pet.species}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="field-label">Staf (opsional)</label>
              <select
                name="staff_id"
                value={staffId}
                onChange={(event) => setStaffId(event.target.value)}
                className="field"
              >
                <option value="">
                  {isGrooming ? "Otomatis — groomer paling cepat" : "Staf mana saja"}
                </option>
                {(isGrooming ? groomers : eligibleStaff).map((person) => (
                  <option key={person.id} value={person.id}>
                    {person.name} · {person.role_title}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="mt-3 rounded-2xl bg-sand/30 px-4 py-3">
            <p className="flex items-center gap-1.5 text-[0.78rem] font-semibold text-ink">
              {isGrooming ? <Scissors className="h-3.5 w-3.5 text-moss" /> : <Sparkles className="h-3.5 w-3.5 text-moss" />}
              {service.name}
            </p>
            <p className="mt-1 text-[0.7rem] leading-relaxed text-ink-soft/75">{service.description}</p>
            <div className="mt-2 flex flex-wrap items-center gap-3 text-[0.68rem] text-ink-soft/65">
              <span className="flex items-center gap-1"><Timer className="h-3 w-3" /> {service.duration_minutes} menit</span>
              <span className="flex items-center gap-1"><Users className="h-3 w-3" /> kapasitas {capacity} bersamaan</span>
              <span>{formatIDR(service.price)}</span>
            </div>
          </div>
        </section>

        <section className="rounded-[1.75rem] border border-sand-dark/50 bg-cream-soft p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-xl">Tanggal & slot</h2>
              <p className="text-[0.7rem] text-ink-soft/65">
                Slot dibatasi jumlah groomer agar tidak menumpuk.
              </p>
            </div>
            <span className="rounded-full bg-white px-3 py-1.5 text-[0.65rem] text-ink-soft">
              {waitingCount} menunggu · {inProgressCount} dikerjakan
            </span>
          </div>

          <div className="mt-4 grid gap-3 sm:grid-cols-[auto_1fr]">
            <div>
              <label className="field-label">Tanggal</label>
              <input
                type="date"
                name="date"
                min={today}
                max={addDaysToDateString(today, 13)}
                value={date}
                onChange={(event) => setDate(event.target.value)}
                required
                className="field"
              />
            </div>
            <div>
              <span className="field-label">Pilihan cepat</span>
              <div className="flex gap-1.5 overflow-x-auto pb-1 hide-scrollbar">
                {dateOptions.map((option) => (
                  <button
                    key={option}
                    type="button"
                    onClick={() => setDate(option)}
                    className={cn(
                      "flex min-w-14 shrink-0 flex-col items-center rounded-xl border px-2.5 py-1.5 transition",
                      date === option
                        ? "border-moss bg-moss text-cream-soft"
                        : "border-sand-dark/60 bg-white text-ink-soft hover:border-moss/40",
                    )}
                  >
                    <span className="text-[0.55rem] font-semibold uppercase">
                      {new Date(`${option}T00:00:00+07:00`).toLocaleDateString("id-ID", { weekday: "short" })}
                    </span>
                    <span className="text-base font-bold leading-tight">
                      {new Date(`${option}T00:00:00+07:00`).getDate()}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
            {slotStates.map((slot) => {
              const active = activeTime === slot.time;
              return (
                <button
                  key={slot.time}
                  type="button"
                  disabled={slot.disabled}
                  onClick={() => setTime(slot.time)}
                  className={cn(
                    "flex flex-col items-start rounded-xl border px-3 py-2 text-left transition",
                    active
                      ? "border-moss bg-moss text-cream-soft"
                      : "border-sand-dark/60 bg-white text-ink-soft hover:border-moss/40",
                    slot.disabled && "cursor-not-allowed border-sand-dark/30 bg-sand/20 text-ink-soft/35",
                  )}
                >
                  <span className="text-[0.8rem] font-semibold">{slot.time}</span>
                  <span className={cn("text-[0.58rem]", active ? "text-cream-soft/70" : "text-ink-soft/55")}>
                    {slot.tooSoon
                      ? "sudah lewat"
                      : slot.staffBusy
                        ? "staf bentrok"
                        : slot.remaining > 0
                          ? `sisa ${slot.remaining}`
                          : "penuh"}
                  </span>
                </button>
              );
            })}
          </div>

          <p className="mt-2 text-[0.65rem] text-ink-soft/55">
            {isGrooming
              ? "Kapasitas dihitung dari groomer yang bertugas. Booking otomatis mendapat groomer yang sedang kosong."
              : "Jadwal tunduk pada ketersediaan staf. Kami akan menghubungi jika perlu penyesuaian."}
          </p>

          <div className="mt-4">
            <label className="field-label">Catatan (opsional)</label>
            <textarea
              name="notes"
              className="field min-h-20 resize-y"
              placeholder="Kondisi khusus, permintaan, atau riwayat perawatan"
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
          <h2 className="text-xl">Ringkasan booking</h2>
          <dl className="mt-4 space-y-3 text-[0.8rem]">
            <div className="flex justify-between gap-3">
              <dt className="text-ink-soft">Layanan</dt>
              <dd className="max-w-[11rem] text-right font-semibold text-ink">{service.name}</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-ink-soft">Tanggal</dt>
              <dd className="text-right text-ink">{formatDate(date)}</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-ink-soft">Slot</dt>
              <dd className="text-right text-ink">
                {activeTime ? `${activeTime}–${finishTime} WIB` : "Tidak ada slot"}
              </dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-ink-soft">Staf</dt>
              <dd className="text-right text-ink">
                {staffName ?? (isGrooming ? "Groomer otomatis" : "Staf tersedia")}
              </dd>
            </div>
            {isGrooming && queuePreview ? (
              <div className="flex justify-between gap-3">
                <dt className="text-ink-soft">Perkiraan antrean</dt>
                <dd className="text-right font-semibold text-moss">#{queuePreview}</dd>
              </div>
            ) : null}
            <div className="flex justify-between gap-3">
              <dt className="text-ink-soft">Estimasi selesai</dt>
              <dd className="text-right font-semibold text-ink">
                {finishTime ? `${finishTime} WIB` : "—"}
              </dd>
            </div>
            <div className="flex justify-between border-t border-sand-dark/40 pt-3">
              <dt className="font-semibold text-ink">Total</dt>
              <dd className="text-xl font-bold text-ink">{formatIDR(service.price)}</dd>
            </div>
          </dl>
          <p className="mt-2 rounded-xl bg-sage/50 px-3 py-2 text-[0.68rem] leading-relaxed text-moss-dark">
            <Check className="mr-1 inline h-3 w-3" /> Nomor antrean & estimasi final dibuat setelah
            booking. Datang 10 menit sebelum jadwal.
          </p>
          <Button
            type="submit"
            size="lg"
            className="mt-4 w-full"
            disabled={pending || !activeTime}
          >
            {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <CalendarCheck2 className="h-4 w-4" />}
            {pending ? "Membuat jadwal…" : activeTime ? `Booking ${activeTime}` : "Slot penuh"}
          </Button>
          <p className="mt-3 flex items-center justify-center gap-1 text-[0.62rem] text-ink-soft/50">
            <Sparkles className="h-3 w-3" /> Pengingat dikirim sebelum jadwal
          </p>
        </div>
      </aside>
    </form>
  );
}
