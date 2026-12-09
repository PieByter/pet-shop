"use server";

import { revalidatePath } from "next/cache";

import { adminError, adminOk, requireAdminAction } from "@/lib/admin-actions";
import type { OrderStatus } from "@/lib/types";

const validStatuses: OrderStatus[] = [
  "pending_payment",
  "paid",
  "processing",
  "shipped",
  "completed",
  "cancelled",
];

export async function updateOrderAction(formData: FormData): Promise<void> {
  const id = String(formData.get("id") ?? "");
  const returnPath = `/admin/pesanan/${id}`;
  const supabase = await requireAdminAction("orders", returnPath);

  const status = String(formData.get("status") ?? "") as OrderStatus;
  const trackingNumber = String(formData.get("tracking_number") ?? "").trim();
  const courier = String(formData.get("courier") ?? "").trim();

  if (!validStatuses.includes(status)) adminError(returnPath, "Status pesanan tidak valid.");

  const { data: order } = await supabase
    .from("orders")
    .select("id, order_number, user_id, status, total")
    .eq("id", id)
    .maybeSingle();

  if (!order) adminError("/admin/pesanan", "Pesanan tidak ditemukan.");

  if (status === "cancelled" && order.status !== "cancelled") {
    const { error } = await supabase.rpc("cancel_order", {
      p_order_number: order.order_number,
      p_user_id: order.user_id,
    });
    if (error) {
      console.error("cancel_order admin", error.message);
      adminError(returnPath, "Gagal membatalkan pesanan dan mengembalikan stok.");
    }
  } else {
    const { error } = await supabase
      .from("orders")
      .update({
        status,
        tracking_number: trackingNumber || null,
        courier: courier || null,
        updated_at: new Date().toISOString(),
      })
      .eq("id", id);
    if (error) adminError(returnPath, "Gagal memperbarui pesanan.");
  }

  if (status === "shipped") {
    await supabase.from("shipments").upsert(
      {
        order_id: id,
        courier: courier || "Kurir",
        tracking_number: trackingNumber || null,
        status: "in_transit",
        shipped_at: new Date().toISOString(),
      },
      { onConflict: "order_id" },
    );
  }

  if (order.user_id) {
    const messages: Record<string, string> = {
      paid: "Pembayaran pesananmu terverifikasi.",
      processing: "Pesananmu sedang disiapkan.",
      shipped: `Pesananmu dikirim${trackingNumber ? ` · resi ${trackingNumber}` : ""}.`,
      completed: "Pesanan selesai. Terima kasih sudah belanja!",
      cancelled: "Pesanan dibatalkan. Stok telah dikembalikan.",
      pending_payment: "Pesanan menunggu pembayaran.",
    };
    await supabase.from("notifications").insert({
      user_id: order.user_id,
      audience: "user",
      title: `Update pesanan ${order.order_number}`,
      body: messages[status] ?? "Status pesanan diperbarui.",
      link: `/pesanan/${order.order_number}`,
    });
  }

  revalidatePath("/", "layout");
  revalidatePath("/admin/pesanan");
  revalidatePath(returnPath);
  adminOk(returnPath, `status-${status}`);
}

export async function refundOrderPaymentAction(formData: FormData): Promise<void> {
  const id = String(formData.get("id") ?? "");
  const returnPath = `/admin/pesanan/${id}`;
  const supabase = await requireAdminAction("orders", returnPath);

  const { data: order } = await supabase
    .from("orders")
    .select("id, user_id, order_number")
    .eq("id", id)
    .maybeSingle();
  if (!order) adminError("/admin/pesanan", "Pesanan tidak ditemukan.");

  await supabase
    .from("payments")
    .update({ status: "refunded", updated_at: new Date().toISOString() })
    .eq("reference_type", "order")
    .eq("reference_id", id);

  if (order.user_id) {
    await supabase.from("notifications").insert({
      user_id: order.user_id,
      audience: "user",
      title: "Refund dicatat",
      body: `Refund untuk ${order.order_number} sedang diproses ke metode pembayaran awal.`,
      link: `/pesanan/${order.order_number}`,
    });
  }

  revalidatePath(returnPath);
  adminOk(returnPath, "refund-dicatat");
}

export async function printOrderSummary(formData: FormData): Promise<void> {
  const id = String(formData.get("id") ?? "");
  adminOk(`/admin/pesanan/${id}/label`, "siap-cetak");
}
