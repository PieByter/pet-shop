import "server-only";

import { createSupabaseAnonClient } from "@/lib/supabase/admin";
import {
  demoAdoptablePets,
  demoCafeSlots,
  demoCategories,
  demoEvents,
  demoMenuItems,
  demoProducts,
  demoReviews,
  demoRoomTypes,
  demoServices,
  demoStaff,
  demoTestimonials,
} from "@/lib/demo-data";
import type {
  AdoptablePet,
  CafeSlot,
  Category,
  EventItem,
  MenuItem,
  ProductWithDetails,
  Review,
  RoomType,
  Service,
  Staff,
} from "@/lib/types";
import { todayJakarta } from "@/lib/utils";

export type CatalogFilters = {
  q?: string;
  category?: string;
  species?: string;
  age?: string;
  brand?: string;
  minPrice?: number;
  maxPrice?: number;
  rating?: number;
  sort?: string;
};

const toNumber = (value: unknown): number => Number(value ?? 0);

type SupabaseErrorLike = { message?: string } | null | undefined;

function isConnectionFailure(error: SupabaseErrorLike): boolean {
  const message = (error?.message ?? "").toLowerCase();
  return [
    "fetch failed",
    "failed to fetch",
    "networkerror",
    "econnrefused",
    "enotfound",
    "etimedout",
    "socket hang up",
    "timeout",
  ].some((fragment) => message.includes(fragment));
}

function shouldUseDemoFallback(label: string, error: SupabaseErrorLike): boolean {
  if (!error) return false;
  if (isConnectionFailure(error)) return true;
  console.error(label, error.message);
  return false;
}

function normalizeProduct(row: Record<string, unknown>): ProductWithDetails {
  const variants = Array.isArray(row.variants)
    ? (row.variants as Record<string, unknown>[])
        .filter((variant) => variant.is_active !== false)
        .map((variant) => ({
          ...variant,
          price: toNumber(variant.price),
          stock: toNumber(variant.stock),
          weight_grams: toNumber(variant.weight_grams),
        }))
    : [];

  return {
    ...(row as unknown as ProductWithDetails),
    base_price: toNumber(row.base_price),
    rating: toNumber(row.rating),
    review_count: toNumber(row.review_count),
    weight_grams: toNumber(row.weight_grams),
    category: (row.category as Category | null) ?? null,
    variants: variants as ProductWithDetails["variants"],
  };
}

export async function getCategories(): Promise<{ categories: Category[]; demo: boolean }> {
  const supabase = createSupabaseAnonClient();
  if (!supabase) return { categories: demoCategories, demo: true };

  const { data, error } = await supabase
    .from("categories")
    .select("id, slug, name, description, emoji, sort_order")
    .order("sort_order");

  if (error) {
    if (shouldUseDemoFallback("getCategories", error)) {
      return { categories: demoCategories, demo: true };
    }
    return { categories: [], demo: false };
  }

  return { categories: (data as Category[]) ?? [], demo: false };
}

function filterProducts(
  products: ProductWithDetails[],
  filters: CatalogFilters,
): ProductWithDetails[] {
  const search = filters.q?.trim().toLowerCase();
  let result = products.filter((product) => product.is_active && product.variants.length > 0);

  if (search) {
    result = result.filter(
      (product) =>
        product.name.toLowerCase().includes(search) ||
        product.brand?.toLowerCase().includes(search) ||
        product.description?.toLowerCase().includes(search),
    );
  }

  if (filters.category) {
    result = result.filter((product) => product.category?.slug === filters.category);
  }

  if (filters.species) {
    result = result.filter((product) => product.species.includes(filters.species as string));
  }

  if (filters.age) {
    result = result.filter((product) => product.age_group === filters.age);
  }

  if (filters.brand) {
    result = result.filter((product) => product.brand === filters.brand);
  }

  if (typeof filters.minPrice === "number") {
    result = result.filter((product) =>
      product.variants.some((variant) => variant.price >= (filters.minPrice as number)),
    );
  }

  if (typeof filters.maxPrice === "number") {
    result = result.filter((product) =>
      product.variants.some((variant) => variant.price <= (filters.maxPrice as number)),
    );
  }

  if (filters.rating) {
    result = result.filter((product) => product.rating >= (filters.rating as number));
  }

  const lowestPrice = (product: ProductWithDetails) =>
    Math.min(...product.variants.map((variant) => variant.price));

  switch (filters.sort) {
    case "price-asc":
      return [...result].sort((a, b) => lowestPrice(a) - lowestPrice(b));
    case "price-desc":
      return [...result].sort((a, b) => lowestPrice(b) - lowestPrice(a));
    case "rating":
      return [...result].sort((a, b) => b.rating - a.rating);
    case "popular":
      return [...result].sort((a, b) => b.review_count - a.review_count);
    default:
      return result;
  }
}

export async function getCatalog(filters: CatalogFilters = {}): Promise<{
  products: ProductWithDetails[];
  brands: string[];
  demo: boolean;
}> {
  const supabase = createSupabaseAnonClient();
  if (!supabase) {
    return {
      products: filterProducts(demoProducts, filters),
      brands: [...new Set(demoProducts.map((product) => product.brand).filter(Boolean))] as string[],
      demo: true,
    };
  }

  const { data, error } = await supabase
    .from("products")
    .select("*, category:categories(*), variants:product_variants(*)")
    .eq("is_active", true)
    .order("created_at", { ascending: false })
    .limit(200);

  if (error) {
    if (shouldUseDemoFallback("getCatalog", error)) {
      return {
        products: filterProducts(demoProducts, filters),
        brands: [...new Set(demoProducts.map((product) => product.brand).filter(Boolean))] as string[],
        demo: true,
      };
    }
    return { products: [], brands: [], demo: false };
  }

  const products = (data ?? []).map((row) => normalizeProduct(row as Record<string, unknown>));
  return {
    products: filterProducts(products, filters),
    brands: [...new Set(products.map((product) => product.brand).filter(Boolean))] as string[],
    demo: false,
  };
}

export async function getFeaturedProducts(limit = 8): Promise<{
  products: ProductWithDetails[];
  demo: boolean;
}> {
  const { products, demo } = await getCatalog({ sort: "popular" });
  const featured = products.filter((product) => product.is_featured);
  return { products: (featured.length > 0 ? featured : products).slice(0, limit), demo };
}

export async function getProductBySlug(slug: string): Promise<{
  product: ProductWithDetails | null;
  reviews: Review[];
  related: ProductWithDetails[];
  demo: boolean;
}> {
  const supabase = createSupabaseAnonClient();
  if (!supabase) {
    const product = demoProducts.find((item) => item.slug === slug) ?? null;
    return {
      product,
      reviews: demoReviews.filter((review) => review.product_id === product?.id),
      related: demoProducts
        .filter((item) => item.id !== product?.id && item.category_id === product?.category_id)
        .slice(0, 4),
      demo: true,
    };
  }

  const { data, error } = await supabase
    .from("products")
    .select("*, category:categories(*), variants:product_variants(*)")
    .eq("slug", slug)
    .eq("is_active", true)
    .maybeSingle();

  if (error || !data) {
    if (shouldUseDemoFallback("getProductBySlug", error)) {
      const demoProduct = demoProducts.find((item) => item.slug === slug) ?? null;
      return {
        product: demoProduct,
        reviews: demoReviews.filter((review) => review.product_id === demoProduct?.id),
        related: demoProducts
          .filter(
            (item) =>
              item.id !== demoProduct?.id && item.category_id === demoProduct?.category_id,
          )
          .slice(0, 4),
        demo: true,
      };
    }
    return { product: null, reviews: [], related: [], demo: false };
  }

  const product = normalizeProduct(data as Record<string, unknown>);

  const { data: reviewRows } = await supabase
    .from("reviews")
    .select("id, user_id, product_id, rating, comment, reviewer_name, created_at")
    .eq("product_id", product.id)
    .eq("is_published", true)
    .order("created_at", { ascending: false })
    .limit(12);

  const { data: relatedRows } = await supabase
    .from("products")
    .select("*, category:categories(*), variants:product_variants(*)")
    .eq("category_id", product.category_id)
    .eq("is_active", true)
    .neq("id", product.id)
    .limit(4);

  return {
    product,
    reviews: (reviewRows as Review[]) ?? [],
    related: (relatedRows ?? []).map((row) => normalizeProduct(row as Record<string, unknown>)),
    demo: false,
  };
}

export async function getPublicServices(): Promise<{ services: Service[]; staff: Staff[]; demo: boolean }> {
  const supabase = createSupabaseAnonClient();
  if (!supabase) return { services: demoServices, staff: demoStaff, demo: true };

  const [{ data: services, error }, { data: staff }] = await Promise.all([
    supabase.from("services").select("*").eq("is_active", true).order("price"),
    supabase.from("staff").select("*").eq("is_active", true).order("name"),
  ]);

  if (error) {
    if (shouldUseDemoFallback("getPublicServices", error)) {
      return { services: demoServices, staff: demoStaff, demo: true };
    }
    return { services: [], staff: [], demo: false };
  }

  return {
    services: (services as Service[]) ?? [],
    staff: (staff as Staff[]) ?? [],
    demo: false,
  };
}

export async function getPublicRoomTypes(): Promise<{ rooms: RoomType[]; demo: boolean }> {
  const supabase = createSupabaseAnonClient();
  if (!supabase) return { rooms: demoRoomTypes, demo: true };

  const { data, error } = await supabase
    .from("room_types")
    .select("*")
    .eq("is_active", true)
    .order("price_per_night");

  if (error) {
    if (shouldUseDemoFallback("getPublicRoomTypes", error)) {
      return { rooms: demoRoomTypes, demo: true };
    }
    return { rooms: [], demo: false };
  }

  return { rooms: (data as RoomType[]) ?? [], demo: false };
}

export type AdoptionFilters = {
  species?: string;
  sex?: string;
  size?: string;
  age?: string;
  city?: string;
  q?: string;
};

export async function getAdoptablePets(filters: AdoptionFilters = {}): Promise<{
  pets: AdoptablePet[];
  demo: boolean;
}> {
  const supabase = createSupabaseAnonClient();
  let pets: AdoptablePet[];
  let demo = false;

  if (!supabase) {
    pets = demoAdoptablePets;
    demo = true;
  } else {
    const { data, error } = await supabase
      .from("adoptable_pets")
      .select("*")
      .in("status", ["available", "in_process"])
      .order("is_featured", { ascending: false })
      .order("created_at", { ascending: false });

    if (error) {
      if (shouldUseDemoFallback("getAdoptablePets", error)) {
        pets = demoAdoptablePets;
        demo = true;
      } else {
        return { pets: [], demo: false };
      }
    } else {
      pets = (data as AdoptablePet[]) ?? [];
    }
  }

  if (filters.species) pets = pets.filter((pet) => pet.species === filters.species);
  if (filters.sex) pets = pets.filter((pet) => pet.sex === filters.sex);
  if (filters.size) pets = pets.filter((pet) => pet.size === filters.size);
  if (filters.city) pets = pets.filter((pet) => pet.city === filters.city);
  if (filters.q) {
    const q = filters.q.toLowerCase();
    pets = pets.filter(
      (pet) =>
        pet.name.toLowerCase().includes(q) ||
        pet.breed?.toLowerCase().includes(q) ||
        pet.temperament?.toLowerCase().includes(q),
    );
  }
  if (filters.age) {
    pets = pets.filter((pet) => {
      if (filters.age === "anak") return (pet.age_months ?? 0) < 12;
      if (filters.age === "dewasa") return (pet.age_months ?? 0) >= 12 && (pet.age_months ?? 0) < 84;
      return (pet.age_months ?? 0) >= 84;
    });
  }

  return { pets, demo };
}

export async function getAdoptablePetBySlug(slug: string): Promise<{
  pet: AdoptablePet | null;
  related: AdoptablePet[];
  demo: boolean;
}> {
  const supabase = createSupabaseAnonClient();
  if (!supabase) {
    const pet = demoAdoptablePets.find((item) => item.slug === slug) ?? null;
    return {
      pet,
      related: demoAdoptablePets
        .filter((item) => item.id !== pet?.id && item.species === pet?.species && item.status !== "adopted")
        .slice(0, 3),
      demo: true,
    };
  }

  const { data, error } = await supabase
    .from("adoptable_pets")
    .select("*")
    .eq("slug", slug)
    .maybeSingle();

  if (error || !data) {
    if (shouldUseDemoFallback("getAdoptablePetBySlug", error)) {
      const demoPet = demoAdoptablePets.find((item) => item.slug === slug) ?? null;
      return {
        pet: demoPet,
        related: demoAdoptablePets
          .filter(
            (item) =>
              item.id !== demoPet?.id &&
              item.species === demoPet?.species &&
              item.status !== "adopted",
          )
          .slice(0, 3),
        demo: true,
      };
    }
    return { pet: null, related: [], demo: false };
  }

  const pet = data as AdoptablePet;
  const { data: related } = await supabase
    .from("adoptable_pets")
    .select("*")
    .neq("id", pet.id)
    .in("status", ["available", "in_process"])
    .eq("species", pet.species)
    .limit(3);

  return { pet, related: (related as AdoptablePet[]) ?? [], demo: false };
}

export async function getAdoptionCities(): Promise<string[]> {
  const supabase = createSupabaseAnonClient();
  if (!supabase) return [...new Set(demoAdoptablePets.map((pet) => pet.city).filter(Boolean))] as string[];
  const { data, error } = await supabase
    .from("adoptable_pets")
    .select("city")
    .in("status", ["available", "in_process"]);
  if (error) {
    if (shouldUseDemoFallback("getAdoptionCities", error)) {
      return [...new Set(demoAdoptablePets.map((pet) => pet.city).filter(Boolean))] as string[];
    }
    return [];
  }
  return [...new Set((data ?? []).map((row) => row.city).filter(Boolean))] as string[];
}

export async function getMenuItems(): Promise<{ items: MenuItem[]; demo: boolean }> {
  const supabase = createSupabaseAnonClient();
  if (!supabase) return { items: demoMenuItems, demo: true };

  const { data, error } = await supabase
    .from("menu_items")
    .select("*")
    .eq("is_active", true)
    .order("is_featured", { ascending: false })
    .order("name");

  if (error) {
    if (shouldUseDemoFallback("getMenuItems", error)) {
      return { items: demoMenuItems, demo: true };
    }
    return { items: [], demo: false };
  }

  return { items: (data as MenuItem[]) ?? [], demo: false };
}

export async function getUpcomingEvents(): Promise<{ events: EventItem[]; demo: boolean }> {
  const supabase = createSupabaseAnonClient();
  if (!supabase) return { events: demoEvents, demo: true };

  const { data, error } = await supabase
    .from("events")
    .select("*")
    .eq("is_active", true)
    .gte("event_date", todayJakarta())
    .order("event_date");

  if (error) {
    if (shouldUseDemoFallback("getUpcomingEvents", error)) {
      return { events: demoEvents, demo: true };
    }
    return { events: [], demo: false };
  }

  return { events: (data as EventItem[]) ?? [], demo: false };
}

export async function getCafeSlots(): Promise<{ slots: CafeSlot[]; demo: boolean }> {
  const supabase = createSupabaseAnonClient();
  if (!supabase) {
    return {
      slots: demoCafeSlots.filter((slot) => slot.date >= todayJakarta()),
      demo: true,
    };
  }

  const { data, error } = await supabase
    .from("cafe_slots")
    .select("*")
    .eq("is_active", true)
    .gte("date", todayJakarta())
    .order("date")
    .order("start_time");

  if (error) {
    if (shouldUseDemoFallback("getCafeSlots", error)) {
      return {
        slots: demoCafeSlots.filter((slot) => slot.date >= todayJakarta()),
        demo: true,
      };
    }
    return { slots: [], demo: false };
  }

  return { slots: (data as CafeSlot[]) ?? [], demo: false };
}

export async function getPublicReviews(limit = 6): Promise<Review[]> {
  const supabase = createSupabaseAnonClient();
  if (!supabase) return demoReviews.slice(0, limit);

  const { data, error } = await supabase
    .from("reviews")
    .select("id, user_id, product_id, rating, comment, reviewer_name, created_at")
    .eq("is_published", true)
    .order("created_at", { ascending: false })
    .limit(limit);

  if (error) {
    if (shouldUseDemoFallback("getPublicReviews", error)) {
      return demoReviews.slice(0, limit);
    }
    return [];
  }

  return (data as Review[]) ?? [];
}

export function getDemoTestimonials() {
  return demoTestimonials;
}
