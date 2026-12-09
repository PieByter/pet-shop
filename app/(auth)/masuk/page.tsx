import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { LoginForm } from "@/components/auth/login-form";
import { getAuthContext } from "@/lib/auth";
import { safeNextPath } from "@/lib/utils";

export const metadata: Metadata = { title: "Masuk" };
export const dynamic = "force-dynamic";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const query = await searchParams;
  const next = safeNextPath(typeof query.next === "string" ? query.next : null);
  const auth = await getAuthContext();
  if (auth.user) redirect(next);

  const error = typeof query.error === "string" ? query.error : "";
  const errorMessages: Record<string, string> = {
    callback: "Tautan konfirmasi tidak valid atau sudah kedaluwarsa. Coba masuk kembali.",
    google: "Login Google belum berhasil. Coba lagi atau gunakan email.",
    supabase: "Supabase belum dikonfigurasi di server.",
  };

  const initialMessage = error
    ? (errorMessages[error] ?? "Terjadi kesalahan saat masuk. Silakan coba lagi.")
    : query.check_email === "1"
      ? "Akun berhasil dibuat. Cek email untuk tautan konfirmasi sebelum masuk."
      : undefined;

  return <LoginForm next={next} initialMessage={initialMessage} />;
}
