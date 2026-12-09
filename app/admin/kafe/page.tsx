import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, CalendarHeart, Coffee, Plus, Users } from "lucide-react";

import { saveMenuItemAction, toggleMenuItemAction, updateCafeReservationAction } from "@/app/actions/admin-cafe";
import { AdminFlash, readAdminQuery } from "@/components/admin/flash";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { requireAdminAccess } from "@/lib/auth";
import { getAdminCafeData } from "@/lib/data/admin";
import { formatDate, formatIDR, formatTime } from "@/lib/utils";

export const metadata: Metadata = { title: "Pet cafe" };
export const dynamic = "force-dynamic";

const reservationStatus: Record<string, { label: string; tone: "gold" | "sage" | "sky" | "coral" | "neutral" }> = {
  pending: { label: "Menunggu", tone: "gold" },
  confirmed: { label: "Terkonfirmasi", tone: "sage" },
  checked_in: { label: "Check-in", tone: "sky" },
  completed: { label: "Selesai", tone: "neutral" },
  cancelled: { label: "Batal", tone: "coral" },
};

function MenuFields({ item }: { item?: { name: string; category: string; price: number; description: string | null; allergens: string[] } }) {
  return (
    <div className="grid gap-2.5 sm:grid-cols-2">
      <div>
        <label className="field-label">Nama menu</label>
        <input name="name" defaultValue={item?.name} required className="field" />
      </div>
      <div>
        <label className="field-label">Kategori</label>
        <select name="category" defaultValue={item?.category ?? "makanan"} className="field">
          <option value="makanan">Makanan</option>
          <option value="minuman">Minuman</option>
          <option value="camilan_hewan">Camilan hewan</option>
        </select>
      </div>
      <div>
        <label className="field-label">Harga</label>
        <input name="price" type="number" min={0} defaultValue={item?.price ?? 30000} required className="field" />
      </div>
      <div>
        <label className="field-label">Alergen (pisahkan koma)</label>
        <input name="allergens" defaultValue={item?.allergens.join(", ") ?? ""} className="field" placeholder="susu, gluten" />
      </div>
      <div className="sm:col-span-2">
        <label className="field-label">Deskripsi</label>
        <textarea name="description" defaultValue={item?.description ?? ""} className="field min-h-16 resize-y" />
      </div>
    </div>
  );
}

export default async function AdminCafePage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requireAdminAccess("cafe");
  const query = await searchParams;
  const flash = readAdminQuery(query);
  const { menu, reservations, orders } = await getAdminCafeData();
  const activeOrders = orders.filter((order) => ["pending", "preparing", "ready"].includes(order.status));

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="eyebrow mb-2">Pet cafe</p>
          <h1 className="text-3xl">Menu, reservasi & pesanan</h1>
          <p className="mt-1 text-sm text-ink-soft">
            Kelola menu, slot kunjungan, dan antrean dapur dari satu tempat.
          </p>
        </div>
        <Link
          href="/admin/kafe/pesanan"
          className="inline-flex h-10 items-center gap-2 rounded-full bg-ink px-5 text-[0.75rem] font-semibold text-cream-soft"
        >
          <Coffee className="h-4 w-4" /> Antrean dapur ({activeOrders.length})
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      <AdminFlash status={flash.status} error={flash.error} labels={{
        "menu-ditambahkan": "Menu ditambahkan.",
        "menu-diperbarui": "Menu diperbarui.",
        "menu-diaktifkan": "Menu diaktifkan.",
        "menu-disembunyikan": "Menu dinonaktifkan.",
        "reservasi-diperbarui": "Reservasi diperbarui.",
      }} />

      <div className="grid gap-3 sm:grid-cols-3">
        {[
          { label: "Menu aktif", value: menu.filter((item) => item.is_active).length, icon: Coffee, tone: "bg-sage text-moss" },
          { label: "Reservasi pending", value: reservations.filter((reservation) => reservation.status === "pending").length, icon: CalendarHeart, tone: "bg-gold-light text-[#7a5a0a]" },
          { label: "Pesanan aktif", value: activeOrders.length, icon: Users, tone: "bg-sky text-[#285463]" },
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

      <div className="grid gap-4 xl:grid-cols-[1.1fr_0.9fr]">
        <section className="rounded-[1.75rem] border border-sand-dark/50 bg-cream-soft p-5">
          <div className="flex items-center justify-between">
            <h2 className="text-xl">Menu cafe</h2>
            <Badge tone="outline">{menu.length} item</Badge>
          </div>
          <details className="mt-3">
            <summary className="inline-flex h-8 cursor-pointer list-none items-center gap-1 rounded-full border border-sand-dark bg-white px-3 text-[0.68rem] font-semibold text-ink-soft [&::-webkit-details-marker]:hidden">
              <Plus className="h-3 w-3" /> Menu baru
            </summary>
            <form action={saveMenuItemAction} className="mt-3 rounded-2xl bg-sand/25 p-3">
              <MenuFields />
              <Button type="submit" size="sm" className="mt-3">Tambah menu</Button>
            </form>
          </details>
          <div className="mt-3 space-y-2">
            {menu.map((item) => (
              <div key={item.id} className="rounded-xl border border-sand-dark/40 bg-white/40 px-3 py-2.5">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <p className="text-[0.76rem] font-semibold text-ink">{item.name}</p>
                    <p className="text-[0.62rem] text-ink-soft/55">
                      {formatIDR(item.price)} · {item.category}
                      {item.allergens.length > 0 ? ` · alergen: ${item.allergens.join(", ")}` : ""}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Badge tone={item.is_active ? "sage" : "neutral"}>{item.is_active ? "Aktif" : "Off"}</Badge>
                    <form action={toggleMenuItemAction}>
                      <input type="hidden" name="id" value={item.id} />
                      <input type="hidden" name="active" value={item.is_active ? "0" : "1"} />
                      <button type="submit" className="text-[0.6rem] font-semibold text-ink-soft underline">
                        {item.is_active ? "Off" : "On"}
                      </button>
                    </form>
                  </div>
                </div>
                <details className="mt-1.5">
                  <summary className="cursor-pointer list-none text-[0.62rem] font-semibold text-moss [&::-webkit-details-marker]:hidden">Edit menu</summary>
                  <form action={saveMenuItemAction} className="mt-2 rounded-xl bg-sand/25 p-2.5">
                    <input type="hidden" name="id" value={item.id} />
                    <MenuFields item={item} />
                    <Button type="submit" size="sm" className="mt-2">Simpan</Button>
                  </form>
                </details>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-[1.75rem] border border-sand-dark/50 bg-cream-soft p-5">
          <h2 className="text-xl">Reservasi kunjungan</h2>
          <div className="mt-3 space-y-2">
            {reservations.length === 0 ? (
              <p className="rounded-xl bg-sand/25 px-3 py-5 text-center text-[0.7rem] text-ink-soft">
                Belum ada reservasi kafe.
              </p>
            ) : (
              reservations.map((reservation) => {
                const meta = reservationStatus[reservation.status] ?? reservationStatus.pending;
                return (
                  <div key={reservation.id} className="rounded-xl border border-sand-dark/40 bg-white/40 px-3 py-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <p className="text-[0.74rem] font-semibold text-ink">
                          {reservation.name} · {reservation.party_size} orang
                        </p>
                        <p className="text-[0.62rem] text-ink-soft/55">
                          {reservation.reservation_number} ·{" "}
                          {reservation.slot
                            ? `${formatDate(reservation.slot.date)} ${formatTime(reservation.slot.start_time)}`
                            : "slot"}
                        </p>
                      </div>
                      <Badge tone={meta.tone}>{meta.label}</Badge>
                    </div>
                    <form action={updateCafeReservationAction} className="mt-2 flex items-center gap-1.5">
                      <input type="hidden" name="id" value={reservation.id} />
                      <select name="status" defaultValue={reservation.status} className="field h-8 w-36 text-[0.65rem]">
                        <option value="pending">Menunggu</option>
                        <option value="confirmed">Terkonfirmasi</option>
                        <option value="checked_in">Check-in</option>
                        <option value="completed">Selesai</option>
                        <option value="cancelled">Batal</option>
                      </select>
                      <Button type="submit" size="sm" variant="secondary" className="h-8 px-3 text-[0.65rem]">Set</Button>
                    </form>
                  </div>
                );
              })
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
