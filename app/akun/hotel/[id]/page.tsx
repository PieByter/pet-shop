import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  CalendarHeart,
  CheckCircle2,
  FileHeart,
  Hotel,
  Phone,
  ShieldCheck,
  Sparkles,
  Syringe,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { PetVisual } from "@/components/ui/pet-visual";
import { requireUser } from "@/lib/auth";
import { BOOKING_STATUS_META } from "@/lib/constants";
import { getHotelBookingForUser } from "@/lib/data/account";
import { formatDate, formatDateTime, formatIDR } from "@/lib/utils";

export const metadata: Metadata = { title: "Detail reservasi hotel" };
export const dynamic = "force-dynamic";

export default async function HotelBookingDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { id } = await params;
  const query = await searchParams;
  const { user } = await requireUser(`/akun/hotel/${id}`);
  const data = await getHotelBookingForUser(user.id, id);
  if (!data) notFound();

  const { booking, reports } = data;
  const status = BOOKING_STATUS_META[booking.status] ?? BOOKING_STATUS_META.pending_payment;
  const paid = query.bayar === "1";

  return (
    <div className="space-y-5">
      <Link href="/akun/hotel" className="inline-flex items-center gap-2 text-[0.78rem] font-semibold text-ink-soft hover:text-moss">
        <ArrowLeft className="h-4 w-4" /> Semua reservasi
      </Link>

      {paid ? (
        <div className="flex items-start gap-2 rounded-2xl bg-sage/70 px-4 py-3 text-[0.78rem] font-medium text-moss-dark">
          <CheckCircle2 className="mt-0.5 h-4 w-4" />
          Deposit diterima. Reservasi dikonfirmasi — sampai jumpa saat check-in!
        </div>
      ) : null}

      <div className="rounded-[2rem] border border-sand-dark/50 bg-cream-soft p-5 md:p-7">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="eyebrow mb-2">Reservasi hotel</p>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-3xl">{booking.booking_number}</h1>
              <Badge tone={status.tone}>{status.label}</Badge>
            </div>
            <p className="mt-1.5 text-sm text-ink-soft">
              Dibuat {formatDateTime(booking.created_at)} · {booking.nights} malam
            </p>
          </div>
          {booking.status === "pending_payment" ? (
            <ButtonLink href={`/pembayaran/${booking.booking_number}`} size="md">
              Bayar deposit {formatIDR(booking.deposit_amount)}
            </ButtonLink>
          ) : null}
        </div>

        <div className="mt-6 grid gap-4 md:grid-cols-[1.1fr_0.9fr]">
          <div className="flex gap-4 rounded-2xl bg-sand/30 p-4">
            <PetVisual
              name={booking.room_type?.name ?? "Pet Hotel"}
              emoji={booking.pet?.species === "anjing" ? "🐶" : "🐱"}
              imageUrl={booking.room_type?.image_url}
              className="h-24 w-24 shrink-0 rounded-2xl"
              sizes="96px"
            />
            <div>
              <h2 className="text-xl">{booking.room_type?.name ?? "Pet Hotel"}</h2>
              <p className="mt-1 text-[0.75rem] text-ink-soft">
                {booking.room_type?.size_label ?? "Kamar nyaman"} · {booking.room?.code ?? "Kamar dipilih saat check-in"}
              </p>
              <p className="mt-2 flex items-center gap-1.5 text-[0.75rem] font-medium text-ink-soft">
                <CalendarHeart className="h-3.5 w-3.5 text-moss" />
                {formatDate(booking.check_in)} → {formatDate(booking.check_out)}
              </p>
              <p className="mt-1 text-[0.72rem] text-ink-soft/70">
                Untuk {booking.pet?.name ?? "hewanmu"}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div className="rounded-2xl border border-sand-dark/40 bg-white/50 px-3 py-3">
              <p className="text-[0.6rem] uppercase tracking-wide text-ink-soft/50">Total</p>
              <p className="mt-0.5 text-sm font-bold text-ink">{formatIDR(booking.total)}</p>
            </div>
            <div className="rounded-2xl border border-sand-dark/40 bg-white/50 px-3 py-3">
              <p className="text-[0.6rem] uppercase tracking-wide text-ink-soft/50">Deposit</p>
              <p className="mt-0.5 text-sm font-bold text-ink">{formatIDR(booking.deposit_amount)}</p>
            </div>
            <div className="rounded-2xl border border-sand-dark/40 bg-white/50 px-3 py-3">
              <p className="text-[0.6rem] uppercase tracking-wide text-ink-soft/50">Kartu vaksin</p>
              <p className="mt-0.5 flex items-center gap-1 text-[0.72rem] font-semibold text-ink">
                <Syringe className="h-3 w-3 text-moss" />
                {booking.vaccine_card_url ? "Terunggah" : "Belum ada"}
              </p>
            </div>
            <div className="rounded-2xl border border-sand-dark/40 bg-white/50 px-3 py-3">
              <p className="text-[0.6rem] uppercase tracking-wide text-ink-soft/50">Kamar</p>
              <p className="mt-0.5 flex items-center gap-1 text-[0.72rem] font-semibold text-ink">
                <Hotel className="h-3 w-3 text-moss" />
                {booking.room?.code ?? "—"}
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-[1fr_0.65fr]">
        <div className="space-y-4">
          <div className="rounded-[1.75rem] border border-sand-dark/50 bg-cream-soft p-5">
            <div className="flex items-center justify-between">
              <h2 className="text-xl">Laporan harian</h2>
              <Badge tone="sage">{reports.length} laporan</Badge>
            </div>
            <p className="mt-1 text-[0.72rem] text-ink-soft/65">
              Staf hotel mengirim catatan dan foto kondisi hewan setiap hari.
            </p>

            {reports.length === 0 ? (
              <div className="mt-4 flex items-center gap-3 rounded-2xl bg-sand/30 px-4 py-5">
                <span className="text-3xl">📷</span>
                <div>
                  <p className="text-sm font-semibold text-ink">Belum ada laporan</p>
                  <p className="mt-0.5 text-[0.7rem] text-ink-soft/70">
                    Laporan akan muncul setelah check-in dan staf mengirim update pertama.
                  </p>
                </div>
              </div>
            ) : (
              <div className="mt-4 space-y-3">
                {reports.map((report) => (
                  <article key={report.id} className="rounded-2xl border border-sand-dark/40 bg-white/50 p-4">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-[0.75rem] font-semibold text-ink">{formatDate(report.report_date)}</p>
                      <span className="text-[0.62rem] text-ink-soft/50">
                        {formatDateTime(report.created_at)}
                      </span>
                    </div>
                    <p className="mt-2 text-[0.78rem] leading-relaxed text-ink-soft">{report.note}</p>
                    {report.photo_url ? (
                      <img
                        src={report.photo_url}
                        alt={`Laporan ${booking.pet?.name ?? "hewan"} ${formatDate(report.report_date)}`}
                        className="mt-3 max-h-72 w-full rounded-xl object-cover"
                      />
                    ) : null}
                  </article>
                ))}
              </div>
            )}
          </div>

          {booking.addons.length > 0 ? (
            <div className="rounded-[1.75rem] border border-sand-dark/50 bg-cream-soft p-5">
              <h2 className="text-xl">Add-on</h2>
              <div className="mt-3 space-y-2">
                {booking.addons.map((addon) => (
                  <div key={addon.name} className="flex justify-between text-[0.78rem]">
                    <span className="text-ink-soft">
                      {addon.name} {addon.qty && addon.qty > 1 ? `× ${addon.qty}` : ""}
                    </span>
                    <span className="font-semibold text-ink">{formatIDR(addon.price)}</span>
                  </div>
                ))}
              </div>
            </div>
          ) : null}
        </div>

        <aside className="space-y-4">
          <div className="rounded-[1.75rem] border border-sand-dark/50 bg-cream-soft p-5">
            <h2 className="text-lg">Kontak darurat</h2>
            <p className="mt-2 flex items-center gap-1.5 text-[0.78rem] text-ink-soft">
              <Phone className="h-3.5 w-3.5 text-moss" />
              {booking.emergency_contact?.name ?? "—"}
            </p>
            <p className="mt-1 text-[0.72rem] text-ink-soft/65">{booking.emergency_contact?.phone ?? ""}</p>
            {booking.notes ? (
              <p className="mt-3 rounded-xl bg-sand/35 px-3 py-2 text-[0.7rem] leading-relaxed text-ink-soft">
                Catatan: {booking.notes}
              </p>
            ) : null}
          </div>

          <div className="rounded-[1.75rem] border border-moss/20 bg-sage/40 p-5">
            <p className="flex items-center gap-2 text-sm font-semibold text-moss-dark">
              <ShieldCheck className="h-4 w-4" /> Sebelum check-in
            </p>
            <ul className="mt-2.5 space-y-1.5 text-[0.72rem] text-ink-soft">
              <li className="flex gap-1.5"><FileHeart className="mt-0.5 h-3.5 w-3.5 shrink-0 text-moss" /> Bawa kartu vaksin asli</li>
              <li className="flex gap-1.5"><Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-moss" /> Paket makanan & obat berlabel</li>
              <li className="flex gap-1.5"><Syringe className="mt-0.5 h-3.5 w-3.5 shrink-0 text-moss" /> Informasikan alergi/kondisi khusus</li>
            </ul>
          </div>

          <div className="rounded-[1.75rem] border border-sand-dark/45 bg-cream-soft p-5">
            <p className="text-sm font-semibold text-ink">Butuh perubahan jadwal?</p>
            <p className="mt-1 text-[0.7rem] leading-relaxed text-ink-soft/70">
              Hubungi tim hotel kami minimal 24 jam sebelum check-in.
            </p>
            <a
              href="https://wa.me/6281234567890"
              target="_blank"
              rel="noreferrer"
              className="mt-2 inline-flex text-[0.72rem] font-semibold text-moss underline"
            >
              Chat WhatsApp →
            </a>
          </div>
        </aside>
      </div>
    </div>
  );
}
