import { NextResponse } from "next/server";

import {
  getPaymentByReference,
  markPaymentExpired,
  markPaymentPaid,
  midtransEnabled,
  verifyMidtransSignature,
} from "@/lib/payments";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import type { Payment } from "@/lib/types";

export const dynamic = "force-dynamic";

type MidtransNotification = {
  order_id?: string;
  status_code?: string;
  gross_amount?: string;
  signature_key?: string;
  transaction_status?: string;
  fraud_status?: string;
  payment_type?: string;
  transaction_id?: string;
};

export async function POST(request: Request) {
  if (!midtransEnabled()) {
    return NextResponse.json({ ok: false, message: "Midtrans belum dikonfigurasi." }, { status: 503 });
  }

  let payload: MidtransNotification;
  try {
    payload = (await request.json()) as MidtransNotification;
  } catch {
    return NextResponse.json({ ok: false, message: "Payload tidak valid." }, { status: 400 });
  }

  if (!verifyMidtransSignature(payload)) {
    return NextResponse.json({ ok: false, message: "Signature tidak valid." }, { status: 401 });
  }

  if (!payload.order_id) {
    return NextResponse.json({ ok: false, message: "order_id wajib ada." }, { status: 400 });
  }

  const supabase = createSupabaseAdminClient();
  if (!supabase) {
    return NextResponse.json({ ok: false, message: "Database belum siap." }, { status: 503 });
  }

  const payment = await getPaymentByReference(supabase, payload.order_id);
  if (!payment) {
    return NextResponse.json({ ok: false, message: "Pembayaran tidak ditemukan." }, { status: 404 });
  }

  if (Math.round(Number(payload.gross_amount ?? 0)) !== Math.round(Number(payment.amount))) {
    await supabase.from("webhook_logs").insert({
      source: "midtrans",
      event: "amount.mismatch",
      reference: payload.order_id,
      payload,
    });
    return NextResponse.json({ ok: false, message: "Nominal tidak cocok." }, { status: 400 });
  }

  const status = payload.transaction_status;
  const fraud = payload.fraud_status;

  try {
    if (status === "capture" || status === "settlement") {
      if (status === "capture" && fraud === "challenge") {
        await supabase
          .from("payments")
          .update({ raw_payload: payload, method: payload.payment_type ?? null })
          .eq("id", payment.id);
        return NextResponse.json({ ok: true, message: "Menunggu review fraud." });
      }

      if (payment.status === "paid") {
        return NextResponse.json({ ok: true, message: "Sudah diproses (idempotent)." });
      }

      await supabase
        .from("payments")
        .update({ method: payload.payment_type ?? payment.method, external_id: payload.transaction_id ?? null })
        .eq("id", payment.id);

      await markPaymentPaid(supabase, payment as Payment, payload as Record<string, unknown>);
      return NextResponse.json({ ok: true });
    }

    if (status === "expire") {
      await markPaymentExpired(supabase, payment as Payment, "expired");
      return NextResponse.json({ ok: true });
    }

    if (status === "deny" || status === "cancel" || status === "failure") {
      await markPaymentExpired(supabase, payment as Payment, "failed");
      return NextResponse.json({ ok: true });
    }

    await supabase
      .from("payments")
      .update({ raw_payload: payload, updated_at: new Date().toISOString() })
      .eq("id", payment.id);

    return NextResponse.json({ ok: true, message: `Status ${status ?? "unknown"} dicatat.` });
  } catch (error) {
    console.error("midtrans webhook", error);
    await supabase.from("webhook_logs").insert({
      source: "midtrans",
      event: "error",
      reference: payload.order_id,
      payload: { ...payload, error: error instanceof Error ? error.message : String(error) },
    });
    return NextResponse.json({ ok: false, message: "Gagal memproses webhook." }, { status: 500 });
  }
}

export async function GET() {
  return NextResponse.json({ ok: true, service: "Pawnesia Midtrans webhook" });
}
