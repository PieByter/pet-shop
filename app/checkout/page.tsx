import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { CheckoutForm } from "@/components/checkout/checkout-form";
import { displayName, requireUser } from "@/lib/auth";
import { getShippingCost } from "@/lib/constants";
import { getCartForCheckout } from "@/lib/data/cart";
import type { Address } from "@/lib/types";

export const metadata: Metadata = { title: "Checkout" };
export const dynamic = "force-dynamic";

export default async function CheckoutPage() {
  const { user, profile, supabase } = await requireUser("/checkout");
  const cart = await getCartForCheckout();

  if (cart.lines.length === 0) redirect("/keranjang");

  const { data: addressRows } = await supabase
    .from("addresses")
    .select("*")
    .eq("user_id", user.id)
    .order("is_default", { ascending: false })
    .order("created_at");

  const shipping = getShippingCost(cart.subtotal, cart.weightGrams);

  return (
    <section className="container-page py-8 md:py-12">
      <div className="mb-7">
        <p className="eyebrow mb-2">Checkout</p>
        <h1 className="text-3xl md:text-4xl">Satu langkah lagi</h1>
        <p className="mt-1 text-sm text-ink-soft">
          Periksa alamat dan pilih pengiriman yang paling nyaman.
        </p>
      </div>
      <CheckoutForm
        addresses={((addressRows ?? []) as Address[]).map((address) => ({
          ...address,
          label: address.label || "Rumah",
        }))}
        subtotal={cart.subtotal}
        shipping={shipping}
        itemCount={cart.lines.reduce((total, line) => total + line.quantity, 0)}
        defaultName={displayName(profile, user)}
        defaultPhone={profile?.phone ?? ""}
        userEmail={user.email ?? ""}
      />
    </section>
  );
}
