import { NextResponse } from "next/server";

import { CRON_SECRET } from "@/lib/env";
import { markPaymentExpired } from "@/lib/payments";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import type { Payment } from "@/lib/types";
import { addDaysToDateString, todayJakarta } from "@/lib/utils";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

export async function GET(request: Request) {
  const authorization = request.headers.get("authorization");
  if (CRON_SECRET && authorization !== `Bearer ${CRON_SECRET}`) {
    return NextResponse.json({ ok: false, message: "Unauthorized" }, { status: 401 });
  }

  const supabase = createSupabaseAdminClient();
  if (!supabase) {
    return NextResponse.json({ ok: false, message: "Database belum siap." }, { status: 503 });
  }

  const now = Date.now();
  const result = {
    expiredPayments: 0,
    serviceReminders: 0,
    hotelReminders: 0,
    adoptionFollowups: 0,
  };

  // 1. Expire unpaid payments after 24 hours.
  const { data: pendingPayments } = await supabase
    .from("payments")
    .select("*")
    .eq("status", "pending")
    .lt("created_at", new Date(now - 24 * 60 * 60 * 1000).toISOString())
    .limit(100);

  for (const payment of (pendingPayments ?? []) as Payment[]) {
    await markPaymentExpired(supabase, payment, "expired");
    result.expiredPayments += 1;
  }

  const tomorrow = addDaysToDateString(todayJakarta(), 1);
  const dayStart = `${tomorrow}T00:00:00+07:00`;
  const dayEnd = `${tomorrow}T23:59:59+07:00`;

  // 2. Service booking reminders for tomorrow.
  const { data: serviceBookings } = await supabase
    .from("service_bookings")
    .select("id, booking_number, user_id, scheduled_at, service:services(name)")
    .eq("status", "confirmed")
    .gte("scheduled_at", dayStart)
    .lte("scheduled_at", dayEnd);

  for (const booking of serviceBookings ?? []) {
    if (!booking.user_id) continue;
    await supabase.from("notifications").insert({
      user_id: booking.user_id,
      audience: "user",
      title: "Pengingat jadwal layanan",
      body: `Jadwal ${(booking.service as { name?: string } | null)?.name ?? "layanan"} besok pukul ${new Date(booking.scheduled_at as string).toLocaleTimeString("id-ID", { timeZone: "Asia/Jakarta", hour: "2-digit", minute: "2-digit" })} WIB.`,
      link: "/akun/layanan",
    });
    result.serviceReminders += 1;
  }

  // 3. Hotel check-in reminders for tomorrow.
  const { data: hotelBookings } = await supabase
    .from("hotel_bookings")
    .select("id, booking_number, user_id, check_in, pet:pets(name)")
    .eq("status", "confirmed")
    .eq("check_in", tomorrow);

  for (const booking of hotelBookings ?? []) {
    if (!booking.user_id) continue;
    await supabase.from("notifications").insert({
      user_id: booking.user_id,
      audience: "user",
      title: "Besok check-in pet hotel",
      body: `Jangan lupa membawa kartu vaksin dan kebutuhan ${(booking.pet as { name?: string } | null)?.name ?? "hewan"} untuk reservasi ${booking.booking_number}.`,
      link: `/akun/hotel/${booking.id}`,
    });
    result.hotelReminders += 1;
  }

  // 4. Adoption follow-ups due today.
  const { data: followups } = await supabase
    .from("adoption_followups")
    .select("id, application_id, due_date, kind, application:adoption_applications(user_id, adoptable_pet:adoptable_pets(name))")
    .eq("status", "pending")
    .lte("due_date", todayJakarta())
    .or(`notified_at.is.null,notified_at.lt.${todayJakarta()}T00:00:00+07:00`);

  for (const followup of followups ?? []) {
    const application = followup.application as
      | { user_id?: string; adoptable_pet?: { name?: string } | null }
      | null;
    if (!application?.user_id) continue;
    await supabase.from("notifications").insert({
      user_id: application.user_id,
      audience: "user",
      title: "Cek kondisi setelah adopsi",
      body: `Bagaimana kabar ${application.adoptable_pet?.name ?? "hewan adopsimu"}? Kami ingin mendengar ceritanya.`,
      link: `/akun/adopsi/${followup.application_id}`,
    });
    await supabase
      .from("adoption_followups")
      .update({ notified_at: new Date().toISOString() })
      .eq("id", followup.id);
    result.adoptionFollowups += 1;
  }

  await supabase.from("webhook_logs").insert({
    source: "cron",
    event: "daily-maintenance",
    payload: result,
  });

  return NextResponse.json({ ok: true, ...result, ranAt: new Date().toISOString() });
}
