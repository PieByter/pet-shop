"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronRight, LogIn, Menu, ShoppingBag, UserRound, X } from "lucide-react";

import { Logo } from "@/components/site/logo";
import { NAV_LINKS } from "@/lib/constants";
import { cn } from "@/lib/utils";

export function MobileNav({
  userName,
  isStaff,
  cartCount,
  isLoggedIn,
}: {
  userName: string | null;
  isStaff: boolean;
  cartCount: number;
  isLoggedIn: boolean;
}) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <div className="lg:hidden">
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="grid h-10 w-10 place-items-center rounded-full border border-sand-dark/70 bg-cream-soft text-ink"
        aria-label="Buka menu"
      >
        <Menu className="h-5 w-5" />
      </button>

      <div
        className={cn(
          "fixed inset-0 z-[70] bg-ink/30 backdrop-blur-sm transition-opacity duration-300",
          open ? "pointer-events-auto opacity-100" : "pointer-events-none opacity-0",
        )}
        onClick={() => setOpen(false)}
        aria-hidden="true"
      />

      <div
        className={cn(
          "fixed inset-y-0 right-0 z-[80] flex w-[min(88vw,22rem)] flex-col bg-cream shadow-2xl transition-transform duration-300",
          open ? "translate-x-0" : "translate-x-full",
        )}
        role="dialog"
        aria-modal="true"
        aria-label="Menu navigasi"
      >
        <div className="flex items-center justify-between border-b border-sand-dark/50 px-5 py-4">
          <Logo />
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="grid h-10 w-10 place-items-center rounded-full bg-ink/5 text-ink"
            aria-label="Tutup menu"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-6">
          <p className="eyebrow mb-3">Jelajahi</p>
          <nav className="flex flex-col">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="group flex items-center justify-between border-b border-sand-dark/35 py-3.5 text-[0.98rem] font-semibold text-ink"
              >
                {link.label}
                <ChevronRight className="h-4 w-4 text-ink-soft/40 transition group-hover:translate-x-0.5 group-hover:text-moss" />
              </Link>
            ))}
          </nav>

          <p className="eyebrow mb-3 mt-7">Akunmu</p>
          <div className="flex flex-col gap-2">
            {isLoggedIn ? (
              <>
                <Link
                  href="/akun"
                  className="flex items-center gap-2.5 rounded-2xl bg-white/70 px-4 py-3 text-sm font-semibold text-ink"
                >
                  <UserRound className="h-4 w-4 text-moss" />
                  {userName ?? "Akun saya"}
                </Link>
                {isStaff ? (
                  <Link
                    href="/admin"
                    className="flex items-center gap-2.5 rounded-2xl bg-moss px-4 py-3 text-sm font-semibold text-cream-soft"
                  >
                    Panel admin
                  </Link>
                ) : null}
              </>
            ) : (
              <Link
                href="/masuk"
                className="flex items-center gap-2.5 rounded-2xl bg-white/70 px-4 py-3 text-sm font-semibold text-ink"
              >
                <LogIn className="h-4 w-4 text-moss" />
                Masuk atau daftar
              </Link>
            )}
            <Link
              href="/keranjang"
              className="flex items-center justify-between rounded-2xl bg-white/70 px-4 py-3 text-sm font-semibold text-ink"
            >
              <span className="flex items-center gap-2.5">
                <ShoppingBag className="h-4 w-4 text-moss" />
                Keranjang
              </span>
              <span className="grid h-6 min-w-6 place-items-center rounded-full bg-moss px-1.5 text-[0.68rem] font-bold text-cream-soft">
                {cartCount}
              </span>
            </Link>
          </div>
        </div>

        <div className="border-t border-sand-dark/50 px-5 py-5 text-xs leading-relaxed text-ink-soft/80">
          <p>Setiap hari 08.00–21.00 WIB</p>
          <p className="mt-1">Jl. Melati Raya No. 18, Jakarta Selatan</p>
        </div>
      </div>
    </div>
  );
}
