"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { AlertCircle, ArrowRight, CheckCircle2, Eye, EyeOff, Loader2, Mail, Sparkles } from "lucide-react";

import {
  sendMagicLinkAction,
  signInAction,
  signInWithGoogleAction,
  type AuthState,
} from "@/app/actions/auth";
import { Button } from "@/components/ui/button";
import { isSupabaseConfigured } from "@/lib/env";
import { cn } from "@/lib/utils";

export function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.27-4.74 3.27-8.1Z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.65l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84A11 11 0 0 0 12 23Z"
      />
      <path
        fill="#FBBC05"
        d="M5.84 14.11a6.6 6.6 0 0 1 0-4.22V7.05H2.18a11 11 0 0 0 0 9.9l3.66-2.84Z"
      />
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15A10.98 10.98 0 0 0 12 1 11 11 0 0 0 2.18 7.05l3.66 2.84c.87-2.6 3.3-4.51 6.16-4.51Z"
      />
    </svg>
  );
}

export function AuthNotice({ message, tone }: { message: string; tone: "error" | "success" | "info" }) {
  const styles = {
    error: "bg-coral-light text-coral-dark",
    success: "bg-sage/70 text-moss-dark",
    info: "bg-sky/70 text-[#285463]",
  };
  const Icon = tone === "success" ? CheckCircle2 : AlertCircle;
  return (
    <div className={cn("flex items-start gap-2 rounded-2xl px-4 py-3 text-[0.78rem] font-medium leading-relaxed", styles[tone])}>
      <Icon className="mt-0.5 h-4 w-4 shrink-0" />
      {message}
    </div>
  );
}

export function LoginForm({
  next,
  initialMessage,
}: {
  next: string;
  initialMessage?: string;
}) {
  const [mode, setMode] = useState<"password" | "magic">("password");
  const [showPassword, setShowPassword] = useState(false);
  const [passwordState, passwordAction, passwordPending] = useActionState<AuthState, FormData>(
    signInAction,
    null,
  );
  const [magicState, magicAction, magicPending] = useActionState<AuthState, FormData>(
    sendMagicLinkAction,
    null,
  );

  const state = mode === "password" ? passwordState : magicState;
  const pending = mode === "password" ? passwordPending : magicPending;

  return (
    <div>
      <p className="eyebrow mb-2">Selamat datang kembali</p>
      <h1 className="text-3xl md:text-4xl">Masuk ke Pawnesia</h1>
      <p className="mt-2 text-sm leading-relaxed text-ink-soft">
        Kelola pesanan, reservasi, dan profil hewanmu dalam satu tempat.
      </p>

      {!isSupabaseConfigured() ? (
        <div className="mt-5">
          <AuthNotice
            tone="info"
            message="Mode demo: Supabase belum dikonfigurasi. Halaman ini menampilkan tampilan form. Isi environment variables untuk mengaktifkan login."
          />
        </div>
      ) : null}

      {initialMessage ? (
        <div className="mt-5">
          <AuthNotice tone="info" message={initialMessage} />
        </div>
      ) : null}

      <div className="mt-6 grid grid-cols-2 gap-1 rounded-full bg-sand/45 p-1">
        {[
          { id: "password", label: "Kata sandi" },
          { id: "magic", label: "Tautan email" },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setMode(tab.id as "password" | "magic")}
            className={cn(
              "rounded-full px-4 py-2 text-[0.8rem] font-semibold transition",
              mode === tab.id ? "bg-cream-soft text-ink shadow-sm" : "text-ink-soft/65 hover:text-ink",
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {mode === "password" ? (
        <form action={passwordAction} className="mt-5 space-y-4">
          <input type="hidden" name="next" value={next} />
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
            <div className="flex items-center justify-between">
              <label htmlFor="password" className="field-label">
                Kata sandi
              </label>
              <button
                type="button"
                onClick={() => setMode("magic")}
                className="mb-1.5 text-[0.68rem] font-semibold text-moss hover:underline"
              >
                Lupa kata sandi?
              </button>
            </div>
            <div className="relative">
              <input
                id="password"
                name="password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                required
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

          {state?.error ? <AuthNotice tone="error" message={state.error} /> : null}
          {state?.success ? <AuthNotice tone="success" message={state.success} /> : null}

          <Button type="submit" size="lg" className="w-full" disabled={pending}>
            {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
            Masuk
            {!pending ? <ArrowRight className="h-4 w-4" /> : null}
          </Button>
        </form>
      ) : (
        <form action={magicAction} className="mt-5 space-y-4">
          <input type="hidden" name="next" value={next} />
          <div>
            <label htmlFor="magic_email" className="field-label">
              Email
            </label>
            <input
              id="magic_email"
              name="email"
              type="email"
              autoComplete="email"
              required
              placeholder="nama@email.com"
              className="field"
            />
          </div>
          {state?.error ? <AuthNotice tone="error" message={state.error} /> : null}
          {state?.success ? <AuthNotice tone="success" message={state.success} /> : null}
          <Button type="submit" size="lg" className="w-full" disabled={pending}>
            {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Mail className="h-4 w-4" />}
            Kirim tautan masuk
          </Button>
          <p className="text-center text-[0.68rem] leading-relaxed text-ink-soft/60">
            Kami akan mengirim tautan aman ke emailmu. Tidak perlu mengingat kata sandi.
          </p>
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
          Lanjut dengan Google
        </Button>
      </form>

      <p className="mt-6 text-center text-[0.8rem] text-ink-soft">
        Belum punya akun?{" "}
        <Link href={`/daftar?next=${encodeURIComponent(next)}`} className="font-semibold text-moss hover:underline">
          Daftar gratis
        </Link>
      </p>

      <p className="mt-6 flex items-center justify-center gap-1.5 text-center text-[0.62rem] text-ink-soft/45">
        <Sparkles className="h-3 w-3" /> Login email OTP juga didukung melalui tab tautan email.
      </p>
    </div>
  );
}
