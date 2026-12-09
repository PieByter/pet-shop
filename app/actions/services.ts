"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";

import { getAuthContext } from "@/lib/auth";
import { isSupabaseConfigured } from "@/lib/env";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import type { Service, Staff } from "@/lib/types";
import { formatDateTime, formatTime } from "@/lib/utils";

export type ServiceBookingState = { error?: string } | null;

const schema = z.object({
  service_id: z.string().min(1, "Pilih layanan."),
  pet_id: z.string().min(1, "Pilih hewan."),
  staff_id: z.string().optional(),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Tanggal tidak valid."),
  time: z.string().regex(/^\d{2}:\d{2}$/, "Jam tidak valid."),
  notes: z.string().trim().max(500).optional(),
});

type DayBooking = {
  id: string;
  scheduled_at: string;
  staff_id: string | null;
  status: string;
  category: string;
  duration_minutes: number;
};

export async function createServiceBookingAction(
  _prev: ServiceBookingState,
  formData: FormData,
): Promise<ServiceBookingState> {
  if (!isSupabaseConfigured()) return { error: "Supabase belum dikonfigurasi." };

  const auth = await getAuthContext();
  if (!auth.user) return { error: "Sesi berakhir. Silakan masuk kembali." };

  const supabase = createSupabaseAdminClient();
  if (!supabase) return { error: "SUPABASE_SERVICE_ROLE_KEY belum diisi." };

  const parsed = schema.safeParse({
    service_id: formData.get("service_id"),
    pet_id: formData.get("pet_id"),
    staff_id: formData.get("staff_id") || undefined,
    date: formData.get("date"),
    time: formData.get("time"),
    notes: formData.get("notes"),
  });

  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Lengkapi data booking." };

  const data = parsed.data;
  const scheduledAt = new Date(`${data.date}T${data.time}:00+07:00`);
  if (Number.isNaN(scheduledAt.getTime())) return { error: "Jadwal tidak valid." };
  if (scheduledAt.getTime() < Date.now() + 60 * 60 * 1000) {
    return { error: "Pilih jadwal minimal 1 jam dari sekarang." };
  }

  const [{ data: serviceRow }, { data: pet }] = await Promise.all([
    supabase.from("services").select("*").eq("id", data.service_id).eq("is_active", true).maybeSingle(),
    supabase
      .from("pets")
      .select("id, name, species, user_id")
      .eq("id", data.pet_id)
      .eq("user_id", auth.user.id)
      .maybeSingle(),
  ]);

  if (!serviceRow) return { error: "Layanan tidak ditemukan." };
  if (!pet) return { error: "Profil hewan tidak ditemukan." };
  const service = serviceRow as Service;

  if (!service.species.includes(pet.species)) {
    return { error: "Layanan ini belum tersedia untuk jenis hewan tersebut." };
  }

  const dayStart = new Date(`${data.date}T00:00:00+07:00`).toISOString();
  const dayEnd = new Date(`${data.date}T23:59:59+07:00`).toISOString();
  const [{ data: existingRows }, { data: groomerRows }] = await Promise.all([
    supabase
      .from("service_bookings")
      .select("id, scheduled_at, staff_id, status, service:services(category, duration_minutes)")
      .in("status", ["confirmed", "in_progress"])
      .gte("scheduled_at", dayStart)
      .lte("scheduled_at", dayEnd),
    supabase
      .from("staff")
      .select("id, name, role_title, is_active")
      .eq("is_active", true)
      .ilike("role_title", "%groomer%"),
  ]);

  const dayBookings: DayBooking[] = ((existingRows ?? []) as unknown as {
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
  }));

  const start = scheduledAt.getTime();
  const end = start + service.duration_minutes * 60_000;

  const overlaps = (booking: DayBooking): boolean => {
    const bookingStart = new Date(booking.scheduled_at).getTime();
    const bookingEnd = bookingStart + booking.duration_minutes * 60_000;
    return start < bookingEnd && end > bookingStart;
  };

  const groomers = (groomerRows ?? []) as Pick<Staff, "id" | "name" | "role_title" | "is_active">[];
  let assignedStaff: Pick<Staff, "id" | "name" | "role_title"> | null = null;

  if (data.staff_id) {
    const { data: staffRow } = await supabase
      .from("staff")
      .select("id, name, role_title, is_active")
      .eq("id", data.staff_id)
      .eq("is_active", true)
      .maybeSingle();
    if (!staffRow) return { error: "Staf tidak ditemukan." };
    const conflict = dayBookings.some(
      (booking) => booking.staff_id === data.staff_id && overlaps(booking),
    );
    if (conflict) {
      return { error: "Staf ini sudah punya jadwal di waktu tersebut. Pilih jam atau staf lain." };
    }
    assignedStaff = staffRow as Pick<Staff, "id" | "name" | "role_title">;
  } else if (service.category === "grooming") {
    if (groomers.length === 0) {
      return { error: "Belum ada groomer aktif. Hubungi kami untuk menjadwalkan layanan." };
    }
    const busyStaffIds = new Set(
      dayBookings
        .filter((booking) => overlaps(booking) && booking.staff_id)
        .map((booking) => booking.staff_id),
    );
    const freeGroomer = groomers.find((groomer) => !busyStaffIds.has(groomer.id));
    if (!freeGroomer) {
      return {
        error: "Semua groomer sudah terisi pada jam tersebut. Pilih slot lain agar antrean tidak menumpuk.",
      };
    }
    assignedStaff = freeGroomer;
  }

  if (service.category === "grooming") {
    const concurrentGrooming = dayBookings.filter(
      (booking) => booking.category === "grooming" && overlaps(booking),
    ).length;
    if (!data.staff_id && concurrentGrooming >= groomers.length) {
      return { error: "Slot grooming ini sudah penuh. Silakan pilih jam lain." };
    }
  }

  const bookingNumber = `SV-${new Date().toISOString().slice(2, 10).replace(/-/g, "")}-${crypto.randomUUID().slice(0, 6).toUpperCase()}`;

  const { data: created, error } = await supabase
    .from("service_bookings")
    .insert({
      booking_number: bookingNumber,
      user_id: auth.user.id,
      service_id: service.id,
      pet_id: pet.id,
      staff_id: assignedStaff?.id ?? null,
      scheduled_at: scheduledAt.toISOString(),
      status: "confirmed",
      notes: data.notes || null,
      price: Number(service.price),
    })
    .select("id, queue_number, estimated_start, estimated_end")
    .single();

  if (error || !created) {
    if (error?.code === "23P01" || error?.code === "23505") {
      return {
        error: "Slot ini baru saja diambil pelanggan lain. Pilih jam atau groomer lain.",
      };
    }
    console.error("createServiceBooking", error?.message);
    return { error: "Jadwal gagal dibuat. Coba lagi." };
  }

  const { data: queued } = await supabase
    .from("service_bookings")
    .select("queue_number, estimated_start, estimated_end")
    .eq("id", created.id)
    .maybeSingle();

  const queueNumber = queued?.queue_number ?? created.queue_number ?? null;
  const estimatedStart = queued?.estimated_start ?? created.estimated_start ?? scheduledAt.toISOString();
  const estimatedEnd =
    queued?.estimated_end ??
    created.estimated_end ??
    new Date(scheduledAt.getTime() + service.duration_minutes * 60_000).toISOString();

  const isGrooming = service.category === "grooming";
  const queueLabel = isGrooming && queueNumber ? `Antrean #${queueNumber} · ` : "";
  const estimate = formatDateTime(estimatedStart);

  await supabase.from("notifications").insert([
    {
      user_id: auth.user.id,
      audience: "user",
      title: isGrooming ? "Booking grooming terkonfirmasi" : "Booking layanan terkonfirmasi",
      body: `${queueLabel}${service.name} untuk ${pet.name} pada ${estimate}. Estimasi selesai ${formatTime(
        new Date(estimatedEnd).toLocaleTimeString("en-GB", {
          timeZone: "Asia/Jakarta",
          hour12: false,
          hour: "2-digit",
          minute: "2-digit",
        }),
      )} WIB.`,
      link: "/akun/layanan",
    },
    {
      audience: "admin",
      title: isGrooming ? "Booking grooming baru" : "Booking layanan baru",
      body: `${queueLabel}${service.name} · ${pet.name} · ${data.date} ${data.time}${
        assignedStaff ? ` · ${assignedStaff.name}` : ""
      }`,
      link: isGrooming ? "/admin/layanan/antrean" : "/admin/layanan",
    },
  ]);

  revalidatePath("/akun/layanan");
  revalidatePath("/admin/layanan");
  revalidatePath("/admin/layanan/antrean");
  redirect(
    isGrooming && queueNumber
      ? `/akun/layanan?status=booking-dibuat&antrean=${queueNumber}`
      : "/akun/layanan?status=booking-dibuat",
  );
}
