"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { getAuthContext } from "@/lib/auth";
import { getPaymentPageData } from "@/lib/data/account";
import { isDemoPayment, isSupabaseConfigured } from "@/lib/env";
import { createMidtransSnap, markPaymentPaid } from "@/lib/payments";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import type { Payment } from "@/lib/types";

export async function simulatePaymentAction(formData: FormData): Promise<void> {
  const reference = String(formData.get("reference") ?? "");
  const auth = await getAuthContext();

  if (!auth.user) {
    redirect(`/masuk?next=${encodeURIComponent(`/pembayaran/${reference}`)}`);
  }

  if (!isDemoPayment()) {
    redirect(`/pembayaran/${reference}?error=demo-disabled`);
  }

  if (!isSupabaseConfigured()) {
    redirect("/masuk?error=supabase");
  }

  const supabase = createSupabaseAdminClient();
  if (!supabase) redirect(`/pembayaran/${reference}?error=config`);

  const data = await getPaymentPageData(auth.user.id, reference);
  if (!data) redirect("/akun");

  if (data.payment.status !== "pending") {
    redirect(data.backHref);
  }

  await markPaymentPaid(supabase, data.payment as Payment, { simulated: true });
  revalidatePath("/", "layout");
  revalidatePath("/akun");
  redirect(`${data.backHref}?bayar=1`);
}

export async function retrySnapAction(formData: FormData): Promise<void> {
  const reference = String(formData.get("reference") ?? "");
  const auth = await getAuthContext();

  if (!auth.user) {
    redirect(`/masuk?next=${encodeURIComponent(`/pembayaran/${reference}`)}`);
  }

  const supabase = createSupabaseAdminClient();
  if (!supabase) redirect(`/pembayaran/${reference}?error=config`);

  const data = await getPaymentPageData(auth.user.id, reference);
  if (!data) redirect("/akun");

  const result = await createMidtransSnap(supabase, data.payment as Payment);
  if (result.url) {
    redirect(result.url);
  }

  redirect(`/pembayaran/${reference}?error=snap`);
}

export async function refreshPaymentAction(formData: FormData): Promise<void> {
  const reference = String(formData.get("reference") ?? "");
  revalidatePath(`/pembayaran/${reference}`);
  redirect(`/pembayaran/${reference}`);
}
