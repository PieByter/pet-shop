import "server-only";

import { cache } from "react";
import { redirect } from "next/navigation";
import type { SupabaseClient, User } from "@supabase/supabase-js";

import { ROLE_MODULES } from "@/lib/constants";
import { isSupabaseConfigured } from "@/lib/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { Profile, UserRole } from "@/lib/types";
import { safeNextPath } from "@/lib/utils";

export type AuthContext = {
  configured: boolean;
  user: User | null;
  profile: Profile | null;
  supabase: SupabaseClient | null;
};

export const getAuthContext = cache(async (): Promise<AuthContext> => {
  if (!isSupabaseConfigured()) {
    return { configured: false, user: null, profile: null, supabase: null };
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return { configured: false, user: null, profile: null, supabase: null };
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { configured: true, user: null, profile: null, supabase };
  }

  const { data: profileRow } = await supabase
    .from("profiles")
    .select("id, full_name, phone, role, avatar_url, created_at")
    .eq("id", user.id)
    .maybeSingle();

  const profile: Profile =
    (profileRow as Profile | null) ?? {
      id: user.id,
      full_name:
        (user.user_metadata?.full_name as string | undefined) ??
        user.email?.split("@")[0] ??
        "Pelanggan",
      phone: (user.user_metadata?.phone as string | undefined) ?? null,
      role: "customer",
      avatar_url: null,
      created_at: user.created_at,
    };

  return { configured: true, user, profile, supabase };
});

export function displayName(profile: Profile | null, user: User | null): string {
  return (
    profile?.full_name ||
    (user?.user_metadata?.full_name as string | undefined) ||
    user?.email?.split("@")[0] ||
    "Sahabat Pawnesia"
  );
}

export async function requireUser(nextPath = "/akun"): Promise<{
  user: User;
  profile: Profile;
  supabase: SupabaseClient;
}> {
  const context = await getAuthContext();

  if (!context.user || !context.profile || !context.supabase) {
    redirect(`/masuk?next=${encodeURIComponent(safeNextPath(nextPath))}`);
  }

  return {
    user: context.user,
    profile: context.profile,
    supabase: context.supabase,
  };
}

export function canAccessModule(role: UserRole, moduleKey?: string): boolean {
  if (!moduleKey) return role !== "customer";
  return ROLE_MODULES[role]?.includes(moduleKey) ?? false;
}

const DEMO_ADMIN: Profile = {
  id: "demo-admin",
  full_name: "Ayu Pratama",
  phone: "+62 812-3456-7890",
  role: "super_admin",
  avatar_url: null,
  created_at: new Date(0).toISOString(),
};

export type AdminAccess = {
  demo: boolean;
  profile: Profile;
  supabase: SupabaseClient | null;
};

export async function requireAdminAccess(moduleKey?: string): Promise<AdminAccess> {
  if (!isSupabaseConfigured()) {
    return { demo: true, profile: DEMO_ADMIN, supabase: null };
  }

  const context = await getAuthContext();

  if (!context.user) {
    redirect(`/masuk?next=${encodeURIComponent("/admin")}`);
  }

  if (!context.profile || context.profile.role === "customer") {
    redirect("/akun?error=akses");
  }

  if (!canAccessModule(context.profile.role, moduleKey)) {
    redirect("/admin");
  }

  return { demo: false, profile: context.profile, supabase: context.supabase };
}

export async function getOptionalUser(): Promise<Profile | null> {
  const context = await getAuthContext();
  return context.profile;
}
