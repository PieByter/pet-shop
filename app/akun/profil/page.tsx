import type { Metadata } from "next";
import Link from "next/link";
import { Mail, ShieldCheck, UserRound } from "lucide-react";

import { updateProfileAction } from "@/app/actions/account";
import { AccountFlash, readAccountQuery } from "@/components/account/flash";
import { Button } from "@/components/ui/button";
import { displayName, requireUser } from "@/lib/auth";
import { ROLE_LABELS } from "@/lib/constants";
import { formatDate, initials } from "@/lib/utils";

export const metadata: Metadata = { title: "Profil akun" };
export const dynamic = "force-dynamic";

export default async function ProfilePage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { user, profile } = await requireUser("/akun/profil");
  const query = await searchParams;
  const flash = readAccountQuery(query);
  const name = displayName(profile, user);

  return (
    <div className="space-y-5">
      <div>
        <p className="eyebrow mb-2">Profil akun</p>
        <h1 className="text-3xl">Identitas & kontak</h1>
        <p className="mt-1 text-sm text-ink-soft">Pastikan data ini selalu terbaru.</p>
      </div>

      <AccountFlash
        status={flash.status}
        error={flash.error}
        labels={{ "profil-diperbarui": "Profil berhasil diperbarui." }}
      />

      <div className="grid gap-4 lg:grid-cols-[1fr_0.7fr]">
        <div className="rounded-[1.75rem] border border-sand-dark/50 bg-cream-soft p-5 md:p-6">
          <div className="flex items-center gap-3">
            <span className="grid h-14 w-14 place-items-center rounded-full bg-sage font-display text-xl font-bold text-moss-dark">
              {initials(name)}
            </span>
            <div>
              <p className="font-semibold text-ink">{name}</p>
              <p className="text-[0.72rem] text-ink-soft/65">
                {ROLE_LABELS[profile.role]} · sejak {formatDate(profile.created_at)}
              </p>
            </div>
          </div>

          <form action={updateProfileAction} className="mt-6 space-y-4">
            <div>
              <label htmlFor="full_name" className="field-label">
                Nama lengkap
              </label>
              <input
                id="full_name"
                name="full_name"
                defaultValue={profile.full_name ?? name}
                required
                minLength={2}
                className="field"
              />
            </div>
            <div>
              <label htmlFor="phone" className="field-label">
                Nomor HP / WhatsApp
              </label>
              <input
                id="phone"
                name="phone"
                type="tel"
                defaultValue={profile.phone ?? ""}
                className="field"
                placeholder="08xxxxxxxxxx"
              />
            </div>
            <div>
              <label htmlFor="email" className="field-label">
                Email
              </label>
              <input id="email" value={user.email ?? ""} readOnly className="field bg-sand/25 text-ink-soft" />
              <p className="mt-1.5 flex items-center gap-1 text-[0.65rem] text-ink-soft/55">
                <Mail className="h-3 w-3" /> Email dipakai untuk login dan tidak bisa diubah di sini.
              </p>
            </div>
            <Button type="submit">Simpan perubahan</Button>
          </form>
        </div>

        <div className="space-y-4">
          <div className="rounded-[1.75rem] border border-sand-dark/50 bg-cream-soft p-5">
            <p className="flex items-center gap-2 text-sm font-semibold text-ink">
              <ShieldCheck className="h-4 w-4 text-moss" /> Keamanan akun
            </p>
            <p className="mt-2 text-[0.72rem] leading-relaxed text-ink-soft/75">
              Akun terhubung ke Supabase Auth. Untuk mengganti kata sandi, gunakan tautan email
              di halaman masuk.
            </p>
            <Link href="/masuk" className="mt-3 inline-flex text-[0.72rem] font-semibold text-moss underline">
              Atur akses masuk →
            </Link>
          </div>

          <div className="rounded-[1.75rem] border border-sand-dark/50 bg-cream-soft p-5">
            <p className="flex items-center gap-2 text-sm font-semibold text-ink">
              <UserRound className="h-4 w-4 text-moss" /> Data pribadi
            </p>
            <p className="mt-2 text-[0.72rem] leading-relaxed text-ink-soft/75">
              Kami menyimpan hanya data yang diperlukan untuk pesanan, layanan, dan adopsi. Kamu
              dapat meminta penghapusan data melalui halo@pawnesia.id.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
