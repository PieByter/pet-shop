import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import {
  ArrowLeft,
  Check,
  Clock3,
  CreditCard,
  ExternalLink,
  LockKeyhole,
  RefreshCw,
  ShieldCheck,
  Sparkles,
} from "lucide-react";

import { refreshPaymentAction, retrySnapAction, simulatePaymentAction } from "@/app/actions/payments";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { getAuthContext } from "@/lib/auth";
import { PAYMENT_STATUS_META } from "@/lib/constants";
import { getPaymentPageData } from "@/lib/data/account";
import { isDemoPayment, MIDTRANS_SERVER_KEY } from "@/lib/env";
import { formatDateTime, formatIDR } from "@/lib/utils";

export const metadata: Metadata = { title: "Pembayaran" };
export const dynamic = "force-dynamic";

type Props = {
  params: Promise<{ reference: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function PaymentPage({ params, searchParams }: Props) {
  const { reference } = await params;
  const query = await searchParams;
  const auth = await getAuthContext();

  if (!auth.user) {
    redirect(`/masuk?next=${encodeURIComponent(`/pembayaran/${reference}`)}`);
  }

  const data = await getPaymentPageData(auth.user.id, reference);
  if (!data) notFound();

  const { payment } = data;
  const statusMeta = PAYMENT_STATUS_META[payment.status] ?? PAYMENT_STATUS_META.pending;
  const demo = isDemoPayment();
  const paid = payment.status === "paid";
  const pending = payment.status === "pending";
  const failed = ["failed", "expired"].includes(payment.status);
  const errorMessage =
    typeof query.error === "string"
      ? query.error === "snap"
        ? "Gagal membuat sesi pembayaran Midtrans. Coba lagi atau hubungi kami."
        : "Pembayaran belum bisa diproses."
      : null;

  return (
    <section className="container-page py-10 md:py-16">
      <div className="mx-auto max-w-3xl">
        <Link href={data.backHref} className="inline-flex items-center gap-2 text-sm font-semibold text-ink-soft hover:text-moss">
          <ArrowLeft className="h-4 w-4" /> {data.backLabel}
        </Link>

        <div className="mt-6 overflow-hidden rounded-[2rem] border border-sand-dark/50 bg-cream-soft shadow-card">
          <div className="relative overflow-hidden bg-moss px-6 py-8 text-cream-soft md:px-9">
            <div className="paw-pattern pointer-events-none absolute inset-0 opacity-10" />
            <div className="relative flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <p className="text-[0.68rem] font-bold uppercase tracking-[0.2em] text-gold">
                  {paid ? "Pembayaran berhasil" : failed ? "Pembayaran gagal" : "Selesaikan pembayaran"}
                </p>
                <h1 className="mt-2 text-2xl text-cream-soft md:text-3xl">{data.title}</h1>
                <p className="mt-1 text-[0.78rem] text-cream-soft/65">{data.subtitle}</p>
              </div>
              <Badge tone={statusMeta.tone} className="w-fit border-transparent">
                {statusMeta.label}
              </Badge>
            </div>

            <div className="relative mt-6 flex items-end justify-between gap-4">
              <div>
                <p className="text-[0.66rem] uppercase tracking-wide text-cream-soft/55">Total pembayaran</p>
                <p className="mt-1 text-[2.1rem] font-bold leading-none tracking-tight text-cream-soft">
                  {formatIDR(payment.amount)}
                </p>
              </div>
              <div className="text-right text-[0.68rem] text-cream-soft/55">
                <p>No. referensi</p>
                <p className="mt-1 font-mono text-[0.75rem] font-semibold text-cream-soft/85">{payment.reference_number}</p>
              </div>
            </div>
          </div>

          <div className="p-6 md:p-9">
            {paid ? (
              <div className="text-center">
                <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-sage text-moss">
                  <Check className="h-8 w-8" />
                </span>
                <h2 className="mt-4 text-2xl">Terima kasih!</h2>
                <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-ink-soft">
                  Pembayaran sebesar <strong>{formatIDR(payment.amount)}</strong> sudah kami terima
                  pada {formatDateTime(payment.paid_at)}. Detail lengkap bisa dilihat di halaman akun.
                </p>
                <Link
                  href={data.backHref}
                  className="mt-6 inline-flex h-11 items-center justify-center rounded-full bg-moss px-6 text-sm font-semibold text-cream-soft transition hover:bg-moss-dark"
                >
                  {data.backLabel}
                </Link>
              </div>
            ) : failed ? (
              <div className="text-center">
                <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-coral-light text-coral-dark">
                  <Clock3 className="h-7 w-7" />
                </span>
                <h2 className="mt-4 text-2xl">Waktu pembayaran berakhir</h2>
                <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-ink-soft">
                  Status pembayaran: <strong>{statusMeta.label}</strong>. Silakan buat pesanan baru
                  atau hubungi tim kami jika kamu butuh bantuan.
                </p>
                <Link
                  href={data.backHref}
                  className="mt-6 inline-flex h-11 items-center justify-center rounded-full bg-moss px-6 text-sm font-semibold text-cream-soft transition hover:bg-moss-dark"
                >
                  Kembali
                </Link>
              </div>
            ) : pending ? (
              <div className="grid gap-6 md:grid-cols-[1fr_auto] md:items-center">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="grid h-8 w-8 place-items-center rounded-full bg-gold-light text-gold">
                      <Clock3 className="h-4 w-4" />
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-ink">Menunggu pembayaran</p>
                      <p className="text-[0.7rem] text-ink-soft/65">
                        Dibuat {formatDateTime(payment.created_at)}
                      </p>
                    </div>
                  </div>

                  <div className="mt-5 rounded-2xl border border-sand-dark/50 bg-white/60 p-4">
                    <p className="flex items-center gap-2 text-[0.76rem] font-semibold text-ink">
                      <CreditCard className="h-4 w-4 text-moss" />
                      {payment.method ?? "Metode pembayaran"}
                    </p>

                    {demo ? (
                      <>
                        <p className="mt-2 text-[0.75rem] leading-relaxed text-ink-soft">
                          Mode demo aktif karena <code className="rounded bg-sand px-1 py-0.5 text-[0.68rem]">MIDTRANS_SERVER_KEY</code>{" "}
                          belum diisi. Kamu bisa mensimulasikan pembayaran berhasil untuk mencoba
                          seluruh alur.
                        </p>
                        <div className="mt-4 flex flex-wrap gap-2">
                          <form action={simulatePaymentAction}>
                            <input type="hidden" name="reference" value={payment.reference_number} />
                            <Button type="submit" size="md" variant="primary">
                              <Sparkles className="h-4 w-4" /> Simulasikan pembayaran berhasil
                            </Button>
                          </form>
                          <form action={refreshPaymentAction}>
                            <input type="hidden" name="reference" value={payment.reference_number} />
                            <Button type="submit" size="md" variant="secondary">
                              <RefreshCw className="h-4 w-4" /> Cek status
                            </Button>
                          </form>
                        </div>
                      </>
                    ) : payment.snap_url ? (
                      <>
                        <p className="mt-2 text-[0.75rem] leading-relaxed text-ink-soft">
                          Lanjutkan ke halaman pembayaran aman Midtrans. Setelah selesai, kamu akan
                          diarahkan kembali ke Pawnesia dan status akan diperbarui otomatis.
                        </p>
                        <div className="mt-4 flex flex-wrap gap-2">
                          <a
                            href={payment.snap_url}
                            className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-moss px-5 text-sm font-semibold text-cream-soft transition hover:bg-moss-dark"
                          >
                            <LockKeyhole className="h-4 w-4" /> Bayar sekarang
                            <ExternalLink className="h-3.5 w-3.5" />
                          </a>
                          <form action={refreshPaymentAction}>
                            <input type="hidden" name="reference" value={payment.reference_number} />
                            <Button type="submit" size="md" variant="secondary">
                              <RefreshCw className="h-4 w-4" /> Saya sudah bayar
                            </Button>
                          </form>
                        </div>
                      </>
                    ) : (
                      <>
                        <p className="mt-2 text-[0.75rem] leading-relaxed text-ink-soft">
                          Sesi pembayaran Midtrans belum tersedia. Coba buat ulang sesi pembayaran.
                        </p>
                        <form action={retrySnapAction} className="mt-4">
                          <input type="hidden" name="reference" value={payment.reference_number} />
                          <Button type="submit" size="md">
                            <CreditCard className="h-4 w-4" /> Buat sesi pembayaran
                          </Button>
                        </form>
                      </>
                    )}
                  </div>

                  {errorMessage ? (
                    <p className="mt-3 rounded-xl bg-coral-light px-3 py-2 text-[0.72rem] font-medium text-coral-dark">
                      {errorMessage}
                    </p>
                  ) : null}

                  <p className="mt-4 flex items-start gap-1.5 text-[0.68rem] leading-relaxed text-ink-soft/60">
                    <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                    Jangan bagikan halaman ini. Pembayaran diverifikasi otomatis melalui webhook
                    {MIDTRANS_SERVER_KEY ? " Midtrans" : " (mode demo)"}.
                  </p>
                </div>

                <div className="rounded-2xl bg-sand/30 p-5 text-center md:w-44">
                  <p className="text-[0.66rem] uppercase tracking-wide text-ink-soft/60">Metode</p>
                  <p className="mt-1.5 text-sm font-semibold text-ink">{payment.method ?? "—"}</p>
                  <div className="my-3 h-px bg-sand-dark/50" />
                  <p className="text-[0.66rem] uppercase tracking-wide text-ink-soft/60">Berlaku sampai</p>
                  <p className="mt-1.5 text-sm font-semibold text-ink">24 jam</p>
                </div>
              </div>
            ) : null}
          </div>
        </div>

        <div className="mt-5 grid gap-3 sm:grid-cols-3">
          {[
            { icon: ShieldCheck, title: "Aman", text: "Terenkripsi & terverifikasi" },
            { icon: Clock3, title: "Otomatis", text: "Status diperbarui real-time" },
            { icon: CreditCard, title: "Fleksibel", text: "VA, QRIS, e-wallet, kartu" },
          ].map((item) => (
            <div key={item.title} className="rounded-2xl border border-sand-dark/40 bg-cream-soft px-4 py-3 text-center">
              <item.icon className="mx-auto h-4 w-4 text-moss" />
              <p className="mt-1.5 text-[0.72rem] font-semibold text-ink">{item.title}</p>
              <p className="text-[0.62rem] text-ink-soft/65">{item.text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
