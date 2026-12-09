"use client";

import { useTransition } from "react";
import { Loader2, Minus, Plus, Trash2 } from "lucide-react";

import { removeCartItemAction, updateCartItemAction } from "@/app/actions/cart";
import { cn } from "@/lib/utils";

export function CartQuantity({
  variantId,
  quantity,
  stock,
}: {
  variantId: string;
  quantity: number;
  stock: number;
}) {
  const [pending, startTransition] = useTransition();

  const update = (nextQuantity: number) => {
    if (pending) return;
    startTransition(async () => {
      await updateCartItemAction(variantId, nextQuantity);
    });
  };

  return (
    <div className="inline-flex items-center gap-1">
      <div className="inline-flex h-9 items-center rounded-full border border-sand-dark bg-white">
        <button
          type="button"
          onClick={() => update(quantity - 1)}
          className="grid h-8 w-8 place-items-center rounded-full text-ink-soft transition hover:text-moss disabled:opacity-30"
          disabled={pending || quantity <= 1}
          aria-label="Kurangi jumlah"
        >
          <Minus className="h-3.5 w-3.5" />
        </button>
        <span className="grid w-7 place-items-center text-xs font-semibold text-ink">
          {pending ? <Loader2 className="h-3 w-3 animate-spin" /> : quantity}
        </span>
        <button
          type="button"
          onClick={() => update(quantity + 1)}
          className={cn(
            "grid h-8 w-8 place-items-center rounded-full text-ink-soft transition hover:text-moss",
            quantity >= stock && "cursor-not-allowed opacity-30",
          )}
          disabled={pending || quantity >= stock}
          aria-label="Tambah jumlah"
        >
          <Plus className="h-3.5 w-3.5" />
        </button>
      </div>
      <form action={removeCartItemAction}>
        <input type="hidden" name="variant_id" value={variantId} />
        <button
          type="submit"
          className="grid h-8 w-8 place-items-center rounded-full text-ink-soft/40 transition hover:bg-coral-light hover:text-coral"
          aria-label="Hapus dari keranjang"
        >
          <Trash2 className="h-3.5 w-3.5" />
        </button>
      </form>
    </div>
  );
}
