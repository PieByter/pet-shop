import Link from "next/link";
import { Bell, ChevronDown, LayoutDashboard, LogOut, ShoppingBag, UserRound } from "lucide-react";

import { signOutAction } from "@/app/actions/auth";
import { Logo } from "@/components/site/logo";
import { MobileNav } from "@/components/site/mobile-nav";
import { NavLinks } from "@/components/site/nav-links";
import { ButtonLink } from "@/components/ui/button";
import { getAuthContext, displayName } from "@/lib/auth";
import { isSupabaseConfigured } from "@/lib/env";
import { getCartSummary } from "@/lib/data/cart";
import { SITE, STAFF_ROLES } from "@/lib/constants";
import { initials } from "@/lib/utils";

export async function SiteHeader() {
  const [auth, cart] = await Promise.all([getAuthContext(), getCartSummary()]);
  const name = displayName(auth.profile, auth.user);
  const isStaff = Boolean(auth.profile && STAFF_ROLES.includes(auth.profile.role));
  const demo = !isSupabaseConfigured();

  return (
    <header className="sticky top-0 z-50">
      <div className="bg-ink text-cream-soft">
        <div className="container-page flex h-9 items-center justify-between gap-3 text-[0.66rem] font-medium tracking-wide">
          {demo ? (
            <p className="flex min-w-0 items-center gap-2">
              <span className="inline-flex h-1.5 w-1.5 shrink-0 animate-pulse rounded-full bg-gold" />
              <span className="truncate">
                Mode demo — katalog & panel admin memakai data contoh.
              </span>
              <Link href="/admin" className="hidden shrink-0 text-gold hover:underline sm:inline">
                Lihat admin
              </Link>
            </p>
          ) : (
            <p className="truncate">
              Gratis ongkir belanja min. Rp300.000 · Kode <span className="text-gold">HEMAT10</span>
            </p>
          )}
          <p className="hidden shrink-0 items-center gap-4 text-cream-soft/75 sm:flex">
            <span>{SITE.hours}</span>
            <span className="h-3 w-px bg-cream-soft/20" />
            <span>{SITE.phone}</span>
          </p>
        </div>
      </div>

      <div className="border-b border-sand-dark/45 bg-cream/90 backdrop-blur-xl">
        <div className="container-page flex h-[4.35rem] items-center justify-between gap-4">
          <Logo />

          <NavLinks />

          <div className="flex items-center gap-1.5 sm:gap-2">
            <Link
              href="/keranjang"
              className="relative grid h-10 w-10 place-items-center rounded-full border border-sand-dark/65 bg-cream-soft text-ink transition hover:border-moss/30 hover:text-moss"
              aria-label={`Keranjang, ${cart.count} item`}
            >
              <ShoppingBag className="h-[1.15rem] w-[1.15rem]" />
              {cart.count > 0 ? (
                <span className="absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-coral px-1 text-[0.62rem] font-bold text-white ring-2 ring-cream">
                  {cart.count > 9 ? "9+" : cart.count}
                </span>
              ) : null}
            </Link>

            {auth.user ? (
              <details className="group relative hidden sm:block">
                <summary className="flex cursor-pointer list-none items-center gap-2 rounded-full border border-sand-dark/65 bg-cream-soft py-1 pl-1 pr-2.5 transition hover:border-moss/30 [&::-webkit-details-marker]:hidden">
                  <span className="grid h-8 w-8 place-items-center rounded-full bg-sage text-[0.72rem] font-bold text-moss-dark">
                    {initials(name)}
                  </span>
                  <span className="max-w-24 truncate text-[0.78rem] font-semibold text-ink">
                    {name.split(" ")[0]}
                  </span>
                  <ChevronDown className="h-3.5 w-3.5 text-ink-soft/50 transition group-open:rotate-180" />
                </summary>
                <div className="absolute right-0 top-[calc(100%+0.6rem)] w-60 overflow-hidden rounded-2xl border border-sand-dark/60 bg-cream-soft p-2 shadow-soft">
                  <div className="border-b border-sand-dark/40 px-3 pb-2.5 pt-2">
                    <p className="truncate text-sm font-semibold text-ink">{name}</p>
                    <p className="truncate text-[0.7rem] text-ink-soft">{auth.user.email}</p>
                  </div>
                  <Link
                    href="/akun"
                    className="mt-1 flex items-center gap-2 rounded-xl px-3 py-2.5 text-[0.82rem] font-medium text-ink-soft hover:bg-moss/5 hover:text-ink"
                  >
                    <UserRound className="h-4 w-4" />
                    Akun & pesanan
                  </Link>
                  <Link
                    href="/akun/notifikasi"
                    className="flex items-center gap-2 rounded-xl px-3 py-2.5 text-[0.82rem] font-medium text-ink-soft hover:bg-moss/5 hover:text-ink"
                  >
                    <Bell className="h-4 w-4" />
                    Notifikasi
                  </Link>
                  {isStaff ? (
                    <Link
                      href="/admin"
                      className="flex items-center gap-2 rounded-xl px-3 py-2.5 text-[0.82rem] font-medium text-ink-soft hover:bg-moss/5 hover:text-ink"
                    >
                      <LayoutDashboard className="h-4 w-4" />
                      Panel admin
                    </Link>
                  ) : null}
                  <form action={signOutAction}>
                    <button
                      type="submit"
                      className="flex w-full items-center gap-2 rounded-xl px-3 py-2.5 text-left text-[0.82rem] font-medium text-coral-dark hover:bg-coral/5"
                    >
                      <LogOut className="h-4 w-4" />
                      Keluar
                    </button>
                  </form>
                </div>
              </details>
            ) : (
              <ButtonLink href="/masuk" variant="primary" size="sm" className="hidden sm:inline-flex">
                Masuk
              </ButtonLink>
            )}

            <MobileNav
              userName={auth.user ? name : null}
              isStaff={isStaff}
              cartCount={cart.count}
              isLoggedIn={Boolean(auth.user)}
            />
          </div>
        </div>
      </div>
    </header>
  );
}
