import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Check, Coffee, ReceiptText } from "lucide-react";

import { AutoRefresh } from "@/components/cafe/auto-refresh";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { CAFE_ORDER_STATUS_META } from "@/lib/constants";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { cn, formatDateTime, formatIDR } from "@/lib/utils";

export const metadata: Metadata = { title: "Status pesanan cafe" };
export const dynamic = "force-dynamic";

const steps = ["pending", "preparing", "ready", "served", "paid"];
const stepLabels = ["Diterima", "Diproses", "Siap", "Disajikan", "Lunas"];

export default async function CafeOrderStatusPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  const supabase = createSupabaseAdminClient();
  if (!supabase) notFound();

  const { data: order } = await supabase
    .from("cafe_orders")
    .select("*, table:cafe_tables(code, name)")
    .eq("access_token", token)
    .maybeSingle();

  if (!order) notFound();

  const { data: items } = await supabase
    .from("cafe_order_items")
    .select("*")
    .eq("order_id", order.id);

  const status = CAFE_ORDER_STATUS_META[order.status] ?? CAFE_ORDER_STATUS_META.pending;
  const cancelled = order.status === "cancelled";
  const currentStep = steps.indexOf(order.status as string);

  return (
    <section className="container-page py-10 md:py-16">
      <div className="mx-auto max-w-2xl">
        <div className="flex items-center justify-between">
          <Link href={`/kafe/meja/${order.table?.code ?? "M01"}`} className="inline-flex items-center gap-2 text-[0.76rem] font-semibold text-ink-soft hover:text-moss">
            <ArrowLeft className="h-4 w-4" /> Pesan lagi
          </Link>
          <AutoRefresh seconds={15} />
        </div>

        <div className="mt-5 overflow-hidden rounded-[2rem] border border-sand-dark/50 bg-cream-soft shadow-card">
          <div className="relative bg-moss px-6 py-7 text-cream-soft md:px-8">
            <div className="paw-pattern pointer-events-none absolute inset-0 opacity-10" />
            <div className="relative flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="text-[0.65rem] font-bold uppercase tracking-[0.18em] text-gold">
                  Pesanan meja {order.table?.code}
                </p>
                <h1 className="mt-2 text-2xl text-cream-soft">{order.order_number}</h1>
                <p className="mt-1 text-[0.72rem] text-cream-soft/60">{formatDateTime(order.created_at)}</p>
              </div>
              <Badge tone={status.tone} className="border-transparent">{status.label}</Badge>
            </div>
          </div>

          <div className="p-6 md:p-8">
            {cancelled ? (
              <div className="rounded-2xl bg-coral-light px-4 py-4 text-sm text-coral-dark">
                Pesanan ini dibatalkan. Silakan hubungi staf cafe jika ada pertanyaan.
              </div>
            ) : (
              <div className="flex">
                {steps.map((step, index) => {
                  const done = currentStep >= index;
                  return (
                    <div key={step} className="flex flex-1 flex-col items-center text-center last:flex-none">
                      <div className="flex w-full items-center">
                        <span
                          className={cn(
                            "grid h-8 w-8 shrink-0 place-items-center rounded-full border-2",
                            done ? "border-moss bg-moss text-cream-soft" : "border-sand-dark text-ink-soft/40",
                          )}
                        >
                          {done ? <Check className="h-4 w-4" /> : <span className="text-[0.65rem]">{index + 1}</span>}
                        </span>
                        {index < steps.length - 1 ? (
                          <span className={cn("mx-1 h-0.5 flex-1", currentStep > index ? "bg-moss" : "bg-sand-dark/50")} />
                        ) : null}
                      </div>
                      <p className={cn("mt-2 text-[0.6rem] font-medium sm:text-[0.66rem]", done ? "text-ink" : "text-ink-soft/40")}>
                        {stepLabels[index]}
                      </p>
                    </div>
                  );
                })}
              </div>
            )}

            <div className="mt-6 rounded-2xl border border-sand-dark/45 bg-white/50 p-4">
              <p className="flex items-center gap-2 text-sm font-semibold text-ink">
                <ReceiptText className="h-4 w-4 text-moss" /> Rincian pesanan
              </p>
              <div className="mt-3 space-y-2">
                {items?.map((item) => (
                  <div key={item.id} className="flex justify-between text-[0.78rem]">
                    <div>
                      <p className="text-ink">{item.name}</p>
                      <p className="text-[0.62rem] text-ink-soft/55">{item.quantity}× {formatIDR(item.price)}</p>
                    </div>
                    <p className="font-semibold text-ink">{formatIDR(Number(item.price) * Number(item.quantity))}</p>
                  </div>
                ))}
                <div className="flex justify-between border-t border-sand-dark/40 pt-2.5">
                  <span className="text-sm font-semibold text-ink">Total</span>
                  <span className="text-lg font-bold text-ink">{formatIDR(order.subtotal)}</span>
                </div>
              </div>
              {order.notes ? (
                <p className="mt-3 rounded-xl bg-sand/30 px-3 py-2 text-[0.68rem] text-ink-soft">
                  Catatan: {order.notes}
                </p>
              ) : null}
            </div>

            <div className="mt-4 flex items-center justify-between gap-3 rounded-2xl bg-sand/25 px-4 py-3">
              <div>
                <p className="text-[0.72rem] font-semibold text-ink">{order.customer_name}</p>
                <p className="text-[0.62rem] text-ink-soft/55">{order.table?.name}</p>
              </div>
              <Coffee className="h-5 w-5 text-moss/40" />
            </div>

            <p className="mt-4 text-center text-[0.65rem] text-ink-soft/50">
              Status diperbarui otomatis oleh dapur. Pembayaran dilakukan di kasir.
            </p>
          </div>
        </div>

        <div className="mt-4 flex justify-center">
          <ButtonLink href="/kafe" variant="secondary" size="sm">
            Kembali ke halaman cafe
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}
