"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";

import { isSupabaseConfigured, siteUrl } from "@/lib/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { safeNextPath } from "@/lib/utils";

export type AuthState = {
  error?: string;
  success?: string;
} | null;

function authError(message: string): AuthState {
  return { error: message };
}

export async function signInAction(_prev: AuthState, formData: FormData): Promise<AuthState> {
  if (!isSupabaseConfigured()) {
    return authError("Supabase belum dikonfigurasi. Isi environment variables terlebih dahulu.");
  }

  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");
  const next = safeNextPath(formData.get("next") as string | null);

  if (!email || !password) return authError("Email dan kata sandi wajib diisi.");

  const supabase = await createSupabaseServerClient();
  if (!supabase) return authError("Koneksi Supabase belum siap.");

  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) {
    if (error.message.toLowerCase().includes("email not confirmed")) {
      return authError("Email belum dikonfirmasi. Cek kotak masuk lalu coba lagi.");
    }
    return authError("Email atau kata sandi salah. Coba lagi.");
  }

  revalidatePath("/", "layout");
  redirect(next);
}

export async function signUpAction(_prev: AuthState, formData: FormData): Promise<AuthState> {
  if (!isSupabaseConfigured()) {
    return authError("Supabase belum dikonfigurasi. Isi environment variables terlebih dahulu.");
  }

  const fullName = String(formData.get("full_name") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const phone = String(formData.get("phone") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  const confirm = String(formData.get("password_confirm") ?? "");
  const next = safeNextPath(formData.get("next") as string | null, "/akun");

  if (fullName.length < 2) return authError("Nama lengkap minimal 2 karakter.");
  if (!email) return authError("Email wajib diisi.");
  if (password.length < 8) return authError("Kata sandi minimal 8 karakter.");
  if (password !== confirm) return authError("Konfirmasi kata sandi belum sama.");

  const supabase = await createSupabaseServerClient();
  if (!supabase) return authError("Koneksi Supabase belum siap.");

  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: { full_name: fullName, phone },
      emailRedirectTo: siteUrl(`/auth/callback?next=${encodeURIComponent(next)}`),
    },
  });

  if (error) {
    if (error.message.toLowerCase().includes("already registered")) {
      return authError("Email sudah terdaftar. Silakan masuk.");
    }
    return authError(error.message);
  }

  if (data.session) {
    revalidatePath("/", "layout");
    redirect(next);
  }

  return {
    success:
      "Akun dibuat. Kami mengirim tautan konfirmasi ke emailmu — klik tautan itu untuk mengaktifkan akun.",
  };
}

export async function sendMagicLinkAction(
  _prev: AuthState,
  formData: FormData,
): Promise<AuthState> {
  if (!isSupabaseConfigured()) {
    return authError("Supabase belum dikonfigurasi. Isi environment variables terlebih dahulu.");
  }

  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const next = safeNextPath(formData.get("next") as string | null, "/akun");
  if (!email) return authError("Masukkan email terlebih dahulu.");

  const supabase = await createSupabaseServerClient();
  if (!supabase) return authError("Koneksi Supabase belum siap.");

  const { error } = await supabase.auth.signInWithOtp({
    email,
    options: {
      emailRedirectTo: siteUrl(`/auth/callback?next=${encodeURIComponent(next)}`),
    },
  });

  if (error) return authError(error.message);
  return { success: "Tautan masuk sudah dikirim. Cek email dan klik tautan tersebut." };
}

export async function signInWithGoogleAction(formData: FormData): Promise<void> {
  if (!isSupabaseConfigured()) {
    redirect("/masuk?error=supabase");
  }

  const next = safeNextPath(formData.get("next") as string | null, "/akun");
  const supabase = await createSupabaseServerClient();
  if (!supabase) redirect("/masuk?error=supabase");

  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: {
      redirectTo: siteUrl(`/auth/callback?next=${encodeURIComponent(next)}`),
      queryParams: { prompt: "select_account" },
    },
  });

  if (error || !data.url) {
    redirect("/masuk?error=google");
  }

  redirect(data.url);
}

export async function signOutAction(): Promise<void> {
  const supabase = await createSupabaseServerClient();
  if (supabase) await supabase.auth.signOut();
  revalidatePath("/", "layout");
  redirect("/");
}
