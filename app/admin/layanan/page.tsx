import type { Metadata } from "next";
import { CalendarCheck2, ListOrdered, Plus, Scissors, Stethoscope, Users } from "lucide-react";

import {
  saveServiceAction,
  saveStaffAction,
  toggleServiceAction,
  toggleStaffAction,
  updateServiceBookingStatusAction,
} from "@/app/actions/admin-services";
import { AdminFlash, readAdminQuery } from "@/components/admin/flash";
import { Badge } from "@/components/ui/badge";
import { Button, ButtonLink } from "@/components/ui/button";
import { requireAdminAccess } from "@/lib/auth";
import { BOOKING_STATUS_META, SPECIES } from "@/lib/constants";
import { getAdminServiceBookings, getAdminServices } from "@/lib/data/admin";
import { formatDateTime, formatIDR } from "@/lib/utils";

export const metadata: Metadata = { title: "Layanan & booking" };
export const dynamic = "force-dynamic";

export default async function AdminServicesPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requireAdminAccess("services");
  const query = await searchParams;
  const flash = readAdminQuery(query);
  const [{ bookings }, { services, staff }] = await Promise.all([
    getAdminServiceBookings(),
    getAdminServices(),
  ]);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="eyebrow mb-2">Layanan</p>
          <h1 className="text-3xl">Grooming, klinik & jadwal</h1>
          <p className="mt-1 text-sm text-ink-soft">
            Kelola booking, layanan, staf, dan ketersediaan jadwal.
          </p>
        </div>
        <ButtonLink href="/admin/layanan/antrean" size="sm">
          <ListOrdered className="h-4 w-4" /> Papan antrean grooming
        </ButtonLink>
      </div>

      <AdminFlash status={flash.status} error={flash.error} labels={{
        "layanan-ditambahkan": "Layanan ditambahkan.",
        "layanan-diperbarui": "Layanan diperbarui.",
        "layanan-diaktifkan": "Layanan diaktifkan.",
        "layanan-disembunyikan": "Layanan dinonaktifkan.",
        "staf-disimpan": "Staf disimpan.",
        "staf-diaktifkan": "Staf diaktifkan.",
        "staf-nonaktif": "Staf dinonaktifkan.",
        "status-booking-diperbarui": "Status booking diperbarui.",
      }} />

      <div className="grid gap-3 sm:grid-cols-3">
        {[
          { label: "Booking aktif", value: bookings.filter((booking) => ["confirmed", "in_progress"].includes(booking.status)).length, icon: CalendarCheck2, tone: "bg-sage text-moss" },
          { label: "Layanan aktif", value: services.filter((service) => service.is_active).length, icon: Scissors, tone: "bg-gold-light text-[#7a5a0a]" },
          { label: "Staf aktif", value: staff.filter((person) => person.is_active).length, icon: Users, tone: "bg-sky text-[#285463]" },
        ].map((stat) => (
          <div key={stat.label} className="flex items-center gap-3 rounded-2xl border border-sand-dark/45 bg-cream-soft p-4">
            <span className={`grid h-9 w-9 place-items-center rounded-full ${stat.tone}`}>
              <stat.icon className="h-4 w-4" />
            </span>
            <div>
              <p className="text-lg font-bold text-ink">{stat.value}</p>
              <p className="text-[0.65rem] text-ink-soft/60">{stat.label}</p>
            </div>
          </div>
        ))}
      </div>

      <section className="rounded-[1.75rem] border border-sand-dark/50 bg-cream-soft p-5">
        <h2 className="text-xl">Booking terbaru</h2>
        <div className="mt-4 space-y-2.5">
          {bookings.length === 0 ? (
            <p className="rounded-xl bg-sand/25 px-4 py-5 text-center text-[0.72rem] text-ink-soft">
              Belum ada booking layanan.
            </p>
          ) : (
            bookings.map((booking) => {
              const meta = BOOKING_STATUS_META[booking.status] ?? BOOKING_STATUS_META.confirmed;
              return (
                <div key={booking.id} className="flex flex-col gap-3 rounded-2xl border border-sand-dark/40 bg-white/45 p-3.5 sm:flex-row sm:items-center">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-sage text-xl">
                    {booking.service?.category === "klinik" ? "🩺" : booking.service?.category === "vaksin" ? "💉" : "🛁"}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-[0.8rem] font-semibold text-ink">
                        {booking.service?.name ?? "Layanan"} · {booking.pet?.name ?? booking.pet_name ?? "hewan"}
                      </p>
                      <Badge tone={meta.tone}>{meta.label}</Badge>
                    </div>
                    <p className="text-[0.65rem] text-ink-soft/60">
                      {booking.booking_number} · {booking.customer_name ?? "—"} · {formatDateTime(booking.scheduled_at)}
                      {booking.queue_number ? ` · Antrean #${booking.queue_number}` : ""}
                    </p>
                    <p className="text-[0.65rem] text-ink-soft/55">
                      Staf: {booking.staff?.name ?? "belum ditentukan"} · {formatIDR(booking.price)}
                    </p>
                  </div>
                  <form action={updateServiceBookingStatusAction} className="flex gap-1.5">
                    <input type="hidden" name="id" value={booking.id} />
                    <select name="status" defaultValue={booking.status} className="field h-9 w-36 text-[0.68rem]">
                      <option value="confirmed">Terkonfirmasi</option>
                      <option value="in_progress">Berlangsung</option>
                      <option value="completed">Selesai</option>
                      <option value="cancelled">Batal</option>
                    </select>
                    <Button type="submit" size="sm" variant="secondary">Set</Button>
                  </form>
                </div>
              );
            })
          )}
        </div>
      </section>

      <div className="grid gap-4 xl:grid-cols-2">
        <section className="rounded-[1.75rem] border border-sand-dark/50 bg-cream-soft p-5">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-xl">
              <Scissors className="h-4 w-4 text-moss" /> Layanan
            </h2>
          </div>
          <details className="mt-3">
            <summary className="inline-flex h-8 cursor-pointer list-none items-center gap-1 rounded-full border border-sand-dark bg-white px-3 text-[0.68rem] font-semibold text-ink-soft [&::-webkit-details-marker]:hidden">
              <Plus className="h-3 w-3" /> Layanan baru
            </summary>
            <form action={saveServiceAction} className="mt-3 grid gap-2 rounded-2xl bg-sand/25 p-3 sm:grid-cols-2">
              <input name="name" placeholder="Nama layanan" required className="field sm:col-span-2" />
              <select name="category" className="field">
                <option value="grooming">Grooming</option>
                <option value="klinik">Klinik</option>
                <option value="vaksin">Vaksinasi</option>
              </select>
              <input name="price" type="number" min={0} placeholder="Harga" required className="field" />
              <input name="duration_minutes" type="number" min={15} defaultValue={60} placeholder="Durasi (menit)" required className="field" />
              <div className="flex flex-wrap gap-2 sm:col-span-2">
                {SPECIES.filter((species) => ["kucing", "anjing", "hewan_kecil"].includes(species.value)).map((species) => (
                  <label key={species.value} className="flex items-center gap-1 text-[0.65rem] text-ink-soft">
                    <input type="checkbox" name="species" value={species.value} defaultChecked className="h-3.5 w-3.5 accent-[#255c43]" />
                    {species.label}
                  </label>
                ))}
              </div>
              <textarea name="description" placeholder="Deskripsi singkat" className="field min-h-14 sm:col-span-2" />
              <Button type="submit" size="sm" className="sm:col-span-2">Tambah layanan</Button>
            </form>
          </details>

          <div className="mt-3 space-y-2">
            {services.map((service) => (
              <div key={service.id} className="rounded-xl border border-sand-dark/40 bg-white/40 px-3 py-2.5">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <p className="text-[0.76rem] font-semibold text-ink">{service.name}</p>
                    <p className="text-[0.62rem] text-ink-soft/55">{formatIDR(service.price)} · {service.duration_minutes} menit · {service.category}</p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Badge tone={service.is_active ? "sage" : "neutral"}>{service.is_active ? "Aktif" : "Off"}</Badge>
                    <form action={toggleServiceAction}>
                      <input type="hidden" name="id" value={service.id} />
                      <input type="hidden" name="active" value={service.is_active ? "0" : "1"} />
                      <button type="submit" className="text-[0.6rem] font-semibold text-ink-soft underline">
                        {service.is_active ? "Nonaktifkan" : "Aktifkan"}
                      </button>
                    </form>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-[1.75rem] border border-sand-dark/50 bg-cream-soft p-5">
          <h2 className="flex items-center gap-2 text-xl">
            <Stethoscope className="h-4 w-4 text-moss" /> Staf
          </h2>
          <details className="mt-3">
            <summary className="inline-flex h-8 cursor-pointer list-none items-center gap-1 rounded-full border border-sand-dark bg-white px-3 text-[0.68rem] font-semibold text-ink-soft [&::-webkit-details-marker]:hidden">
              <Plus className="h-3 w-3" /> Staf baru
            </summary>
            <form action={saveStaffAction} className="mt-3 grid gap-2 rounded-2xl bg-sand/25 p-3">
              <input name="name" placeholder="Nama staf" required className="field" />
              <input name="role_title" placeholder="Jabatan (Groomer, Dokter…)" required className="field" />
              <textarea name="bio" placeholder="Bio singkat" className="field min-h-14" />
              <Button type="submit" size="sm">Tambah staf</Button>
            </form>
          </details>
          <div className="mt-3 space-y-2">
            {staff.map((person) => (
              <div key={person.id} className="flex items-start justify-between gap-2 rounded-xl border border-sand-dark/40 bg-white/40 px-3 py-2.5">
                <div>
                  <p className="text-[0.76rem] font-semibold text-ink">{person.name}</p>
                  <p className="text-[0.62rem] text-ink-soft/55">{person.role_title}</p>
                  {person.bio ? <p className="mt-1 text-[0.62rem] leading-relaxed text-ink-soft/65">{person.bio}</p> : null}
                </div>
                <div className="flex flex-col items-end gap-1">
                  <Badge tone={person.is_active ? "sage" : "neutral"}>{person.is_active ? "Aktif" : "Off"}</Badge>
                  <form action={toggleStaffAction}>
                    <input type="hidden" name="id" value={person.id} />
                    <input type="hidden" name="active" value={person.is_active ? "0" : "1"} />
                    <button type="submit" className="text-[0.6rem] font-semibold text-ink-soft underline">
                      {person.is_active ? "Nonaktifkan" : "Aktifkan"}
                    </button>
                  </form>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
