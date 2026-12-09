import Link from "next/link";
import { ArrowUpRight, LogOut } from "lucide-react";

import { signOutAction } from "@/app/actions/auth";
import { AdminNav } from "@/components/admin/admin-nav";
import { Logo } from "@/components/site/logo";
import { Badge } from "@/components/ui/badge";
import { requireAdminAccess } from "@/lib/auth";
import { ADMIN_MODULES, ROLE_LABELS, ROLE_MODULES } from "@/lib/constants";
import { initials } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const access = await requireAdminAccess();
  const effectiveModules = access.demo
    ? ADMIN_MODULES.map((item) => item.key)
    : access.profile.role === "super_admin"
      ? ADMIN_MODULES.map((item) => item.key)
      : (ROLE_MODULES[access.profile.role] ?? []);

  return (
    <div className="bg-[#f7f4ed]">
      {access.demo ? (
        <div className="border-b border-gold/40 bg-gold-light/80 px-4 py-2 text-center text-[0.7rem] font-medium text-ink">
          Mode demo — data contoh, perubahan tidak disimpan. Hubungkan Supabase untuk mengaktifkan
          operasional.
        </div>
      ) : null}

      <div className="container-page max-w-[92rem] py-6 md:py-8">
        <div className="grid gap-5 lg:grid-cols-[15rem_1fr]">
          <aside className="h-fit lg:sticky lg:top-6">
            <div className="flex items-center justify-between rounded-[1.5rem] border border-sand-dark/50 bg-cream-soft p-4">
              <div className="flex items-center gap-2">
                <Logo />
                <Badge tone="moss" className="mt-0.5">Admin</Badge>
              </div>
            </div>

            <div className="mt-3 rounded-[1.5rem] border border-sand-dark/50 bg-cream-soft p-2">
              <AdminNav modules={effectiveModules} />
            </div>

            <div className="mt-3 rounded-[1.5rem] border border-sand-dark/50 bg-cream-soft p-4">
              <div className="flex items-center gap-2.5">
                <span className="grid h-9 w-9 place-items-center rounded-full bg-ink text-[0.7rem] font-bold text-cream-soft">
                  {initials(access.profile.full_name ?? "Admin")}
                </span>
                <div className="min-w-0">
                  <p className="truncate text-[0.75rem] font-semibold text-ink">
                    {access.profile.full_name ?? "Admin"}
                  </p>
                  <p className="text-[0.62rem] text-ink-soft/60">
                    {ROLE_LABELS[access.profile.role]}
                  </p>
                </div>
              </div>
              <div className="mt-3 flex flex-col gap-1">
                <Link
                  href="/"
                  className="flex items-center gap-2 rounded-lg px-2 py-1.5 text-[0.68rem] font-medium text-ink-soft hover:bg-ink/[0.04]"
                >
                  <ArrowUpRight className="h-3.5 w-3.5" /> Lihat situs
                </Link>
                <form action={signOutAction}>
                  <button
                    type="submit"
                    className="flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left text-[0.68rem] font-medium text-ink-soft hover:bg-ink/[0.04]"
                  >
                    <LogOut className="h-3.5 w-3.5" /> Keluar
                  </button>
                </form>
              </div>
            </div>
          </aside>

          <div className="min-w-0">{children}</div>
        </div>
      </div>
    </div>
  );
}
