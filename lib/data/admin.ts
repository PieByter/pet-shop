import "server-only";

import {
  demoApplications,
  demoCafeOrders,
  demoHotelBookings,
  demoMenuItems,
  demoOrders,
  demoProducts,
  demoServiceBookings,
  demoVouchers,
} from "@/lib/demo-data";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import type {
  AdoptablePet,
  AdoptionApplication,
  CafeOrder,
  CafeReservation,
  Category,
  DailyReport,
  HotelBooking,
  MenuItem,
  NotificationItem,
  Order,
  OrderItem,
  Payment,
  ProductWithDetails,
  Profile,
  RoomType,
  ServiceBooking,
  Voucher,
} from "@/lib/types";

type AdminClient = NonNullable<ReturnType<typeof createSupabaseAdminClient>>;

function getClient(): AdminClient | null {
  return createSupabaseAdminClient();
}

function normalizeAdminProduct(row: Record<string, unknown>): ProductWithDetails {
  const variants = Array.isArray(row.variants)
    ? (row.variants as Record<string, unknown>[]).map((variant) => ({
        ...variant,
        price: Number(variant.price ?? 0),
        stock: Number(variant.stock ?? 0),
        weight_grams: Number(variant.weight_grams ?? 0),
      }))
    : [];
  return {
    ...(row as unknown as ProductWithDetails),
    base_price: Number(row.base_price ?? 0),
    rating: Number(row.rating ?? 0),
    review_count: Number(row.review_count ?? 0),
    weight_grams: Number(row.weight_grams ?? 0),
    category: (row.category as Category | null) ?? null,
    variants: variants as ProductWithDetails["variants"],
  };
}

export type AdminDashboardData = {
  demo: boolean;
  metrics: {
    revenue: number;
    ordersToday: number;
    pendingOrders: number;
    lowStock: number;
    hotelUpcoming: number;
    adoptionPending: number;
    activeCafeOrders: number;
  };
  revenueSeries: { label: string; value: number }[];
  recentOrders: (Order & { customer_name?: string | null })[];
  lowStockVariants: { id: string; name: string; stock: number; product_name: string }[];
  recentApplications: (AdoptionApplication & { pet_name?: string | null })[];
  hotelArrivals: HotelBooking[];
  notifications: NotificationItem[];
};

function dayLabel(date: string): string {
  return new Date(`${date}T00:00:00+07:00`).toLocaleDateString("id-ID", { weekday: "short" });
}

export async function getAdminDashboard(): Promise<AdminDashboardData> {
  const supabase = getClient();
  if (!supabase) {
    const revenue = demoOrders
      .filter((order) => order.status !== "cancelled")
      .reduce((total, order) => total + Number(order.total), 0);
    const series = Array.from({ length: 7 }).map((_, index) => {
      const date = new Date();
      date.setDate(date.getDate() - (6 - index));
      return {
        label: dayLabel(date.toISOString().slice(0, 10)),
        value: [420000, 780000, 560000, 1200000, 890000, 1450000, 630000][index] ?? 0,
      };
    });
    return {
      demo: true,
      metrics: {
        revenue: 5_930_000,
        ordersToday: 4,
        pendingOrders: 1,
        lowStock: 3,
        hotelUpcoming: 2,
        adoptionPending: 2,
        activeCafeOrders: 2,
      },
      revenueSeries: series,
      recentOrders: demoOrders,
      lowStockVariants: [
        { id: "var-2b", name: "4 kg", stock: 6, product_name: "Royal Canin Kitten" },
        { id: "var-14a", name: "30 cm", stock: 5, product_name: "Aquarium Starter Kit" },
        { id: "var-9c", name: "L", stock: 9, product_name: "Harness Anjing Explorer" },
      ],
      recentApplications: demoApplications,
      hotelArrivals: demoHotelBookings,
      notifications: [
        {
          id: "notif-demo-1",
          user_id: null,
          audience: "admin",
          title: "Pesanan baru dibayar",
          body: "PS-260609-A1B2C3 · pembayaran terverifikasi otomatis.",
          link: "/admin/pesanan",
          is_read: false,
          created_at: new Date(Date.now() - 1000 * 60 * 20).toISOString(),
        },
        {
          id: "notif-demo-2",
          user_id: null,
          audience: "admin",
          title: "Stok menipis",
          body: "Royal Canin Kitten · varian 4 kg tersisa 6 unit.",
          link: "/admin/produk",
          is_read: false,
          created_at: new Date(Date.now() - 1000 * 60 * 90).toISOString(),
        },
        {
          id: "notif-demo-3",
          user_id: null,
          audience: "admin",
          title: "Reservasi hotel baru",
          body: "Mochi · 10 Des → 12 Des · Cat Suite.",
          link: "/admin/hotel",
          is_read: true,
          created_at: new Date(Date.now() - 1000 * 60 * 180).toISOString(),
        },
      ],
    };
  }

  const today = new Date().toISOString().slice(0, 10);
  const sevenDaysAgo = new Date(Date.now() - 6 * 86_400_000).toISOString();

  const [
    { data: orders },
    { data: products },
    { data: variants },
    { data: hotelBookings },
    { data: applications },
    { data: cafeOrders },
    { data: notifications },
  ] = await Promise.all([
    supabase
      .from("orders")
      .select("*, customer:profiles(full_name)")
      .order("created_at", { ascending: false })
      .limit(200),
    supabase.from("products").select("id, is_active").eq("is_active", true),
    supabase
      .from("product_variants")
      .select("id, name, stock, product:products(name)")
      .eq("is_active", true)
      .lte("stock", 10)
      .order("stock")
      .limit(20),
    supabase
      .from("hotel_bookings")
      .select("*, room_type:room_types(name), pet:pets(name)")
      .in("status", ["confirmed", "checked_in"])
      .gte("check_out", today)
      .order("check_in")
      .limit(5),
    supabase
      .from("adoption_applications")
      .select("*, pet:adoptable_pets(name)")
      .in("status", ["submitted", "reviewing", "interview"])
      .order("created_at", { ascending: false })
      .limit(5),
    supabase
      .from("cafe_orders")
      .select("id, status")
      .in("status", ["pending", "preparing", "ready"]),
    supabase
      .from("notifications")
      .select("*")
      .eq("audience", "admin")
      .order("created_at", { ascending: false })
      .limit(5),
  ]);

  const orderRows = (orders ?? []) as (Order & { customer?: { full_name?: string } | null })[];
  const revenue = orderRows
    .filter((order) => order.status !== "cancelled")
    .reduce((total, order) => total + Number(order.total), 0);
  const ordersToday = orderRows.filter((order) => order.created_at.slice(0, 10) === today).length;
  const pendingOrders = orderRows.filter((order) => order.status === "pending_payment").length;

  const seriesMap = new Map<string, number>();
  for (let index = 6; index >= 0; index -= 1) {
    const date = new Date(Date.now() - index * 86_400_000).toISOString().slice(0, 10);
    seriesMap.set(date, 0);
  }
  orderRows
    .filter((order) => order.created_at >= sevenDaysAgo && order.status !== "cancelled")
    .forEach((order) => {
      const date = order.created_at.slice(0, 10);
      if (seriesMap.has(date)) {
        seriesMap.set(date, (seriesMap.get(date) ?? 0) + Number(order.total));
      }
    });

  const recentOrders = orderRows.slice(0, 6).map((order) => ({
    ...order,
    customer_name: order.customer?.full_name ?? null,
  }));

  const lowStockVariants = ((variants ?? []) as unknown as {
    id: string;
    name: string;
    stock: number;
    product?: { name?: string } | null;
  }[]).map((variant) => ({
    id: variant.id,
    name: variant.name,
    stock: Number(variant.stock),
    product_name: variant.product?.name ?? "Produk",
  }));

  return {
    demo: false,
    metrics: {
      revenue,
      ordersToday,
      pendingOrders,
      lowStock: lowStockVariants.filter((variant) => variant.stock <= 5).length,
      hotelUpcoming: hotelBookings?.length ?? 0,
      adoptionPending: applications?.length ?? 0,
      activeCafeOrders: cafeOrders?.length ?? 0,
    },
    revenueSeries: [...seriesMap.entries()].map(([date, value]) => ({
      label: dayLabel(date),
      value,
    })),
    recentOrders,
    lowStockVariants,
    recentApplications: (applications ?? []) as unknown as AdminDashboardData["recentApplications"],
    hotelArrivals: (hotelBookings ?? []) as unknown as HotelBooking[],
    notifications: (notifications as NotificationItem[]) ?? [],
  };
}

export async function getAdminProducts(): Promise<{
  demo: boolean;
  products: ProductWithDetails[];
  categories: Category[];
  totalStock: number;
  lowStock: number;
}> {
  const supabase = getClient();
  if (!supabase) {
    return {
      demo: true,
      products: demoProducts,
      categories: [],
      totalStock: demoProducts.reduce(
        (total, product) => total + product.variants.reduce((sum, variant) => sum + variant.stock, 0),
        0,
      ),
      lowStock: demoProducts.filter((product) =>
        product.variants.some((variant) => variant.stock <= 5),
      ).length,
    };
  }

  const [{ data: products }, { data: categories }] = await Promise.all([
    supabase
      .from("products")
      .select("*, category:categories(*), variants:product_variants(*)")
      .order("created_at", { ascending: false }),
    supabase.from("categories").select("*").order("sort_order"),
  ]);

  const normalized = (products ?? []).map((row) => normalizeAdminProduct(row as Record<string, unknown>));
  return {
    demo: false,
    products: normalized,
    categories: (categories as Category[]) ?? [],
    totalStock: normalized.reduce(
      (total, product) => total + product.variants.reduce((sum, variant) => sum + variant.stock, 0),
      0,
    ),
    lowStock: normalized.filter((product) =>
      product.variants.some((variant) => variant.stock <= 5),
    ).length,
  };
}

export type AdminOrder = Order & {
  customer_name?: string | null;
  customer_phone?: string | null;
  items?: OrderItem[];
  payment?: Payment | null;
};

export async function getAdminOrders(status?: string): Promise<{ demo: boolean; orders: AdminOrder[] }> {
  const supabase = getClient();
  if (!supabase) {
    return { demo: true, orders: demoOrders };
  }

  let query = supabase
    .from("orders")
    .select("*, customer:profiles(full_name, phone), items:order_items(*)")
    .order("created_at", { ascending: false });
  if (status && status !== "all") query = query.eq("status", status);

  const { data, error } = await query;
  if (error) {
    console.error("getAdminOrders", error.message);
    return { demo: false, orders: [] };
  }

  return {
    demo: false,
    orders: ((data ?? []) as unknown as (AdminOrder & { customer?: { full_name?: string; phone?: string } | null })[]).map(
      (order) => ({
        ...order,
        customer_name: order.customer?.full_name ?? null,
        customer_phone: order.customer?.phone ?? null,
      }),
    ),
  };
}

export async function getAdminOrder(id: string): Promise<{ demo: boolean; order: AdminOrder | null }> {
  const supabase = getClient();
  if (!supabase) {
    const order = demoOrders.find((item) => item.id === id) ?? demoOrders[0];
    const items = demoProducts.slice(0, 2).map((product, index) => {
      const variant = product.variants[0];
      return {
        id: `demo-item-${index}`,
        order_id: order.id,
        variant_id: variant?.id ?? null,
        product_name: product.name,
        variant_name: variant?.name ?? "Reguler",
        sku: variant?.sku ?? null,
        unit_price: Number(variant?.price ?? product.base_price),
        quantity: index === 0 ? 1 : 2,
        line_total: Number(variant?.price ?? product.base_price) * (index === 0 ? 1 : 2),
        image_url: product.image_url,
        weight_grams: variant?.weight_grams ?? product.weight_grams,
      };
    });
    return { demo: true, order: { ...order, items } };
  }

  const { data } = await supabase
    .from("orders")
    .select("*, customer:profiles(full_name, phone), items:order_items(*)")
    .eq("id", id)
    .maybeSingle();

  if (!data) return { demo: false, order: null };

  const { data: payment } = await supabase
    .from("payments")
    .select("*")
    .eq("reference_type", "order")
    .eq("reference_id", id)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  const order = data as unknown as AdminOrder & {
    customer?: { full_name?: string; phone?: string } | null;
  };

  return {
    demo: false,
    order: {
      ...order,
      customer_name: order.customer?.full_name ?? null,
      customer_phone: order.customer?.phone ?? null,
      payment: (payment as Payment | null) ?? null,
    },
  };
}

export type AdminHotelBooking = HotelBooking & {
  customer_name?: string | null;
  customer_phone?: string | null;
  reports?: DailyReport[];
};

export async function getAdminHotelBookings(): Promise<{ demo: boolean; bookings: AdminHotelBooking[] }> {
  const supabase = getClient();
  if (!supabase) return { demo: true, bookings: demoHotelBookings };

  const { data } = await supabase
    .from("hotel_bookings")
    .select("*, room_type:room_types(*), pet:pets(*), customer:profiles(full_name, phone), room:rooms(code)")
    .order("created_at", { ascending: false });
  return {
    demo: false,
    bookings: ((data ?? []) as unknown as (AdminHotelBooking & { customer?: { full_name?: string; phone?: string } | null })[]).map(
      (booking) => ({
        ...booking,
        customer_name: booking.customer?.full_name ?? null,
        customer_phone: booking.customer?.phone ?? null,
      }),
    ),
  };
}

export async function getAdminHotelBooking(
  id: string,
): Promise<{ demo: boolean; booking: AdminHotelBooking | null }> {
  const supabase = getClient();
  if (!supabase) {
    return { demo: true, booking: demoHotelBookings.find((booking) => booking.id === id) ?? demoHotelBookings[0] };
  }

  const { data } = await supabase
    .from("hotel_bookings")
    .select("*, room_type:room_types(*), pet:pets(*), customer:profiles(full_name, phone), room:rooms(code)")
    .eq("id", id)
    .maybeSingle();

  if (!data) return { demo: false, booking: null };

  const { data: reports } = await supabase
    .from("daily_reports")
    .select("*")
    .eq("hotel_booking_id", id)
    .order("report_date", { ascending: false });

  const booking = data as unknown as AdminHotelBooking & {
    customer?: { full_name?: string; phone?: string } | null;
  };
  return {
    demo: false,
    booking: {
      ...booking,
      customer_name: booking.customer?.full_name ?? null,
      customer_phone: booking.customer?.phone ?? null,
      reports: (reports as DailyReport[]) ?? [],
    },
  };
}

export async function getAdminRoomTypes(): Promise<{
  demo: boolean;
  roomTypes: (RoomType & { rooms?: { id: string; code: string; is_active: boolean }[] })[];
}> {
  const supabase = getClient();
  if (!supabase) {
    return {
      demo: true,
      roomTypes: [
        { id: "rt-1", slug: "cat-suite", name: "Cat Suite", description: null, species: "kucing", size_label: "Kucing", capacity: 2, price_per_night: 175000, facilities: [], image_url: null, is_active: true, rooms: [{ id: "r1", code: "CAT-01", is_active: true }] },
      ],
    };
  }
  const { data } = await supabase
    .from("room_types")
    .select("*, rooms(*)")
    .order("price_per_night");
  return { demo: false, roomTypes: (data as unknown as (RoomType & { rooms?: { id: string; code: string; is_active: boolean }[] })[]) ?? [] };
}

export type AdminServiceBooking = ServiceBooking & {
  customer_name?: string | null;
  pet_name?: string | null;
};

export async function getAdminServiceBookings(): Promise<{
  demo: boolean;
  bookings: AdminServiceBooking[];
}> {
  const supabase = getClient();
  if (!supabase) return { demo: true, bookings: demoServiceBookings };

  const { data } = await supabase
    .from("service_bookings")
    .select("*, service:services(*), staff:staff(*), pet:pets(*), customer:profiles(full_name)")
    .order("scheduled_at", { ascending: false });
  return {
    demo: false,
    bookings: ((data ?? []) as unknown as (AdminServiceBooking & { customer?: { full_name?: string } | null })[]).map(
      (booking) => ({
        ...booking,
        customer_name: booking.customer?.full_name ?? null,
        pet_name: booking.pet?.name ?? null,
      }),
    ),
  };
}

export async function getAdminServices(): Promise<{
  demo: boolean;
  services: import("@/lib/types").Service[];
  staff: import("@/lib/types").Staff[];
}> {
  const supabase = getClient();
  if (!supabase) {
    const { demoServices, demoStaff } = await import("@/lib/demo-data");
    return { demo: true, services: demoServices, staff: demoStaff };
  }
  const [{ data: services }, { data: staff }] = await Promise.all([
    supabase.from("services").select("*").order("category").order("name"),
    supabase.from("staff").select("*").order("name"),
  ]);
  return {
    demo: false,
    services: (services as import("@/lib/types").Service[]) ?? [],
    staff: (staff as import("@/lib/types").Staff[]) ?? [],
  };
}

export async function getAdminAdoptionPets(): Promise<{ demo: boolean; pets: AdoptablePet[] }> {
  const supabase = getClient();
  if (!supabase) {
    const { demoAdoptablePets } = await import("@/lib/demo-data");
    return { demo: true, pets: demoAdoptablePets };
  }
  const { data } = await supabase.from("adoptable_pets").select("*").order("created_at", { ascending: false });
  return { demo: false, pets: (data as AdoptablePet[]) ?? [] };
}

export type AdminApplication = AdoptionApplication & {
  applicant_name?: string | null;
  applicant_phone?: string | null;
};

export async function getAdminApplications(status?: string): Promise<{
  demo: boolean;
  applications: AdminApplication[];
}> {
  const supabase = getClient();
  if (!supabase) {
    return {
      demo: true,
      applications: demoApplications.map((application) => ({
        ...application,
        applicant_name: application.applicant_name,
      })),
    };
  }

  let query = supabase
    .from("adoption_applications")
    .select("*, pet:adoptable_pets(*), agreement:adoption_agreements(*), applicant:profiles(full_name, phone)")
    .order("created_at", { ascending: false });
  if (status && status !== "all") query = query.eq("status", status);
  const { data } = await query;

  return {
    demo: false,
    applications: ((data ?? []) as unknown as (AdminApplication & { applicant?: { full_name?: string; phone?: string } | null })[]).map(
      (application) => ({
        ...application,
        applicant_name: application.applicant?.full_name ?? application.full_name,
        applicant_phone: application.applicant?.phone ?? application.phone,
      }),
    ),
  };
}

export async function getAdminApplication(
  id: string,
): Promise<{ demo: boolean; application: AdminApplication | null }> {
  const supabase = getClient();
  if (!supabase) {
    return {
      demo: true,
      application: demoApplications.find((application) => application.id === id) ?? demoApplications[0],
    };
  }
  const { data } = await supabase
    .from("adoption_applications")
    .select("*, pet:adoptable_pets(*), agreement:adoption_agreements(*), applicant:profiles(full_name, phone)")
    .eq("id", id)
    .maybeSingle();
  if (!data) return { demo: false, application: null };

  const application = data as unknown as AdminApplication & {
    applicant?: { full_name?: string; phone?: string } | null;
  };
  return {
    demo: false,
    application: {
      ...application,
      applicant_name: application.applicant?.full_name ?? application.full_name,
      applicant_phone: application.applicant?.phone ?? application.phone,
    },
  };
}

export async function getAdminCafeData(): Promise<{
  demo: boolean;
  menu: MenuItem[];
  reservations: (CafeReservation & { user_name?: string | null })[];
  orders: (CafeOrder & { table_code?: string; items?: CafeOrder["items"] })[];
}> {
  const supabase = getClient();
  if (!supabase) {
    return {
      demo: true,
      menu: demoMenuItems,
      reservations: [],
      orders: demoCafeOrders,
    };
  }

  const [{ data: menu }, { data: reservations }, { data: orders }] = await Promise.all([
    supabase.from("menu_items").select("*").order("category").order("name"),
    supabase
      .from("cafe_reservations")
      .select("*, slot:cafe_slots(*), user:profiles(full_name)")
      .order("created_at", { ascending: false })
      .limit(50),
    supabase
      .from("cafe_orders")
      .select("*, table:cafe_tables(code, name), items:cafe_order_items(*)")
      .order("created_at", { ascending: false })
      .limit(50),
  ]);

  return {
    demo: false,
    menu: (menu as MenuItem[]) ?? [],
    reservations: ((reservations ?? []) as unknown as (CafeReservation & { user?: { full_name?: string } | null })[]).map(
      (reservation) => ({ ...reservation, user_name: reservation.user?.full_name ?? reservation.name }),
    ),
    orders: ((orders ?? []) as unknown as (CafeOrder & { table?: { code?: string } | null })[]).map(
      (order) => ({
        ...order,
        table_code: order.table?.code ?? "—",
      }),
    ),
  };
}

export async function getAdminVouchers(): Promise<{ demo: boolean; vouchers: Voucher[] }> {
  const supabase = getClient();
  if (!supabase) return { demo: true, vouchers: demoVouchers };
  const { data } = await supabase.from("vouchers").select("*").order("created_at", { ascending: false });
  return { demo: false, vouchers: (data as Voucher[]) ?? [] };
}

export async function getAdminCustomers(): Promise<{ demo: boolean; customers: Profile[] }> {
  const supabase = getClient();
  if (!supabase) return { demo: true, customers: [] };
  const { data } = await supabase.from("profiles").select("*").order("created_at", { ascending: false });
  return { demo: false, customers: (data as Profile[]) ?? [] };
}
