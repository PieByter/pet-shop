"use client";

import { useActionState, useMemo, useState } from "react";
import {
  AlertCircle,
  ChevronRight,
  Coffee,
  Loader2,
  Minus,
  Plus,
  ShoppingBag,
  Sparkles,
} from "lucide-react";

import { createCafeOrderAction, type CafeOrderState } from "@/app/actions/cafe";
import { Button } from "@/components/ui/button";
import type { MenuItem } from "@/lib/types";
import { cn, formatIDR } from "@/lib/utils";

const categoryLabels: Record<string, { label: string; emoji: string }> = {
  makanan: { label: "Dari dapur", emoji: "🍽️" },
  minuman: { label: "Minuman", emoji: "☕" },
  camilan_hewan: { label: "Untuk hewan", emoji: "🐾" },
};

export function TableOrderForm({
  menu,
  tableCode,
  tableName,
}: {
  menu: MenuItem[];
  tableCode: string;
  tableName: string;
}) {
  const [category, setCategory] = useState<"makanan" | "minuman" | "camilan_hewan">("makanan");
  const [cart, setCart] = useState<Record<string, number>>({});
  const [name, setName] = useState("");
  const [notes, setNotes] = useState("");
  const [state, action, pending] = useActionState<CafeOrderState, FormData>(
    createCafeOrderAction,
    null,
  );

  const visibleItems = menu.filter((item) => item.category === category);
  const cartLines = useMemo(
    () =>
      Object.entries(cart)
        .map(([id, quantity]) => {
          const item = menu.find((menuItem) => menuItem.id === id);
          return item ? { item, quantity } : null;
        })
        .filter(Boolean) as { item: MenuItem; quantity: number }[],
    [cart, menu],
  );
  const subtotal = cartLines.reduce((total, line) => total + line.item.price * line.quantity, 0);
  const itemsJson = JSON.stringify(cartLines.map((line) => ({ id: line.item.id, quantity: line.quantity })));

  const update = (id: string, delta: number) => {
    setCart((current) => {
      const next = Math.max(0, (current[id] ?? 0) + delta);
      const copy = { ...current };
      if (next === 0) delete copy[id];
      else copy[id] = next;
      return copy;
    });
  };

  return (
    <form action={action} className="grid gap-5 lg:grid-cols-[1fr_21rem]">
      <input type="hidden" name="table_code" value={tableCode} />
      <input type="hidden" name="items" value={itemsJson} />
      <div>
        <div className="flex flex-wrap gap-1.5 rounded-full bg-sand/40 p-1">
          {(["makanan", "minuman", "camilan_hewan"] as const).map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => setCategory(key)}
              className={cn(
                "flex-1 rounded-full px-4 py-2 text-[0.76rem] font-semibold transition",
                category === key ? "bg-cream-soft text-ink shadow-sm" : "text-ink-soft/65",
              )}
            >
              {categoryLabels[key].emoji} {categoryLabels[key].label}
            </button>
          ))}
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {visibleItems.map((item) => {
            const quantity = cart[item.id] ?? 0;
            return (
              <article key={item.id} className="flex flex-col rounded-[1.5rem] border border-sand-dark/45 bg-cream-soft p-4">
                <div className="flex items-start justify-between gap-2">
                  <span className="grid h-10 w-10 place-items-center rounded-xl bg-sand/45 text-xl">
                    {item.category === "minuman" ? "☕" : item.category === "camilan_hewan" ? "🦴" : "🍽️"}
                  </span>
                  <span className="text-[0.82rem] font-bold text-ink">{formatIDR(item.price)}</span>
                </div>
                <h3 className="mt-2.5 text-[0.88rem] font-semibold text-ink">{item.name}</h3>
                <p className="mt-1 flex-1 text-[0.7rem] leading-relaxed text-ink-soft/70">{item.description}</p>
                {item.allergens.length > 0 ? (
                  <p className="mt-2 text-[0.6rem] text-ink-soft/50">Alergen: {item.allergens.join(", ")}</p>
                ) : null}
                <div className="mt-3 flex items-center justify-between">
                  <span className="text-[0.62rem] font-medium text-ink-soft/55">
                    {quantity > 0 ? `${quantity} di pesanan` : "Belum dipilih"}
                  </span>
                  {quantity > 0 ? (
                    <div className="flex items-center gap-1 rounded-full border border-sand-dark bg-white">
                      <button type="button" onClick={() => update(item.id, -1)} className="grid h-7 w-7 place-items-center rounded-full text-ink-soft" aria-label="Kurangi">
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="w-4 text-center text-[0.72rem] font-bold">{quantity}</span>
                      <button type="button" onClick={() => update(item.id, 1)} className="grid h-7 w-7 place-items-center rounded-full text-ink-soft" aria-label="Tambah">
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => update(item.id, 1)}
                      className="inline-flex h-8 items-center gap-1 rounded-full bg-moss px-3 text-[0.68rem] font-semibold text-cream-soft"
                    >
                      <Plus className="h-3 w-3" /> Tambah
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </div>

      <aside className="h-fit lg:sticky lg:top-36">
        <div className="rounded-[1.75rem] border border-sand-dark/50 bg-cream-soft p-5 shadow-card">
          <div className="flex items-center justify-between">
            <h2 className="text-xl">Pesananmu</h2>
            <span className="rounded-full bg-sand/50 px-2.5 py-1 text-[0.62rem] font-semibold text-ink-soft">
              {tableName}
            </span>
          </div>

          {cartLines.length === 0 ? (
            <div className="mt-4 rounded-2xl bg-sand/25 px-4 py-8 text-center">
              <ShoppingBag className="mx-auto h-6 w-6 text-moss/40" />
              <p className="mt-2 text-[0.76rem] font-semibold text-ink">Belum ada menu dipilih</p>
              <p className="mt-1 text-[0.66rem] text-ink-soft/60">Tambahkan dari daftar di samping.</p>
            </div>
          ) : (
            <div className="mt-4 space-y-2.5">
              {cartLines.map(({ item, quantity }) => (
                <div key={item.id} className="flex items-start justify-between gap-2 text-[0.75rem]">
                  <div>
                    <p className="font-medium text-ink">{item.name}</p>
                    <p className="text-[0.62rem] text-ink-soft/55">{quantity}× {formatIDR(item.price)}</p>
                  </div>
                  <p className="font-semibold text-ink">{formatIDR(item.price * quantity)}</p>
                </div>
              ))}
              <div className="flex items-end justify-between border-t border-sand-dark/40 pt-2.5">
                <span className="text-[0.78rem] font-semibold text-ink">Subtotal</span>
                <span className="text-lg font-bold text-ink">{formatIDR(subtotal)}</span>
              </div>
            </div>
          )}

          <div className="mt-4 space-y-2.5">
            <div>
              <label className="field-label">Nama (opsional)</label>
              <input
                name="customer_name"
                value={name}
                onChange={(event) => setName(event.target.value)}
                className="field"
                placeholder={`Tamu ${tableName}`}
              />
            </div>
            <div>
              <label className="field-label">Catatan untuk dapur</label>
              <textarea
                name="notes"
                value={notes}
                onChange={(event) => setNotes(event.target.value)}
                className="field min-h-16 resize-y"
                placeholder="Tanpa gula, alergi, pesanan hewan dipisah…"
              />
            </div>
          </div>

          {state?.error ? (
            <p className="mt-3 flex items-start gap-2 rounded-xl bg-coral-light px-3 py-2 text-[0.7rem] font-medium text-coral-dark">
              <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" /> {state.error}
            </p>
          ) : null}

          <Button type="submit" size="lg" className="mt-4 w-full" disabled={pending || cartLines.length === 0}>
            {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Coffee className="h-4 w-4" />}
            {pending ? "Mengirim pesanan…" : "Pesan dari meja"}
          </Button>
          <p className="mt-2 flex items-center justify-center gap-1 text-[0.6rem] text-ink-soft/50">
            <Sparkles className="h-3 w-3" /> Pesanan langsung masuk ke dapur
          </p>
          <p className="mt-3 flex items-center gap-1 text-[0.6rem] text-ink-soft/55">
            <ChevronRight className="h-3 w-3" /> Pembayaran di kasir setelah selesai.
          </p>
        </div>
      </aside>
    </form>
  );
}
