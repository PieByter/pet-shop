import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Check, ChefHat, Clock3 } from "lucide-react";

import { updateCafeOrderStatusAction } from "@/app/actions/admin-cafe";
import { RealtimeRefresh } from "@/components/admin/realtime-refresh";
import { AdminFlash, readAdminQuery } from "@/components/admin/flash";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { requireAdminAccess } from "@/lib/auth";
import { CAFE_ORDER_STATUS_META } from "@/lib/constants";
import { getAdminCafeData } from "@/lib/data/admin";
import { cn, formatIDR, formatTime } from "@/lib/utils";

export const metadata: Metadata = { title: "Antrean dapur" };
export const dynamic = "force-dynamic";

const nextStatus: Record<string, string | null> = {
  pending: "preparing",
  preparing: "ready",
  ready: "served",
  served: "paid",
};

export default async function AdminKitchenPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requireAdminAccess("cafe");
  const query = await searchParams;
  const flash = readAdminQuery(query);
  const { orders } = await getAdminCafeData();
  const active = orders.filter((order) => ["pending", "preparing", "ready"].includes(order.status));
  const done = orders.filter((order) => ["served", "paid"].includes(order.status)).slice(0, 6);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link href="/admin/kafe" className="inline-flex items-center gap-2 text-[0.75rem] font-semibold text-ink-soft hover:text-moss">
          <ArrowLeft className="h-4 w-4" /> Kembali ke cafe
        </Link>
        <RealtimeRefresh tables={["cafe_orders", "cafe_order_items"]} intervalSeconds={15} />
      </div>

      <div>
        <p className="eyebrow mb-2">Dapur & barista</p>
        <h1 className="text-3xl">Antrean pesanan</h1>
        <p className="mt-1 text-sm text-ink-soft">
          Pesanan dari QR meja muncul di sini. Tandai Diproses, Siap, lalu Sajikan.
        </p>
      </div>

      <AdminFlash status={flash.status} error={flash.error} />

      {active.length === 0 ? (
        <div className="rounded-[2rem] border border-dashed border-sand-dark bg-cream-soft px-6 py-16 text-center">
          <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-sand/50">
            <ChefHat className="h-7 w-7 text-moss/50" />
          </span>
          <h2 className="mt-3 text-xl">Antrean bersih</h2>
          <p className="mt-1 text-[0.75rem] text-ink-soft/60">Belum ada pesanan baru dari meja.</p>
        </div>
      ) : (
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {active.map((order) => {
            const meta = CAFE_ORDER_STATUS_META[order.status] ?? CAFE_ORDER_STATUS_META.pending;
            const next = nextStatus[order.status];
            return (
              <article key={order.id} className={cn("rounded-[1.75rem] border bg-cream-soft p-4", order.status === "pending" ? "border-gold/60" : order.status === "ready" ? "border-moss/40" : "border-sand-dark/50")}>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-[0.65rem] font-bold uppercase tracking-[0.14em] text-moss">
                      Meja {order.table?.code ?? order.table_code ?? "—"}
                    </p>
                    <h2 className="mt-0.5 font-mono text-[0.82rem] font-semibold text-ink">{order.order_number}</h2>
                    <p className="mt-0.5 flex items-center gap-1 text-[0.62rem] text-ink-soft/55">
                      <Clock3 className="h-3 w-3" /> {formatTime(new Date(order.created_at).toLocaleTimeString("en-GB", { timeZone: "Asia/Jakarta" })).replace(".", ":")} WIB
                    </p>
                  </div>
                  <Badge tone={meta.tone}>{meta.label}</Badge>
                </div>

                <div className="mt-3 space-y-1.5 rounded-xl bg-white/60 p-3">
                  {order.items?.map((item, index) => (
                    <div key={`${item.name}-${index}`} className="flex justify-between gap-2 text-[0.72rem]">
                      <span className="text-ink">{item.quantity}× {item.name}</span>
                      <span className="font-semibold text-ink-soft">{formatIDR(item.price * item.quantity)}</span>
                    </div>
                  ))}
                  <div className="flex justify-between border-t border-sand-dark/40 pt-1.5 text-[0.76rem] font-bold text-ink">
                    <span>Total</span>
                    <span>{formatIDR(order.subtotal)}</span>
                  </div>
                </div>

                {order.notes ? (
                  <p className="mt-2 rounded-lg bg-gold-light/60 px-2.5 py-2 text-[0.65rem] text-ink-soft">
                    Catatan: {order.notes}
                  </p>
                ) : null}

                {next ? (
                  <form action={updateCafeOrderStatusAction} className="mt-3">
                    <input type="hidden" name="id" value={order.id} />
                    <input type="hidden" name="status" value={next} />
                    <Button type="submit" size="sm" className="w-full">
                      <Check className="h-3.5 w-3.5" />
                      {next === "preparing"
                        ? "Mulai diproses"
                        : next === "ready"
                          ? "Tandai siap"
                          : next === "served"
                            ? "Sudah disajikan"
                            : "Tandai lunas"}
                    </Button>
                  </form>
                ) : null}
              </article>
            );
          })}
        </div>
      )}

      {done.length > 0 ? (
        <section className="rounded-[1.75rem] border border-sand-dark/50 bg-cream-soft p-5">
          <h2 className="text-lg">Baru selesai</h2>
          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            {done.map((order) => (
              <div key={order.id} className="flex items-center justify-between rounded-xl bg-sand/25 px-3 py-2 text-[0.7rem]">
                <span className="font-mono text-ink">{order.order_number} · {order.table?.code}</span>
                <span className="text-ink-soft">{formatIDR(order.subtotal)}</span>
              </div>
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
