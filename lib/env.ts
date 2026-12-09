export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") || "http://localhost:3000";

export const SITE_NAME = process.env.NEXT_PUBLIC_SITE_NAME || "Pawnesia";

export const SUPABASE_URL = (process.env.NEXT_PUBLIC_SUPABASE_URL || "").trim();

export const SUPABASE_ANON_KEY = (
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
  ""
).trim();

export const SUPABASE_SERVICE_ROLE_KEY = (
  process.env.SUPABASE_SERVICE_ROLE_KEY ||
  process.env.SUPABASE_SECRET_KEY ||
  ""
).trim();

export const CRON_SECRET = (process.env.CRON_SECRET || "").trim();

export function isSupabaseConfigured(): boolean {
  return Boolean(
    SUPABASE_URL &&
      SUPABASE_ANON_KEY &&
      /^https?:\/\//.test(SUPABASE_URL) &&
      !SUPABASE_URL.includes("your-project"),
  );
}

export function hasServiceRole(): boolean {
  return isSupabaseConfigured() && Boolean(SUPABASE_SERVICE_ROLE_KEY);
}

export const MIDTRANS_SERVER_KEY = (process.env.MIDTRANS_SERVER_KEY || "").trim();
export const MIDTRANS_IS_PRODUCTION =
  (process.env.MIDTRANS_IS_PRODUCTION || "false").toLowerCase() === "true";

export function isDemoPayment(): boolean {
  return !MIDTRANS_SERVER_KEY;
}

export function siteUrl(path = ""): string {
  return `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;
}
