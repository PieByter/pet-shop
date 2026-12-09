import Link from "next/link";
import { ArrowLeft, Check } from "lucide-react";

import { Logo } from "@/components/site/logo";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <section className="container-page py-8 md:py-14">
      <div className="grid overflow-hidden rounded-[2.25rem] border border-sand-dark/50 bg-cream-soft shadow-soft lg:grid-cols-[0.92fr_1.08fr]">
        <aside className="relative hidden overflow-hidden bg-moss p-10 text-cream-soft lg:flex lg:flex-col">
          <div className="paw-pattern pointer-events-none absolute inset-0 opacity-10" />
          <div className="pointer-events-none absolute -bottom-24 -right-16 h-72 w-72 rounded-full bg-gold/15 blur-2xl" />

          <div className="relative">
            <Logo tone="light" />
            <p className="mt-14 font-display text-[2.5rem] leading-[1.08] text-cream-soft">
              Satu akun untuk
              <br />
              semua momen
              <br />
              <span className="italic text-gold">bersama mereka.</span>
            </p>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-cream-soft/65">
              Simpan profil hewan, lacak pesanan, kelola reservasi hotel, dan ikuti proses adopsi
              dalam satu tempat.
            </p>

            <ul className="mt-7 space-y-2.5 text-[0.82rem] text-cream-soft/80">
              {[
                "Rekomendasi produk sesuai profil hewan",
                "Riwayat pesanan & reservasi",
                "Laporan harian pet hotel",
                "Pengingat vaksin dan follow-up adopsi",
              ].map((item) => (
                <li key={item} className="flex items-center gap-2.5">
                  <span className="grid h-5 w-5 place-items-center rounded-full bg-gold/15 text-gold">
                    <Check className="h-3 w-3" />
                  </span>
                  {item}
                </li>
              ))}
            </ul>
          </div>

          <div className="relative mt-auto pt-12">
            <div className="rounded-2xl border border-cream-soft/10 bg-cream-soft/[0.06] p-4 backdrop-blur">
              <p className="text-[0.78rem] leading-relaxed text-cream-soft/80">
                “Dulu semua catatan Mochi tercecer di chat. Sekarang profil, vaksin, dan
                pengingatnya rapi di satu akun.”
              </p>
              <p className="mt-2 text-[0.68rem] font-semibold text-gold">Nadia & Mochi · Jakarta</p>
            </div>
            <div className="mt-6 flex items-center gap-3 text-3xl">
              <span className="animate-float">🐱</span>
              <span className="animate-float-slow">🐶</span>
              <span className="animate-float">🐰</span>
              <span className="ml-auto text-[0.65rem] uppercase tracking-[0.2em] text-cream-soft/35">
                Pawnesia
              </span>
            </div>
          </div>
        </aside>

        <div className="relative p-6 sm:p-10 md:p-14">
          <div className="mb-6 flex items-center justify-between lg:hidden">
            <Logo />
          </div>
          <Link
            href="/"
            className="mb-8 inline-flex items-center gap-2 text-[0.72rem] font-semibold text-ink-soft/70 hover:text-moss"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Kembali ke beranda
          </Link>
          {children}
        </div>
      </div>
    </section>
  );
}
