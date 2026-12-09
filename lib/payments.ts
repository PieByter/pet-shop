import "server-only";

import { createHash } from "node:crypto";
import type { SupabaseClient } from "@supabase/supabase-js";

import {
  MIDTRANS_IS_PRODUCTION,
  MIDTRANS_SERVER_KEY,
  SITE_NAME,
  siteUrl,
} from "@/lib/env";
import type { Payment } from "@/lib/types";

type PaymentReferenceType = Payment["reference_type"];

export function midtransEnabled(): boolean {
  return Boolean(MIDTRANS_SERVER_KEY);
}

export async function createMidtransSnap(
  supabase: SupabaseClient,
  payment: Payment,
): Promise<{ url: string | null; error?: string }> {
  if (!midtransEnabled()) return { url: null, error: "Midtrans belum dikonfigurasi." };

  const endpoint = MIDTRANS_IS_PRODUCTION
    ? "https://app.midtrans.com/snap/v1/transactions"
    : "https://app.sandbox.midtrans.com/snap/v1/transactions";

  try {
    const response = await fetch(endpoint, {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
        Authorization: `Basic ${Buffer.from(`${MIDTRANS_SERVER_KEY}:`).toString("base64")}`,
      },
      body: JSON.stringify({
        transaction_details: {
          order_id: payment.reference_number,
          gross_amount: Math.round(payment.amount),
        },
        item_details: [
          {
            id: payment.reference_number,
            price: Math.round(payment.amount),
            quantity: 1,
            name: `${SITE_NAME} · ${payment.reference_number}`.slice(0, 50),
          },
        ],
        callbacks: {
          finish: siteUrl(`/pembayaran/${payment.reference_number}`),
          error: siteUrl(`/pembayaran/${payment.reference_number}?status=error`),
        },
        credit_card: { secure: true },
      }),
      cache: "no-store",
    });

    const body = (await response.json()) as {
      token?: string;
      redirect_url?: string;
      error_messages?: string[];
    };

    if (!response.ok || !body.redirect_url) {
      return {
        url: null,
        error: body.error_messages?.join(", ") ?? "Midtrans menolak transaksi.",
      };
    }

    await supabase
      .from("payments")
      .update({
        provider: "midtrans",
        snap_token: body.token ?? null,
        snap_url: body.redirect_url,
        updated_at: new Date().toISOString(),
      })
      .eq("id", payment.id);

    return { url: body.redirect_url };
  } catch (error) {
    console.error("createMidtransSnap", error);
    return { url: null, error: "Tidak dapat menghubungi Midtrans." };
  }
}

export function verifyMidtransSignature(payload: {
  order_id?: string;
  status_code?: string;
  gross_amount?: string;
  signature_key?: string;
}): boolean {
  if (!MIDTRANS_SERVER_KEY) return false;
  const raw = `${payload.order_id ?? ""}${payload.status_code ?? ""}${payload.gross_amount ?? ""}${MIDTRANS_SERVER_KEY}`;
  const expected = createHash("sha512").update(raw).digest("hex");
  return expected === payload.signature_key;
}

export async function markPaymentPaid(
  supabase: SupabaseClient,
  payment: Payment,
  rawPayload: Record<string, unknown> | null = null,
): Promise<void> {
  const now = new Date().toISOString();

  await supabase
    .from("payments")
    .update({
      status: "paid",
      paid_at: now,
      updated_at: now,
      raw_payload: rawPayload,
    })
    .eq("id", payment.id);

  await applyReferencePaid(supabase, payment, rawPayload);
}

async function applyReferencePaid(
  supabase: SupabaseClient,
  payment: Payment,
  rawPayload: Record<string, unknown> | null,
): Promise<void> {
  const type = payment.reference_type as PaymentReferenceType;

  if (type === "order") {
    const { data: order } = await supabase
      .from("orders")
      .select("id, order_number, user_id, total")
      .eq("order_number", payment.reference_number)
      .maybeSingle();

    if (!order) return;

    await supabase
      .from("orders")
      .update({ status: "paid", paid_at: new Date().toISOString(), updated_at: new Date().toISOString() })
      .eq("id", order.id)
      .eq("status", "pending_payment");

    if (order.user_id) {
      await supabase.from("notifications").insert({
        user_id: order.user_id,
        audience: "user",
        title: "Pembayaran berhasil",
        body: `Pesanan ${order.order_number} sudah dibayar dan akan segera kami proses.`,
        link: `/pesanan/${order.order_number}`,
      });
    }
    await supabase.from("notifications").insert({
      audience: "admin",
      title: "Pesanan baru dibayar",
      body: `${order.order_number} · pembayaran terverifikasi otomatis.`,
      link: `/admin/pesanan/${order.id}`,
    });
  }

  if (type === "hotel_booking") {
    const { data: booking } = await supabase
      .from("hotel_bookings")
      .select("id, booking_number, user_id, status")
      .eq("booking_number", payment.reference_number)
      .maybeSingle();

    if (!booking) return;

    await supabase
      .from("hotel_bookings")
      .update({ status: "confirmed", updated_at: new Date().toISOString() })
      .eq("id", booking.id)
      .eq("status", "pending_payment");

    if (booking.user_id) {
      await supabase.from("notifications").insert({
        user_id: booking.user_id,
        audience: "user",
        title: "Reservasi hotel terkonfirmasi",
        body: `Deposit untuk ${booking.booking_number} sudah diterima. Sampai jumpa di check-in!`,
        link: `/akun/hotel/${booking.id}`,
      });
    }
    await supabase.from("notifications").insert({
      audience: "admin",
      title: "Deposit hotel diterima",
      body: `${booking.booking_number} siap check-in.`,
      link: `/admin/hotel/${booking.id}`,
    });
  }

  if (type === "adoption") {
    const { data: application } = await supabase
      .from("adoption_applications")
      .select("id, application_number, user_id, adoptable_pet_id")
      .eq("application_number", payment.reference_number)
      .maybeSingle();

    if (!application) return;

    await supabase.from("notifications").insert({
      user_id: application.user_id,
      audience: "user",
      title: "Biaya adopsi diterima",
      body: "Terima kasih! Kamu bisa menandatangani perjanjian adopsi di akun.",
      link: `/akun/adopsi/${application.id}`,
    });
  }

  await supabase.from("webhook_logs").insert({
    source: payment.provider,
    event: "payment.paid",
    reference: payment.reference_number,
    payload: rawPayload,
  });
}

export async function markPaymentExpired(
  supabase: SupabaseClient,
  payment: Payment,
  status: "expired" | "failed",
): Promise<void> {
  await supabase
    .from("payments")
    .update({ status, updated_at: new Date().toISOString() })
    .eq("id", payment.id)
    .eq("status", "pending");

  if (payment.reference_type === "order") {
    const { data: order } = await supabase
      .from("orders")
      .select("id, user_id, order_number, status")
      .eq("order_number", payment.reference_number)
      .maybeSingle();
    if (order?.status === "pending_payment") {
      await supabase.rpc("cancel_order", {
        p_order_number: order.order_number,
        p_user_id: order.user_id,
      });
    }
  }

  if (payment.reference_type === "hotel_booking") {
    const { data: booking } = await supabase
      .from("hotel_bookings")
      .select("id, status")
      .eq("booking_number", payment.reference_number)
      .maybeSingle();
    if (booking?.status === "pending_payment") {
      await supabase
        .from("hotel_bookings")
        .update({ status: "cancelled", updated_at: new Date().toISOString() })
        .eq("id", booking.id);
    }
  }
}

export async function getPaymentByReference(
  supabase: SupabaseClient,
  referenceNumber: string,
): Promise<Payment | null> {
  const { data } = await supabase
    .from("payments")
    .select("*")
    .eq("reference_number", referenceNumber)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  return (data as Payment | null) ?? null;
}
