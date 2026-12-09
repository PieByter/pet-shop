import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, HeartHandshake } from "lucide-react";

import { AccountFlash, readAccountQuery } from "@/components/account/flash";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { PetVisual } from "@/components/ui/pet-visual";
import { requireUser } from "@/lib/auth";
import { APPLICATION_STATUS_META, SPECIES_EMOJI } from "@/lib/constants";
import { getUserApplications } from "@/lib/data/account";
import { formatDate, formatPetAge } from "@/lib/utils";

export const metadata: Metadata = { title: "Pengajuan adopsi" };
export const dynamic = "force-dynamic";

export default async function AccountAdoptionPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { user } = await requireUser("/akun/adopsi");
  const query = await searchParams;
  const flash = readAccountQuery(query);
  const applications = await getUserApplications(user.id);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="eyebrow mb-2">Adopsi</p>
          <h1 className="text-3xl">Cerita adopsimu</h1>
          <p className="mt-1 text-sm text-ink-soft">
            Pantau pengajuan, perjanjian, dan tindak lanjut setelah adopsi.
          </p>
        </div>
        <ButtonLink href="/adopsi" size="sm">
          Cari hewan <ArrowRight className="h-4 w-4" />
        </ButtonLink>
      </div>

      <AccountFlash
        status={flash.status}
        error={flash.error}
        labels={{ "pengajuan-diajukan": "Pengajuan adopsi berhasil dikirim. Tim kami akan meninjau dalam 2–4 hari kerja." }}
      />

      {applications.length === 0 ? (
        <div className="flex flex-col items-center rounded-[2rem] border border-dashed border-sand-dark bg-cream-soft px-6 py-16 text-center">
          <span className="grid h-20 w-20 place-items-center rounded-full bg-sand/50">
            <HeartHandshake className="h-8 w-8 text-moss/60" />
          </span>
          <h2 className="mt-4 text-2xl">Belum ada pengajuan adopsi</h2>
          <p className="mt-2 max-w-sm text-sm leading-relaxed text-ink-soft">
            Setiap adopsi dimulai dari perkenalan. Lihat hewan yang sedang mencari rumah, lalu
            ajukan adopsi jika cocok.
          </p>
          <ButtonLink href="/adopsi" className="mt-5">
            Lihat hewan adopsi
          </ButtonLink>
        </div>
      ) : (
        <div className="space-y-3">
          {applications.map((application) => {
            const status = APPLICATION_STATUS_META[application.status] ?? APPLICATION_STATUS_META.submitted;
            return (
              <Link
                key={application.id}
                href={`/akun/adopsi/${application.id}`}
                className="flex flex-col gap-4 rounded-[1.75rem] border border-sand-dark/50 bg-cream-soft p-4 transition hover:border-moss/30 sm:flex-row sm:items-center md:p-5"
              >
                <PetVisual
                  name={application.pet?.name ?? "Adopsi"}
                  emoji={SPECIES_EMOJI[application.pet?.species ?? "kucing"] ?? "🐾"}
                  imageUrl={application.pet?.photos?.[0]}
                  className="h-20 w-20 shrink-0 rounded-2xl"
                  sizes="80px"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-[0.95rem] font-semibold text-ink">
                      {application.pet?.name ?? "Hewan adopsi"}
                    </h2>
                    <Badge tone={status.tone}>{status.label}</Badge>
                    {application.agreement?.signed_at ? <Badge tone="sage">Perjanjian ditandatangani</Badge> : null}
                  </div>
                  <p className="mt-1 text-[0.7rem] text-ink-soft/65">
                    {application.application_number} · diajukan {formatDate(application.created_at)}
                  </p>
                  <p className="mt-1 line-clamp-1 text-[0.75rem] text-ink-soft">
                    {application.pet?.breed ?? "Ras tidak diketahui"} · {formatPetAge(application.pet?.age_months)}
                  </p>
                </div>
                <span className="inline-flex items-center gap-1 text-[0.7rem] font-semibold text-ink-soft/60">
                  Detail <ArrowRight className="h-3 w-3" />
                </span>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
