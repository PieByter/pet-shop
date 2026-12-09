import "server-only";

import { redirect } from "next/navigation";
import type { SupabaseClient } from "@supabase/supabase-js";

import { requireAdminAccess } from "@/lib/auth";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

export function adminError(path: string, message: string): never {
  const separator = path.includes("?") ? "&" : "?";
  redirect(`${path}${separator}error=${encodeURIComponent(message)}`);
}

export function adminOk(path: string, status = "saved"): never {
  const separator = path.includes("?") ? "&" : "?";
  redirect(`${path}${separator}status=${encodeURIComponent(status)}`);
}

export async function requireAdminAction(
  moduleKey: string,
  returnPath: string,
): Promise<SupabaseClient> {
  const access = await requireAdminAccess(moduleKey);
  if (access.demo || !access.supabase) {
    adminError(returnPath, "Mode demo aktif. Hubungkan Supabase untuk menyimpan perubahan.");
  }
  const supabase = createSupabaseAdminClient();
  if (!supabase) {
    adminError(returnPath, "SUPABASE_SERVICE_ROLE_KEY belum diisi.");
  }
  return supabase;
}
