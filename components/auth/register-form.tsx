"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { AlertCircle, ArrowRight, CheckCircle2, Eye, EyeOff, Loader2 } from "lucide-react";

import { signInWithGoogleAction, signUpAction, type AuthState } from "@/app/actions/auth";
import { AuthNotice, GoogleIcon } from "@/components/auth/login-form";
import { Button } from "@/components/ui/button";
import { isSupabaseConfigured } from "@/lib/env";

export function RegisterForm({ next }: { next: string }) {
  const [showPassword, setShowPassword] = useState(false);
  const [state, action, pending] = useActionState<AuthState, FormData>(signUpAction, null);

  return (
    <div>
      <p className="eyebrow mb-2">Mulai gratis</p>
      <h1 className="text-3xl md:text-4xl">Buat akun Pawnesia</h1>
      <p className="mt-2 text-sm leading-relaxed text-ink-soft">
        Simpan profil hewan, riwayat layanan, dan nikmati rekomendasi yang lebih personal.
      </p>

      {!isSupabaseConfigured() ? (
        <div className="mt-5">
          <AuthNotice
            tone="info"
            message="Mode demo: Supabase belum dikonfigurasi. Isi environment variables agar registrasi aktif."
          />
        </div>
      ) : null}

      {state?.success ? (
        <div className="mt-5 rounded-2xl bg-sage/60 p-5 text-center">
          <CheckCircle2 className="mx-auto h-8 w-8 text-moss" />
          <p className="mt-2 text-sm font-semibold text-moss-dark">Cek emailmu</p>
          <p className="mt-1 text-[0.78rem] leading-relaxed text-ink-soft">{state.success}</p>
          <Link href="/masuk" className="mt-3 inline-flex text-[0.78rem] font-semibold text-moss underline">
            Kembali ke halaman masuk
          </Link>
        </div>
      ) : (
        <form action={action} className="mt-6 space-y-4">
          <input type="hidden" name="next" value={next} />
          <div>
            <label htmlFor="full_name" className="field-label">
              Nama lengkap
            </label>
            <input
              id="full_name"
              name="full_name"
              autoComplete="name"
              required
              minLength={2}
              placeholder="Nama kamu"
              className="field"
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="email" className="field-label">
                Email
              </label>
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                required
                placeholder="nama@email.com"
                className="field"
              />
            </div>
            <div>
              <label htmlFor="phone" className="field-label">
                Nomor HP <span className="font-normal text-ink-soft/50">(opsional)</span>
              </label>
              <input
                id="phone"
                name="phone"
                type="tel"
                autoComplete="tel"
                placeholder="08xxxxxxxxxx"
                className="field"
              />
            </div>
          </div>
          <div>
            <label htmlFor="password" className="field-label">
              Kata sandi
            </label>
            <div className="relative">
              <input
                id="password"
                name="password"
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                required
                minLength={8}
                placeholder="Minimal 8 karakter"
                className="field pr-11"
              />
              <button
                type="button"
                onClick={() => setShowPassword((value) => !value)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-soft/50 hover:text-ink"
                aria-label={showPassword ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"}
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>
          <div>
            <label htmlFor="password_confirm" className="field-label">
              Ulangi kata sandi
            </label>
            <input
              id="password_confirm"
              name="password_confirm"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              required
              minLength={8}
              placeholder="Ulangi kata sandi"
              className="field"
            />
          </div>

          <label className="flex items-start gap-2.5 text-[0.72rem] leading-relaxed text-ink-soft">
            <input type="checkbox" required className="mt-0.5 h-4 w-4 accent-[#255c43]" />
            <span>
              Saya menyetujui Syarat & Ketentuan serta Kebijakan Privasi Pawnesia, termasuk
              pemrosesan data sesuai UU PDP.
            </span>
          </label>

          {state?.error ? <AuthNotice tone="error" message={state.error} /> : null}

          <Button type="submit" size="lg" className="w-full" disabled={pending}>
            {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
            Buat akun
            {!pending ? <ArrowRight className="h-4 w-4" /> : null}
          </Button>
        </form>
      )}

      <div className="my-5 flex items-center gap-3">
        <span className="h-px flex-1 bg-sand-dark/50" />
        <span className="text-[0.65rem] font-medium uppercase tracking-wider text-ink-soft/45">atau</span>
        <span className="h-px flex-1 bg-sand-dark/50" />
      </div>

      <form action={signInWithGoogleAction}>
        <input type="hidden" name="next" value={next} />
        <Button type="submit" variant="secondary" size="lg" className="w-full">
          <GoogleIcon />
          Daftar dengan Google
        </Button>
      </form>

      <p className="mt-6 text-center text-[0.8rem] text-ink-soft">
        Sudah punya akun?{" "}
        <Link href={`/masuk?next=${encodeURIComponent(next)}`} className="font-semibold text-moss hover:underline">
          Masuk
        </Link>
      </p>

      <p className="mt-5 flex items-start justify-center gap-1.5 text-center text-[0.62rem] leading-relaxed text-ink-soft/45">
        <AlertCircle className="mt-0.5 h-3 w-3 shrink-0" />
        Kami tidak pernah meminta kode OTP atau kata sandi melalui WhatsApp.
      </p>
    </div>
  );
}
