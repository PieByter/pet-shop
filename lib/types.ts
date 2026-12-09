export type UserRole =
  | "customer"
  | "super_admin"
  | "warehouse"
  | "service"
  | "hotel"
  | "adoption"
  | "cafe";

export type Species = "kucing" | "anjing" | "hewan_kecil" | "ikan" | "burung";

export type Profile = {
  id: string;
  full_name: string | null;
  phone: string | null;
  role: UserRole;
  avatar_url: string | null;
  created_at: string;
};

export type Pet = {
  id: string;
  user_id: string;
  name: string;
  species: Species;
  breed: string | null;
  age_years: number | null;
  weight_kg: number | null;
  allergies: string | null;
  notes: string | null;
  photo_url: string | null;
  created_at: string;
};

export type Address = {
  id: string;
  user_id: string;
  label: string;
  recipient_name: string;
  phone: string;
  address_line: string;
  city: string;
  province: string;
  postal_code: string;
  is_default: boolean;
};

export type Category = {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  emoji: string | null;
  sort_order: number;
};

export type ProductVariant = {
  id: string;
  product_id: string;
  name: string;
  sku: string;
  price: number;
  stock: number;
  weight_grams: number;
  is_active: boolean;
};

export type Product = {
  id: string;
  slug: string;
  category_id: string;
  name: string;
  brand: string | null;
  description: string | null;
  species: string[];
  age_group: string | null;
  base_price: number;
  image_url: string | null;
  weight_grams: number;
  rating: number;
  review_count: number;
  is_featured: boolean;
  is_active: boolean;
  created_at: string;
};

export type ProductWithDetails = Product & {
  category: Category | null;
  variants: ProductVariant[];
};

export type Review = {
  id: string;
  user_id: string;
  product_id: string | null;
  rating: number;
  comment: string | null;
  reviewer_name?: string | null;
  is_published?: boolean;
  created_at: string;
  profile?: Pick<Profile, "full_name" | "avatar_url"> | null;
};

export type CartLine = {
  variantId: string;
  productId: string;
  productName: string;
  productSlug: string;
  variantName: string;
  imageUrl: string | null;
  categoryName: string;
  categoryEmoji: string | null;
  unitPrice: number;
  quantity: number;
  stock: number;
  weightGrams: number;
  lineTotal: number;
};

export type OrderStatus =
  | "pending_payment"
  | "paid"
  | "processing"
  | "shipped"
  | "completed"
  | "cancelled";

export type PaymentStatus = "pending" | "paid" | "failed" | "expired" | "refunded";

export type Order = {
  id: string;
  order_number: string;
  user_id: string;
  status: OrderStatus;
  subtotal: number;
  shipping_cost: number;
  discount: number;
  total: number;
  courier: string | null;
  tracking_number: string | null;
  notes: string | null;
  address_snapshot: Record<string, string> | null;
  voucher_code: string | null;
  created_at: string;
  updated_at: string;
  paid_at: string | null;
};

export type OrderItem = {
  id: string;
  order_id: string;
  variant_id: string | null;
  product_id?: string | null;
  product_slug?: string | null;
  product_name: string;
  variant_name: string;
  sku: string | null;
  unit_price: number;
  quantity: number;
  line_total: number;
  image_url: string | null;
  weight_grams: number;
};

export type Payment = {
  id: string;
  reference_type: "order" | "hotel_booking" | "adoption" | "cafe_reservation";
  reference_id: string;
  reference_number: string;
  user_id: string | null;
  provider: "midtrans" | "demo";
  status: PaymentStatus;
  amount: number;
  method: string | null;
  snap_token: string | null;
  snap_url: string | null;
  external_id: string | null;
  raw_payload: Record<string, unknown> | null;
  created_at: string;
  paid_at: string | null;
};

export type Service = {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  category: "grooming" | "klinik" | "vaksin";
  price: number;
  duration_minutes: number;
  species: string[];
  image_url: string | null;
  is_active: boolean;
};

export type Staff = {
  id: string;
  name: string;
  role_title: string;
  bio: string | null;
  photo_url: string | null;
  is_active: boolean;
};

export type BookingStatus =
  | "pending_payment"
  | "confirmed"
  | "in_progress"
  | "completed"
  | "cancelled";

export type ServiceBooking = {
  id: string;
  booking_number: string;
  user_id: string;
  service_id: string;
  pet_id: string | null;
  staff_id: string | null;
  scheduled_at: string;
  status: BookingStatus;
  notes: string | null;
  price: number;
  created_at: string;
  queue_number?: number | null;
  queue_date?: string | null;
  estimated_start?: string | null;
  estimated_end?: string | null;
  checked_in_at?: string | null;
  started_at?: string | null;
  finished_at?: string | null;
  service?: Service | null;
  pet?: Pet | null;
  staff?: Staff | null;
};

export type ServiceAvailabilityBooking = {
  id: string;
  scheduled_at: string;
  staff_id: string | null;
  status: string;
  category: string;
  duration_minutes: number;
};

export type RoomType = {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  species: string;
  size_label: string | null;
  capacity: number;
  price_per_night: number;
  facilities: string[];
  image_url: string | null;
  is_active: boolean;
};

export type HotelBookingStatus =
  | "pending_payment"
  | "confirmed"
  | "checked_in"
  | "checked_out"
  | "cancelled";

export type HotelBooking = {
  id: string;
  booking_number: string;
  user_id: string;
  room_type_id: string;
  room_id: string | null;
  pet_id: string | null;
  check_in: string;
  check_out: string;
  nights: number;
  addons: { name: string; price: number; qty?: number }[];
  notes: string | null;
  vaccine_card_url: string | null;
  emergency_contact: { name: string; phone: string } | null;
  total: number;
  deposit_amount: number;
  status: HotelBookingStatus;
  created_at: string;
  room_type?: RoomType | null;
  pet?: Pet | null;
  room?: { id: string; code: string } | null;
};

export type DailyReport = {
  id: string;
  hotel_booking_id: string;
  report_date: string;
  note: string;
  photo_url: string | null;
  created_at: string;
};

export type AdoptionStatus = "available" | "in_process" | "adopted";

export type AdoptablePet = {
  id: string;
  slug: string;
  name: string;
  species: Species;
  breed: string | null;
  age_months: number | null;
  sex: "jantan" | "betina" | null;
  size: "kecil" | "sedang" | "besar" | null;
  vaccinated: boolean;
  sterilized: boolean;
  temperament: string | null;
  origin: string | null;
  description: string | null;
  photos: string[];
  status: AdoptionStatus;
  city: string | null;
  adoption_fee: number;
  is_featured: boolean;
  created_at: string;
};

export type ApplicationStatus =
  | "submitted"
  | "reviewing"
  | "interview"
  | "approved"
  | "rejected"
  | "withdrawn";

export type AdoptionApplication = {
  id: string;
  application_number: string;
  adoptable_pet_id: string;
  user_id: string;
  full_name: string;
  phone: string;
  address: string;
  housing_type: string;
  has_children: boolean;
  other_pets: string | null;
  experience: string;
  reason: string;
  id_card_url?: string | null;
  status: ApplicationStatus;
  admin_notes: string | null;
  interview_at: string | null;
  rejection_reason: string | null;
  created_at: string;
  pet?: AdoptablePet | null;
  agreement?: AdoptionAgreement | null;
};

export type AdoptionAgreement = {
  id: string;
  application_id: string;
  agreement_number: string;
  signed_name: string | null;
  signed_at: string | null;
  created_at: string;
};

export type AdoptionFollowUp = {
  id: string;
  application_id: string;
  due_date: string;
  kind: "minggu_1" | "bulan_1";
  status: "pending" | "done";
  notes: string | null;
};

export type MenuCategory = "makanan" | "minuman" | "camilan_hewan";

export type MenuItem = {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  category: MenuCategory;
  price: number;
  image_url: string | null;
  allergens: string[];
  is_active: boolean;
  is_featured: boolean;
};

export type CafeSlot = {
  id: string;
  date: string;
  start_time: string;
  end_time: string;
  capacity: number;
  booked_count: number;
  is_active: boolean;
};

export type CafeReservation = {
  id: string;
  reservation_number: string;
  user_id: string | null;
  slot_id: string;
  name: string;
  phone: string;
  party_size: number;
  pet_count: number;
  status: "pending" | "confirmed" | "checked_in" | "completed" | "cancelled";
  terms_accepted: boolean;
  notes: string | null;
  created_at: string;
  slot?: CafeSlot | null;
};

export type CafeOrderStatus = "pending" | "preparing" | "ready" | "served" | "paid" | "cancelled";

export type CafeOrder = {
  id: string;
  order_number: string;
  table_id: string | null;
  customer_name: string | null;
  status: CafeOrderStatus;
  subtotal: number;
  notes: string | null;
  created_at: string;
  table?: { code: string; name: string } | null;
  items?: { name: string; quantity: number; price: number; notes: string | null }[];
};

export type Voucher = {
  id: string;
  code: string;
  description: string | null;
  discount_type: "percent" | "fixed";
  discount_value: number;
  min_spend: number;
  max_discount: number | null;
  usage_limit: number | null;
  used_count: number;
  starts_at: string;
  ends_at: string | null;
  is_active: boolean;
};

export type NotificationItem = {
  id: string;
  user_id: string | null;
  audience: "user" | "admin";
  title: string;
  body: string | null;
  link: string | null;
  is_read: boolean;
  created_at: string;
};

export type EventItem = {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  event_date: string;
  start_time: string;
  end_time: string;
  location: string | null;
  ticket_price: number;
  capacity: number;
  sold_count: number;
  image_url: string | null;
  is_active: boolean;
};

export type CartSummary = {
  count: number;
  lines: CartLine[];
  subtotal: number;
  weightGrams: number;
};
