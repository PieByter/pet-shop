import "server-only";

import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import type {
  Address,
  AdoptionApplication,
  AdoptionFollowUp,
  CafeReservation,
  DailyReport,
  HotelBooking,
  NotificationItem,
  Order,
  OrderItem,
  Payment,
  Pet,
  ServiceBooking,
} from "@/lib/types";

type AdminClient = NonNullable<ReturnType<typeof createSupabaseAdminClient>>;

function client(): AdminClient | null {
  return createSupabaseAdminClient();
}

export async function getUserPets(userId: string): Promise<Pet[]> {
  const supabase = client();
  if (!supabase) return [];
  const { data } = await supabase
    .from("pets")
    .select("*")
    .eq("user_id", userId)
    .order("created_at");
  return (data as Pet[]) ?? [];
}

export async function getUserAddresses(userId: string): Promise<Address[]> {
  const supabase = client();
  if (!supabase) return [];
  const { data } = await supabase
    .from("addresses")
    .select("*")
    .eq("user_id", userId)
    .order("is_default", { ascending: false })
    .order("created_at");
  return (data as Address[]) ?? [];
}

export type OrderBundle = {
  order: Order;
  items: OrderItem[];
  payment: Payment | null;
};

export async function getUserOrders(userId: string): Promise<OrderBundle[]> {
  const supabase = client();
  if (!supabase) return [];

  const { data: orders } = await supabase
    .from("orders")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });

  if (!orders?.length) return [];
  const orderIds = orders.map((order) => order.id);

  const [{ data: items }, { data: payments }] = await Promise.all([
    supabase.from("order_items").select("*").in("order_id", orderIds),
    supabase
      .from("payments")
      .select("*")
      .eq("reference_type", "order")
      .in("reference_id", orderIds),
  ]);

  return (orders as Order[]).map((order) => ({
    order,
    items: ((items ?? []) as OrderItem[]).filter((item) => item.order_id === order.id),
    payment:
      ((payments ?? []) as Payment[]).find((payment) => payment.reference_id === order.id) ?? null,
  }));
}

export async function getOrderForUser(
  userId: string,
  orderNumber: string,
): Promise<OrderBundle | null> {
  const supabase = client();
  if (!supabase) return null;

  const { data: order } = await supabase
    .from("orders")
    .select("*")
    .eq("order_number", orderNumber)
    .eq("user_id", userId)
    .maybeSingle();

  if (!order) return null;

  const [{ data: items }, { data: payment }] = await Promise.all([
    supabase.from("order_items").select("*").eq("order_id", order.id).order("created_at"),
    supabase
      .from("payments")
      .select("*")
      .eq("reference_type", "order")
      .eq("reference_id", order.id)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle(),
  ]);

  const itemRows = (items as OrderItem[]) ?? [];
  const variantIds = [...new Set(itemRows.map((item) => item.variant_id).filter(Boolean))] as string[];
  let enriched = itemRows;

  if (variantIds.length > 0) {
    const { data: variants } = await supabase
      .from("product_variants")
      .select("id, product_id")
      .in("id", variantIds);
    const variantMap = new Map(
      (variants ?? []).map((variant) => [variant.id as string, variant.product_id as string]),
    );
    const productIds = [...new Set([...variantMap.values()])];
    const { data: products } = await supabase
      .from("products")
      .select("id, slug")
      .in("id", productIds);
    const productMap = new Map(
      (products ?? []).map((product) => [product.id as string, product.slug as string]),
    );

    enriched = itemRows.map((item) => {
      const productId = item.variant_id ? variantMap.get(item.variant_id) : null;
      return {
        ...item,
        product_id: productId ?? null,
        product_slug: productId ? (productMap.get(productId) ?? null) : null,
      };
    });
  }

  return {
    order: order as Order,
    items: enriched,
    payment: (payment as Payment | null) ?? null,
  };
}

export async function getUserHotelBookings(userId: string): Promise<HotelBooking[]> {
  const supabase = client();
  if (!supabase) return [];
  const { data } = await supabase
    .from("hotel_bookings")
    .select("*, room_type:room_types(*), pet:pets(*), room:rooms(code)")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });
  return (data as HotelBooking[]) ?? [];
}

export async function getHotelBookingForUser(
  userId: string,
  id: string,
): Promise<{ booking: HotelBooking; reports: DailyReport[] } | null> {
  const supabase = client();
  if (!supabase) return null;

  const { data: booking } = await supabase
    .from("hotel_bookings")
    .select("*, room_type:room_types(*), pet:pets(*), room:rooms(code)")
    .eq("id", id)
    .eq("user_id", userId)
    .maybeSingle();

  if (!booking) return null;

  const { data: reports } = await supabase
    .from("daily_reports")
    .select("*")
    .eq("hotel_booking_id", id)
    .order("report_date", { ascending: false });

  return {
    booking: booking as HotelBooking,
    reports: (reports as DailyReport[]) ?? [],
  };
}

export async function getUserServiceBookings(userId: string): Promise<ServiceBooking[]> {
  const supabase = client();
  if (!supabase) return [];
  const { data } = await supabase
    .from("service_bookings")
    .select("*, service:services(*), staff:staff(*), pet:pets(*)")
    .eq("user_id", userId)
    .order("scheduled_at", { ascending: false });
  return (data as ServiceBooking[]) ?? [];
}

export type ApplicationBundle = AdoptionApplication & {
  followups: AdoptionFollowUp[];
};

export async function getUserApplications(userId: string): Promise<ApplicationBundle[]> {
  const supabase = client();
  if (!supabase) return [];
  const { data } = await supabase
    .from("adoption_applications")
    .select("*, pet:adoptable_pets(*), agreement:adoption_agreements(*)")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });

  if (!data?.length) return [];

  const { data: followups } = await supabase
    .from("adoption_followups")
    .select("*")
    .in("application_id", data.map((application) => application.id));

  return (data as unknown as AdoptionApplication[]).map((application) => ({
    ...application,
    followups: ((followups ?? []) as AdoptionFollowUp[]).filter(
      (followUp) => followUp.application_id === application.id,
    ),
  }));
}

export async function getUserApplication(
  userId: string,
  id: string,
): Promise<ApplicationBundle | null> {
  const supabase = client();
  if (!supabase) return null;

  const { data } = await supabase
    .from("adoption_applications")
    .select("*, pet:adoptable_pets(*), agreement:adoption_agreements(*)")
    .eq("id", id)
    .eq("user_id", userId)
    .maybeSingle();

  if (!data) return null;

  const { data: followups } = await supabase
    .from("adoption_followups")
    .select("*")
    .eq("application_id", id)
    .order("due_date");

  return {
    ...(data as unknown as AdoptionApplication),
    followups: (followups as AdoptionFollowUp[]) ?? [],
  };
}

export async function getUserCafeReservations(userId: string): Promise<CafeReservation[]> {
  const supabase = client();
  if (!supabase) return [];
  const { data } = await supabase
    .from("cafe_reservations")
    .select("*, slot:cafe_slots(*)")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });
  return (data as CafeReservation[]) ?? [];
}

export async function getUserNotifications(userId: string, limit = 20): Promise<NotificationItem[]> {
  const supabase = client();
  if (!supabase) return [];
  const { data } = await supabase
    .from("notifications")
    .select("*")
    .eq("user_id", userId)
    .eq("audience", "user")
    .order("created_at", { ascending: false })
    .limit(limit);
  return (data as NotificationItem[]) ?? [];
}

export type PaymentPageData = {
  payment: Payment;
  title: string;
  subtitle: string;
  backHref: string;
  backLabel: string;
  referenceExists: boolean;
};

export async function getPaymentPageData(
  userId: string,
  referenceNumber: string,
): Promise<PaymentPageData | null> {
  const supabase = client();
  if (!supabase) return null;

  const { data } = await supabase
    .from("payments")
    .select("*")
    .eq("reference_number", referenceNumber)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  const payment = (data as Payment | null) ?? null;
  if (!payment) return null;

  if (payment.reference_type === "order") {
    const { data: order } = await supabase
      .from("orders")
      .select("id, order_number, user_id, total")
      .eq("order_number", referenceNumber)
      .eq("user_id", userId)
      .maybeSingle();
    if (!order) return null;
    return {
      payment,
      title: `Pesanan ${order.order_number}`,
      subtitle: "Pembayaran pesanan toko Pawnesia",
      backHref: `/pesanan/${order.order_number}`,
      backLabel: "Lihat pesanan",
      referenceExists: true,
    };
  }

  if (payment.reference_type === "hotel_booking") {
    const { data: booking } = await supabase
      .from("hotel_bookings")
      .select("id, booking_number, user_id")
      .eq("booking_number", referenceNumber)
      .eq("user_id", userId)
      .maybeSingle();
    if (!booking) return null;
    return {
      payment,
      title: `Deposit ${booking.booking_number}`,
      subtitle: "Deposit reservasi pet hotel",
      backHref: `/akun/hotel/${booking.id}`,
      backLabel: "Lihat reservasi",
      referenceExists: true,
    };
  }

  if (payment.reference_type === "adoption") {
    const { data: application } = await supabase
      .from("adoption_applications")
      .select("id, application_number, user_id")
      .eq("application_number", referenceNumber)
      .eq("user_id", userId)
      .maybeSingle();
    if (!application) return null;
    return {
      payment,
      title: `Biaya adopsi ${application.application_number}`,
      subtitle: "Biaya vaksin & perawatan",
      backHref: `/akun/adopsi/${application.id}`,
      backLabel: "Lihat pengajuan",
      referenceExists: true,
    };
  }

  return {
    payment,
    title: referenceNumber,
    subtitle: "Pembayaran Pawnesia",
    backHref: "/akun",
    backLabel: "Kembali ke akun",
    referenceExists: false,
  };
}

export async function getAccountOverview(userId: string) {
  const [pets, orders, hotelBookings, applications, reservations] = await Promise.all([
    getUserPets(userId),
    getUserOrders(userId),
    getUserHotelBookings(userId),
    getUserApplications(userId),
    getUserCafeReservations(userId),
  ]);

  return {
    pets,
    orders,
    hotelBookings,
    applications,
    reservations,
    counts: {
      pets: pets.length,
      orders: orders.length,
      activeBookings:
        hotelBookings.filter((booking) => ["pending_payment", "confirmed", "checked_in"].includes(booking.status))
          .length +
        applications.filter((application) => ["submitted", "reviewing", "interview"].includes(application.status))
          .length,
      adoptionApplications: applications.length,
      totalSpent: orders
        .filter((bundle) => bundle.order.status !== "cancelled")
        .reduce((total, bundle) => total + Number(bundle.order.total), 0),
    },
  };
}
