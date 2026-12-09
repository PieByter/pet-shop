import "server-only";

import { demoServiceBookings, demoServices } from "@/lib/demo-data";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import type { ServiceAvailabilityBooking, ServiceBooking } from "@/lib/types";
import { addDaysToDateString, todayJakarta } from "@/lib/utils";

export type AvailabilityBooking = ServiceAvailabilityBooking;

export async function getServiceAvailability(days = 14): Promise<{
  bookings: AvailabilityBooking[];
  demo: boolean;
}> {
  const supabase = createSupabaseAdminClient();
  if (!supabase) {
    return {
      bookings: demoServiceBookings.map((booking) => ({
        id: booking.id,
        scheduled_at: booking.scheduled_at,
        staff_id: booking.staff_id,
        status: booking.status,
        category: booking.service?.category ?? "grooming",
        duration_minutes: booking.service?.duration_minutes ?? 60,
      })),
      demo: true,
    };
  }

  const from = `${todayJakarta()}T00:00:00+07:00`;
  const to = `${addDaysToDateString(todayJakarta(), days)}T23:59:59+07:00`;

  const { data } = await supabase
    .from("service_bookings")
    .select("id, scheduled_at, staff_id, status, service:services(category, duration_minutes)")
    .in("status", ["confirmed", "in_progress"])
    .gte("scheduled_at", from)
    .lte("scheduled_at", to)
    .order("scheduled_at");

  return {
    demo: false,
    bookings: ((data ?? []) as unknown as {
      id: string;
      scheduled_at: string;
      staff_id: string | null;
      status: string;
      service?: { category?: string; duration_minutes?: number } | null;
    }[]).map((booking) => ({
      id: booking.id,
      scheduled_at: booking.scheduled_at,
      staff_id: booking.staff_id,
      status: booking.status,
      category: booking.service?.category ?? "grooming",
      duration_minutes: Number(booking.service?.duration_minutes ?? 60),
    })),
  };
}

export type AdminGroomingBooking = ServiceBooking & {
  customer_name?: string | null;
  customer_phone?: string | null;
};

export async function getGroomingQueue(date = todayJakarta()): Promise<{
  demo: boolean;
  bookings: AdminGroomingBooking[];
}> {
  const supabase = createSupabaseAdminClient();
  if (!supabase) {
    const demoStaff = new Map(
      demoServices.map((service) => [service.id, service]),
    );
    const list = demoServiceBookings
      .filter((booking) => booking.service?.category === "grooming")
      .sort((a, b) => a.scheduled_at.localeCompare(b.scheduled_at))
      .map((booking, index) => {
        const service = demoStaff.get(booking.service_id) ?? booking.service;
        const start = new Date(booking.scheduled_at);
        const end = new Date(start.getTime() + (service?.duration_minutes ?? 60) * 60_000);
        return {
          ...booking,
          service,
          queue_number: index + 1,
          queue_date: date,
          estimated_start: start.toISOString(),
          estimated_end: end.toISOString(),
          customer_name: booking.customer_name ?? "Pelanggan",
          customer_phone: null,
        };
      });
    return { demo: true, bookings: list as AdminGroomingBooking[] };
  }

  const { data } = await supabase
    .from("service_bookings")
    .select("*, service:services(*), pet:pets(*), staff:staff(*), customer:profiles(full_name, phone)")
    .eq("queue_date", date)
    .order("scheduled_at");

  const bookings = ((data ?? []) as unknown as (AdminGroomingBooking & {
    customer?: { full_name?: string | null; phone?: string | null } | null;
  })[])
    .filter((booking) => booking.service?.category === "grooming")
    .map((booking) => ({
      ...booking,
      customer_name: booking.customer?.full_name ?? null,
      customer_phone: booking.customer?.phone ?? null,
    }));

  return { demo: false, bookings };
}

export type GroomingQueueSummary = {
  total: number;
  waiting: number;
  inProgress: number;
  completed: number;
  currentQueueNumber: number | null;
  averageDuration: number;
};

export function summarizeGroomingQueue(bookings: AdminGroomingBooking[]): GroomingQueueSummary {
  const waiting = bookings.filter((booking) => booking.status === "confirmed").length;
  const inProgress = bookings.filter((booking) => booking.status === "in_progress").length;
  const completed = bookings.filter((booking) => booking.status === "completed").length;
  const current = bookings.find((booking) => booking.status === "in_progress");
  const durations = bookings
    .map((booking) => booking.service?.duration_minutes)
    .filter((value): value is number => Boolean(value));

  return {
    total: bookings.length,
    waiting,
    inProgress,
    completed,
    currentQueueNumber: current?.queue_number ?? null,
    averageDuration:
      durations.length > 0
        ? Math.round(durations.reduce((total, value) => total + value, 0) / durations.length)
        : 60,
  };
}
