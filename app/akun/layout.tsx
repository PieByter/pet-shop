import Link from "next/link";
import { LogOut, ShieldCheck, Sparkles } from "lucide-react";

import { signOutAction } from "@/app/actions/auth";
import { AccountNav } from "@/components/account/account-nav";
import { displayName, requireUser } from "@/lib/auth";
import { ROLE_LABELS, STAFF_ROLES } from "@/lib/constants";
import { formatDate, initials } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function AccountLayout({ children }: { children: React.ReactNode }) {
  const { user, profile } = await requireUser("/akun");
  const name = displayName(profile, user);
  const isStaff = STAFF_ROLES.includes(profile.role);

  return (
    <section className="container-page py-8 md:py-12">
      <div className="grid gap-7 lg:grid-cols-[16rem_1fr]">
        <aside className="h-fit lg:sticky lg:top-36">
          <div className="rounded-[1.75rem] border border-sand-dark/50 bg-cream-soft p-5 shadow-card">
            <div className="flex items-center gap-3">
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-sage font-display text-lg font-bold text-moss-dark">
                {initials(name)}
              </span>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-ink">{name}</p>
                <p className="truncate text-[0.68rem] text-ink-soft/65">{user.email}</p>
                <span className="mt-1 inline-flex rounded-full bg-moss/8 px-2 py-0.5 text-[0.6rem] font-semibold text-moss">
                  {ROLE_LABELS[profile.role]}
                </span>
              </div>
            </div>
            <div className="mt-4 rounded-xl bg-sand/35 px-3 py-2 text-[0.65rem] text-ink-soft/70">
              Bergabung {formatDate(profile.created_at)}
            </div>
          </div>

          <div className="mt-3 rounded-[1.5rem] border border-sand-dark/50 bg-cream-soft p-2">
            <AccountNav />
          </div>

          {isStaff ? (
            <Link
              href="/admin"
              className="mt-3 flex items-center gap-2 rounded-2xl bg-moss px-4 py-3 text-[0.78rem] font-semibold text-cream-soft"
            >
              <ShieldCheck className="h-4 w-4" />
              Buka panel admin
            </Link>
          ) : null}

          <div className="mt-3 rounded-[1.5rem] border border-sand-dark/45 bg-gold-light/60 px-4 py-4">
            <p className="flex items-center gap-1.5 text-[0.75rem] font-semibold text-ink">
              <Sparkles className="h-3.5 w-3.5 text-gold" /> Butuh bantuan?
            </p>
            <p className="mt-1 text-[0.68rem] leading-relaxed text-ink-soft/75">
              Tim kami siap membantu setiap hari 08.00–21.00 WIB.
            </p>
            <a
              href="https://wa.me/6281234567890"
              target="_blank"
              rel="noreferrer"
              className="mt-2 inline-flex text-[0.7rem] font-semibold text-moss underline"
            >
              Chat WhatsApp →
            </a>
          </div>

          <form action={signOutAction} className="mt-3">
            <button
              type="submit"
              className="flex w-full items-center justify-center gap-2 rounded-2xl border border-sand-dark/50 bg-cream-soft px-4 py-2.5 text-[0.75rem] font-semibold text-ink-soft transition hover:border-coral/30 hover:text-coral-dark"
            >
              <LogOut className="h-3.5 w-3.5" /> Keluar
            </button>
          </form>
        </aside>

        <div className="min-w-0">{children}</div>
      </div>
    </section>
  );
}
