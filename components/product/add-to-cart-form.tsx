"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { Minus, Plus, ShoppingBag, Check, AlertCircle } from "lucide-react";

import { addToCartAction, type CartActionState } from "@/app/actions/cart";
import { Button } from "@/components/ui/button";
import type { ProductVariant } from "@/lib/types";
import { cn, formatIDR } from "@/lib/utils";

export function AddToCartForm({
  variants,
  productName,
}: {
  variants: ProductVariant[];
  productName: string;
}) {
  const inStock = variants.filter((variant) => variant.stock > 0);
  const [selectedId, setSelectedId] = useState(inStock[0]?.id ?? variants[0]?.id);
  const selected = variants.find((variant) => variant.id === selectedId) ?? variants[0];
  const [quantity, setQuantity] = useState(1);
  const [state, formAction, pending] = useActionState<CartActionState, FormData>(
    addToCartAction,
    null,
  );

  if (!selected) {
    return (
      <div className="rounded-2xl border border-sand-dark/60 bg-sand/30 px-4 py-3 text-sm text-ink-soft">
        Produk ini belum memiliki varian yang dijual.
      </div>
    );
  }

  const maxQuantity = Math.max(1, Math.min(selected.stock, 20));
  const disabled = selected.stock <= 0 || pending;

  return (
    <form action={formAction} className="space-y-5">
      <input type="hidden" name="variant_id" value={selected.id} />
      <input type="hidden" name="quantity" value={quantity} />

      <div>
        <div className="flex items-center justify-between">
          <p className="text-[0.8rem] font-semibold text-ink">Pilih varian</p>
          <p className="text-[0.72rem] text-ink-soft/70">
            {selected.stock > 0 ? `Stok ${selected.stock}` : "Stok habis"}
          </p>
        </div>
        <div className="mt-2.5 flex flex-wrap gap-2">
          {variants.map((variant) => {
            const active = variant.id === selected.id;
            const out = variant.stock <= 0;
            return (
              <button
                key={variant.id}
                type="button"
                onClick={() => {
                  if (out) return;
                  setSelectedId(variant.id);
                  setQuantity(1);
                }}
                disabled={out}
                className={cn(
                  "rounded-full border px-4 py-2 text-[0.8rem] font-medium transition",
                  active
                    ? "border-moss bg-moss text-cream-soft"
                    : "border-sand-dark bg-white text-ink-soft hover:border-moss/40",
                  out && "cursor-not-allowed opacity-40 line-through",
                )}
              >
                {variant.name} · {formatIDR(variant.price)}
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-4">
        <div>
          <p className="mb-2 text-[0.8rem] font-semibold text-ink">Jumlah</p>
          <div className="inline-flex h-11 items-center rounded-full border border-sand-dark bg-white">
            <button
              type="button"
              onClick={() => setQuantity((value) => Math.max(1, value - 1))}
              className="grid h-10 w-10 place-items-center rounded-full text-ink-soft transition hover:text-moss disabled:opacity-30"
              disabled={quantity <= 1}
              aria-label="Kurangi jumlah"
            >
              <Minus className="h-4 w-4" />
            </button>
            <span className="w-8 text-center text-sm font-semibold">{quantity}</span>
            <button
              type="button"
              onClick={() => setQuantity((value) => Math.min(maxQuantity, value + 1))}
              className="grid h-10 w-10 place-items-center rounded-full text-ink-soft transition hover:text-moss disabled:opacity-30"
              disabled={quantity >= maxQuantity}
              aria-label="Tambah jumlah"
            >
              <Plus className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="flex-1">
          <p className="mb-2 text-[0.8rem] font-semibold text-ink">Subtotal</p>
          <p className="text-2xl font-bold tracking-tight text-ink">
            {formatIDR(selected.price * quantity)}
          </p>
        </div>
      </div>

      <Button type="submit" size="lg" className="w-full" disabled={disabled}>
        {pending ? (
          "Menambahkan…"
        ) : selected.stock <= 0 ? (
          "Stok habis"
        ) : (
          <>
            <ShoppingBag className="h-4 w-4" />
            Tambah ke keranjang · {formatIDR(selected.price * quantity)}
          </>
        )}
      </Button>

      {state?.error ? (
        <p className="flex items-start gap-2 rounded-2xl bg-coral-light px-4 py-3 text-xs font-medium text-coral-dark">
          <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          {state.error}
        </p>
      ) : null}
      {state?.success ? (
        <div className="rounded-2xl bg-sage/70 px-4 py-3 text-xs font-medium text-moss-dark">
          <p className="flex items-start gap-2">
            <Check className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            {state.message}
          </p>
          <Link href="/keranjang" className="mt-2 inline-flex font-bold text-moss underline">
            Lihat keranjang →
          </Link>
        </div>
      ) : null}

      <p className="text-center text-[0.68rem] text-ink-soft/55">
        {productName} · dikirim dari Jakarta Selatan
      </p>
    </form>
  );
}
