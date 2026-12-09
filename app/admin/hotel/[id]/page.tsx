import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  Camera,
  FileHeart,
  Phone,
  Send,
  Syringe,
} from "lucide-react";

import {
  createDailyReportAction,
  updateHotelBookingStatusAction,
} from "@/app/actions/admin-hotel";
import { AdminFlash, readAdminQuery } from "@/components/admin/flash";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PetVisual } from "@/components/ui/pet-visual";
import { requireAdminAccess } from "@/lib/auth";
import { BOOKING_STATUS_META } from "@/lib/constants";
import { getAdminHotelBooking } from "@/lib/data/admin";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { getPrivateDocumentUrl } from "@/lib/storage";
import { formatDate, formatDateTime, formatIDR, todayJakarta } from "@/lib/utils";

export const metadata: Metadata = { title: "Detail reservasi hotel" };
export const dynamic = "force-dynamic";

export default async function AdminHotelDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requireAdminAccess("hotel");
  const { id } = await params;
  const query = await searchParams;
  const flash = readAdminQuery(query);
  const { booking, demo } = await getAdminHotelBooking(id);
  if (!booking) notFound();

  const meta = BOOKING_STATUS_META[booking.status] ?? BOOKING_STATUS_META.pending_payment;
  const reports = booking.reports ?? [];
  const supabase = createSupabaseAdminClient();
  const vaccineUrl =
    !demo && supabase ? await getPrivateDocumentUrl(supabase, booking.vaccine_card_url) : null;

  return (
    <div className="space-y-5">
      <Link href="/admin/hotel" className="inline-flex items-center gap-2 text-[0.75rem] font-semibold text-ink-soft hover:text-moss">
        <ArrowLeft className="h-4 w-4" /> Semua reservasi
      </Link>

      <AdminFlash status={flash.status} error={flash.error} labels={{ "laporan-ditambahkan": "Laporan harian disimpan." }} />

      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="eyebrow mb-2">Reservasi hotel</p>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-3xl">{booking.booking_number}</h1>
            <Badge tone={meta.tone}>{meta.label}</Badge>
            {demo ? <Badge tone="neutral">Demo</Badge> : null}
          </div>
          <p className="mt-1 text-sm text-ink-soft">
            {booking.customer_name ?? "Pelanggan"} · {booking.customer_phone ?? "—"}
          </p>
        </div>
        <p className="text-xl font-bold text-ink">{formatIDR(booking.total)}</p>
      </div>

      <div className="grid gap-4 xl:grid-cols-[1fr_21rem]">
        <div className="space-y-4">
          <div className="rounded-[1.75rem] border border-sand-dark/50 bg-cream-soft p-5">
            <div className="flex flex-col gap-4 sm:flex-row">
              <PetVisual
                name={booking.pet?.name ?? "Tamu"}
                emoji={booking.pet?.species === "anjing" ? "🐶" : "🐱"}
                className="h-24 w-24 shrink-0 rounded-2xl"
                sizes="96px"
              />
              <div className="flex-1">
                <div className="grid gap-2 sm:grid-cols-2">
                  {[
                    { label: "Hewan", value: booking.pet?.name ?? "—" },
                    { label: "Kamar", value: `${booking.room_type?.name ?? "—"} · ${booking.room?.code ?? "—"}` },
                    { label: "Check-in", value: formatDate(booking.check_in) },
                    { label: "Check-out", value: formatDate(booking.check_out) },
                    { label: "Durasi", value: `${booking.nights} malam` },
                    { label: "Deposit", value: formatIDR(booking.deposit_amount) },
                  ].map((item) => (
                    <div key={item.label} className="rounded-xl bg-sand/25 px-3 py-2">
                      <p className="text-[0.55rem] uppercase tracking-wide text-ink-soft/50">{item.label}</p>
                      <p className="mt-0.5 text-[0.72rem] font-semibold text-ink">{item.value}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="mt-4 grid gap-2 sm:grid-cols-2">
              <div className="rounded-xl bg-sand/25 px-3 py-2.5">
                <p className="flex items-center gap-1.5 text-[0.6rem] uppercase tracking-wide text-ink-soft/50">
                  <Phone className="h-3 w-3" /> Kontak darurat
                </p>
                <p className="mt-1 text-[0.72rem] font-semibold text-ink">{booking.emergency_contact?.name ?? "—"}</p>
                <p className="text-[0.66rem] text-ink-soft/65">{booking.emergency_contact?.phone ?? ""}</p>
              </div>
              <div className="rounded-xl bg-sand/25 px-3 py-2.5">
                <p className="flex items-center gap-1.5 text-[0.6rem] uppercase tracking-wide text-ink-soft/50">
                  <FileHeart className="h-3 w-3" /> Kartu vaksin
                </p>
                {booking.vaccine_card_url ? (
                  vaccineUrl ? (
                    <a href={vaccineUrl} target="_blank" rel="noreferrer" className="mt-1 inline-flex items-center gap-1 text-[0.7rem] font-semibold text-moss underline">
                      <Syringe className="h-3 w-3" /> Lihat dokumen
                    </a>
                  ) : (
                    <p className="mt-1 text-[0.7rem] text-ink-soft">Dokumen tersimpan privat.</p>
                  )
                ) : (
                  <p className="mt-1 text-[0.7rem] text-coral-dark">Belum diunggah.</p>
                )}
              </div>
              {booking.notes ? (
                <div className="rounded-xl bg-sand/25 px-3 py-2.5 sm:col-span-2">
                  <p className="text-[0.6rem] uppercase tracking-wide text-ink-soft/50">Catatan</p>
                  <p className="mt-1 text-[0.72rem] leading-relaxed text-ink-soft">{booking.notes}</p>
                </div>
              ) : null}
            </div>

            {booking.addons.length > 0 ? (
              <div className="mt-4 border-t border-sand-dark/40 pt-3">
                <p className="text-[0.65rem] font-semibold uppercase tracking-wide text-ink-soft/55">Add-on</p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {booking.addons.map((addon) => (
                    <span key={addon.name} className="rounded-full bg-sage/50 px-2.5 py-1 text-[0.65rem] text-moss-dark">
                      {addon.name} · {formatIDR(addon.price)}
                    </span>
                  ))}
                </div>
              </div>
            ) : null}
          </div>

          <div className="rounded-[1.75rem] border border-sand-dark/50 bg-cream-soft p-5">
            <div className="flex items-center justify-between">
              <h2 className="text-lg">Laporan harian</h2>
              <Badge tone="outline">{reports.length} laporan</Badge>
            </div>
            <div className="mt-3 space-y-2.5">
              {reports.length === 0 ? (
                <p className="rounded-xl bg-sand/25 px-3 py-5 text-center text-[0.72rem] text-ink-soft">
                  Belum ada laporan. Kirim update pertama setelah check-in.
                </p>
              ) : (
                reports.map((report) => (
                  <div key={report.id} className="rounded-xl border border-sand-dark/40 bg-white/50 p-3">
                    <div className="flex items-center justify-between">
                      <p className="text-[0.72rem] font-semibold text-ink">{formatDate(report.report_date)}</p>
                      <span className="text-[0.6rem] text-ink-soft/50">{formatDateTime(report.created_at)}</span>
                    </div>
                    <p className="mt-1 text-[0.7rem] leading-relaxed text-ink-soft">{report.note}</p>
                    {report.photo_url ? (
                      <img src={report.photo_url} alt="Laporan harian" className="mt-2 max-h-40 rounded-lg object-cover" />
                    ) : null}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        <aside className="h-fit space-y-4 xl:sticky xl:top-6">
          <form action={updateHotelBookingStatusAction} className="rounded-[1.75rem] border border-sand-dark/50 bg-cream-soft p-5">
            <h2 className="text-lg">Update status</h2>
            <input type="hidden" name="id" value={booking.id} />
            <div className="mt-3 space-y-3">
              <select name="status" defaultValue={booking.status} className="field">
                <option value="pending_payment">Menunggu deposit</option>
                <option value="confirmed">Terkonfirmasi</option>
                <option value="checked_in">Check-in</option>
                <option value="checked_out">Check-out</option>
                <option value="cancelled">Dibatalkan</option>
              </select>
              <Button type="submit" className="w-full">Simpan status</Button>
            </div>
          </form>

          <form action={createDailyReportAction} className="rounded-[1.75rem] border border-sand-dark/50 bg-cream-soft p-5">
            <h2 className="flex items-center gap-2 text-lg">
              <Camera className="h-4 w-4 text-moss" /> Kirim laporan
            </h2>
            <input type="hidden" name="booking_id" value={booking.id} />
            <div className="mt-3 space-y-2.5">
              <div>
                <label className="field-label">Tanggal</label>
                <input type="date" name="report_date" defaultValue={todayJakarta()} className="field" required />
              </div>
              <div>
                <label className="field-label">Catatan kondisi</label>
                <textarea name="note" required className="field min-h-24 resize-y" placeholder="Makan, aktivitas, kondisi kesehatan, momen lucu…" />
              </div>
              <div>
                <label className="field-label">Foto (opsional)</label>
                <input type="file" name="photo" accept="image/*" className="field text-[0.7rem]" />
              </div>
              <Button type="submit" className="w-full">
                <Send className="h-4 w-4" /> Kirim laporan
              </Button>
            </div>
          </form>
        </aside>
      </div>
    </div>
  );
}
