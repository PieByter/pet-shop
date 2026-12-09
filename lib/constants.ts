import type { UserRole } from "@/lib/types";

export const SITE = {
  name: "Pawnesia",
  tagline: "Rumah untuk setiap ekor.",
  description:
    "Toko kebutuhan hewan, pet hotel, grooming, klinik, adopsi, dan pet cafe dalam satu tempat yang hangat.",
  phone: "+62 812-3456-7890",
  whatsapp: "6281234567890",
  email: "halo@pawnesia.id",
  address: "Jl. Melati Raya No. 18, Kebayoran Baru, Jakarta Selatan",
  instagram: "https://instagram.com/pawnesia",
  hours: "Setiap hari, 08.00–21.00 WIB",
};

export const NAV_LINKS = [
  { href: "/produk", label: "Belanja" },
  { href: "/hotel", label: "Pet Hotel" },
  { href: "/layanan", label: "Grooming & Klinik" },
  { href: "/adopsi", label: "Adopsi" },
  { href: "/kafe", label: "Pet Cafe" },
];

export const SPECIES = [
  { value: "kucing", label: "Kucing", emoji: "🐱" },
  { value: "anjing", label: "Anjing", emoji: "🐶" },
  { value: "hewan_kecil", label: "Hewan kecil", emoji: "🐹" },
  { value: "ikan", label: "Ikan", emoji: "🐠" },
  { value: "burung", label: "Burung", emoji: "🐦" },
] as const;

export const AGE_GROUPS = [
  { value: "anak", label: "Anak (0–1 tahun)" },
  { value: "dewasa", label: "Dewasa (1–7 tahun)" },
  { value: "senior", label: "Senior (7+ tahun)" },
] as const;

export const CATEGORY_EMOJI: Record<string, string> = {
  makanan: "🍖",
  camilan: "🦴",
  "pasir-litter": "🪣",
  mainan: "🧶",
  aksesori: "🎀",
  kesehatan: "💊",
  perawatan: "🛁",
};

export const PRODUCT_EMOJI: Record<string, string> = {
  "whiskas-adult-tuna": "🐟",
  "royal-canin-kitten": "🐱",
  "pedigree-adult-beef": "🦴",
  "cat-choize-salmon": "🍣",
  "pasir-bentonit-lavender": "🪻",
  "pasir-tofu-charcoal": "🌱",
  "bola-bulu-interaktif": "🧶",
  "tongkat-bulu-pancing": "🪶",
  "harness-anjing-explorer": "🦮",
  "shampoo-anti-kutu": "🧴",
  "vitamin-bulu-kulit": "💊",
  "creamy-treats-tuna": "🍦",
  "pakan-hamster-premium": "🐹",
  "aquarium-starter-kit": "🐠",
};

export function getProductEmoji(slug: string | null | undefined, fallback = "🐾"): string {
  if (!slug) return fallback;
  return PRODUCT_EMOJI[slug] ?? fallback;
}

export const SPECIES_EMOJI: Record<string, string> = {
  kucing: "🐱",
  anjing: "🐶",
  hewan_kecil: "🐹",
  ikan: "🐠",
  burung: "🐦",
  all: "🐾",
};

export const SPECIES_LABEL: Record<string, string> = {
  kucing: "Kucing",
  anjing: "Anjing",
  hewan_kecil: "Hewan kecil",
  ikan: "Ikan",
  burung: "Burung",
  all: "Semua hewan",
};

export const ORDER_STATUS_META: Record<
  string,
  { label: string; tone: "gold" | "sage" | "sky" | "coral" | "neutral" }
> = {
  pending_payment: { label: "Menunggu pembayaran", tone: "gold" },
  paid: { label: "Dibayar", tone: "sage" },
  processing: { label: "Diproses", tone: "sky" },
  shipped: { label: "Dikirim", tone: "sky" },
  completed: { label: "Selesai", tone: "sage" },
  cancelled: { label: "Dibatalkan", tone: "coral" },
};

export const BOOKING_STATUS_META: Record<
  string,
  { label: string; tone: "gold" | "sage" | "sky" | "coral" | "neutral" }
> = {
  pending_payment: { label: "Menunggu pembayaran", tone: "gold" },
  confirmed: { label: "Terkonfirmasi", tone: "sage" },
  in_progress: { label: "Sedang berlangsung", tone: "sky" },
  checked_in: { label: "Check-in", tone: "sky" },
  checked_out: { label: "Check-out", tone: "sage" },
  completed: { label: "Selesai", tone: "sage" },
  cancelled: { label: "Dibatalkan", tone: "coral" },
  no_show: { label: "Tidak hadir", tone: "neutral" },
};

export const APPLICATION_STATUS_META: Record<
  string,
  { label: string; tone: "gold" | "sage" | "sky" | "coral" | "neutral" }
> = {
  submitted: { label: "Diajukan", tone: "gold" },
  reviewing: { label: "Ditinjau", tone: "sky" },
  interview: { label: "Wawancara", tone: "sky" },
  approved: { label: "Disetujui", tone: "sage" },
  rejected: { label: "Ditolak", tone: "coral" },
  withdrawn: { label: "Ditarik", tone: "neutral" },
};

export const PAYMENT_STATUS_META: Record<
  string,
  { label: string; tone: "gold" | "sage" | "sky" | "coral" | "neutral" }
> = {
  pending: { label: "Menunggu pembayaran", tone: "gold" },
  paid: { label: "Lunas", tone: "sage" },
  failed: { label: "Gagal", tone: "coral" },
  expired: { label: "Kedaluwarsa", tone: "neutral" },
  refunded: { label: "Dikembalikan", tone: "sky" },
};

export const ADOPTION_STATUS_META: Record<
  string,
  { label: string; tone: "gold" | "sage" | "sky" | "coral" | "neutral" }
> = {
  available: { label: "Tersedia", tone: "sage" },
  in_process: { label: "Dalam proses", tone: "gold" },
  adopted: { label: "Sudah diadopsi", tone: "neutral" },
};

export const CAFE_ORDER_STATUS_META: Record<
  string,
  { label: string; tone: "gold" | "sage" | "sky" | "coral" | "neutral" }
> = {
  pending: { label: "Masuk", tone: "gold" },
  preparing: { label: "Diproses", tone: "sky" },
  ready: { label: "Siap disajikan", tone: "sage" },
  served: { label: "Disajikan", tone: "sage" },
  paid: { label: "Lunas", tone: "neutral" },
  cancelled: { label: "Dibatalkan", tone: "coral" },
};

export const ROLE_LABELS: Record<UserRole, string> = {
  customer: "Pelanggan",
  super_admin: "Super Admin",
  warehouse: "Staf Gudang",
  service: "Staf Layanan",
  hotel: "Staf Hotel",
  adoption: "Staf Adopsi",
  cafe: "Staf Cafe",
};

export const STAFF_ROLES: UserRole[] = [
  "super_admin",
  "warehouse",
  "service",
  "hotel",
  "adoption",
  "cafe",
];

export const ROLE_MODULES: Record<UserRole, string[]> = {
  customer: [],
  super_admin: ["dashboard", "products", "orders", "vouchers", "services", "hotel", "adoption", "cafe"],
  warehouse: ["dashboard", "products", "orders", "vouchers"],
  service: ["dashboard", "services"],
  hotel: ["dashboard", "hotel"],
  adoption: ["dashboard", "adoption"],
  cafe: ["dashboard", "cafe"],
};

export const ADMIN_MODULES = [
  { key: "dashboard", href: "/admin", label: "Ringkasan", icon: "layout-dashboard" },
  { key: "products", href: "/admin/produk", label: "Produk & stok", icon: "package" },
  { key: "orders", href: "/admin/pesanan", label: "Pesanan", icon: "receipt" },
  { key: "vouchers", href: "/admin/voucher", label: "Voucher", icon: "ticket" },
  { key: "services", href: "/admin/layanan", label: "Layanan & booking", icon: "stethoscope" },
  { key: "hotel", href: "/admin/hotel", label: "Pet hotel", icon: "hotel" },
  { key: "adoption", href: "/admin/adopsi", label: "Adopsi", icon: "heart-handshake" },
  { key: "cafe", href: "/admin/kafe", label: "Pet cafe", icon: "coffee" },
] as const;

export const HOTEL_ADDONS = [
  { id: "grooming", name: "Grooming saat pulang", price: 75000, unit: "sekali" },
  { id: "makanan", name: "Makanan khusus", price: 25000, unit: "malam" },
  { id: "obat", name: "Pemberian obat", price: 20000, unit: "malam" },
  { id: "bermain", name: "Jam bermain ekstra", price: 40000, unit: "sekali" },
  { id: "antar_jemput", name: "Antar jemput", price: 50000, unit: "sekali" },
] as const;

export const COURIERS = [
  { code: "jne-reg", name: "JNE Reguler", eta: "2–3 hari" },
  { code: "jnt-express", name: "J&T Express", eta: "2–4 hari" },
  { code: "sicepat-best", name: "SiCepat BEST", eta: "1–2 hari" },
  { code: "instant", name: "Kurir instan (Jabodetabek)", eta: "Hari yang sama" },
] as const;

export const SHIPPING_BASE = 12_000;
export const SHIPPING_PER_KG = 6_000;
export const FREE_SHIPPING_MIN = 300_000;

export function getShippingCost(subtotal: number, weightGrams: number): number {
  if (subtotal >= FREE_SHIPPING_MIN) return 0;
  const kg = Math.max(1, Math.ceil(weightGrams / 1000));
  return SHIPPING_BASE + Math.max(0, kg - 1) * SHIPPING_PER_KG;
}

export const PAYMENT_METHODS = [
  { id: "va_bca", name: "Virtual Account BCA", note: "Verifikasi otomatis" },
  { id: "qris", name: "QRIS", note: "GoPay, OVO, DANA, ShopeePay" },
  { id: "gopay", name: "GoPay", note: "E-wallet" },
  { id: "card", name: "Kartu kredit/debit", note: "Visa, Mastercard, JCB" },
  { id: "cod", name: "Bayar di tempat (COD)", note: "Khusus area tertentu" },
] as const;

export const REVIEW_TARGET_LIMIT = 3;

export const ADMIN_ROLE_HOME: Record<string, string> = {
  super_admin: "/admin",
  warehouse: "/admin",
  service: "/admin/layanan",
  hotel: "/admin/hotel",
  adoption: "/admin/adopsi",
  cafe: "/admin/kafe",
};
