import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, HeartHandshake, PawPrint, Plus, Search } from "lucide-react";

import { RealtimeRefresh } from "@/components/admin/realtime-refresh";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { PetVisual } from "@/components/ui/pet-visual";
import { requireAdminAccess } from "@/lib/auth";
import { APPLICATION_STATUS_META, SPECIES_EMOJI } from "@/lib/constants";
import { getAdminAdoptionPets, getAdminApplications } from "@/lib/data/admin";
import { cn, formatDate, formatPetAge } from "@/lib/utils";

export const metadata: Metadata = { title: "Manajemen adopsi" };
export const dynamic = "force-dynamic";

const tabs = [
  { value: "all", label: "Semua" },
  { value: "submitted", label: "Baru" },
  { value: "reviewing", label: "Ditinjau" },
  { value: "interview", label: "Wawancara" },
  { value: "approved", label: "Disetujui" },
  { value: "rejected", label: "Ditolak" },
];

export default async function AdminAdoptionPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requireAdminAccess("adoption");
  const query = await searchParams;
  const tab = typeof query.status === "string" ? query.status : "all";
  const q = typeof query.q === "string" ? query.q.toLowerCase() : "";
  const [{ applications }, { pets }] = await Promise.all([
    getAdminApplications(tab === "all" ? undefined : tab),
    getAdminAdoptionPets(),
  ]);
  const filtered = applications.filter(
    (application) =>
      !q ||
      (application.pet?.name ?? "").toLowerCase().includes(q) ||
      application.full_name.toLowerCase().includes(q) ||
      application.application_number.toLowerCase().includes(q),
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="eyebrow mb-2">Adopsi</p>
          <h1 className="text-3xl">Pengajuan & listing</h1>
          <p className="mt-1 text-sm text-ink-soft">
            Tinjau pengajuan, jadwalkan wawancara, dan kelola listing hewan.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <RealtimeRefresh tables={["adoption_applications", "adoptable_pets"]} />
          <ButtonLink href="/admin/adopsi/hewan" size="sm" variant="secondary">
            <PawPrint className="h-4 w-4" /> Kelola listing ({pets.length})
          </ButtonLink>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        {[
          { label: "Hewan tersedia", value: pets.filter((pet) => pet.status === "available").length, tone: "bg-sage text-moss" },
          { label: "Dalam proses", value: pets.filter((pet) => pet.status === "in_process").length, tone: "bg-gold-light text-[#7a5a0a]" },
          { label: "Sudah diadopsi", value: pets.filter((pet) => pet.status === "adopted").length, tone: "bg-sky text-[#285463]" },
        ].map((stat) => (
          <div key={stat.label} className={cn("flex items-center gap-3 rounded-2xl border border-sand-dark/45 bg-cream-soft p-4")}>
            <span className={`grid h-9 w-9 place-items-center rounded-full ${stat.tone}`}>
              <HeartHandshake className="h-4 w-4" />
            </span>
            <div>
              <p className="text-lg font-bold text-ink">{stat.value}</p>
              <p className="text-[0.65rem] text-ink-soft/60">{stat.label}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap gap-1.5 rounded-2xl border border-sand-dark/45 bg-cream-soft p-2">
        {tabs.map((item) => (
          <Link
            key={item.value}
            href={item.value === "all" ? "/admin/adopsi" : `/admin/adopsi?status=${item.value}`}
            className={cn(
              "rounded-full px-3 py-1.5 text-[0.7rem] font-semibold transition",
              tab === item.value ? "bg-ink text-cream-soft" : "text-ink-soft hover:bg-ink/[0.04]",
            )}
          >
            {item.label}
          </Link>
        ))}
      </div>

      <form action="/admin/adopsi" method="get" className="flex gap-2 rounded-2xl border border-sand-dark/45 bg-cream-soft p-3">
        {tab !== "all" ? <input type="hidden" name="status" value={tab} /> : null}
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-soft/40" />
          <input name="q" type="search" defaultValue={q} placeholder="Cari hewan, pemohon, nomor pengajuan…" className="field pl-9" />
        </div>
        <button type="submit" className="inline-flex h-10 items-center rounded-full bg-moss px-4 text-[0.72rem] font-semibold text-cream-soft">Cari</button>
      </form>

      <div className="space-y-2.5">
        {filtered.length === 0 ? (
          <div className="rounded-[2rem] border border-dashed border-sand-dark bg-cream-soft px-6 py-14 text-center">
            <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-sand/50 text-2xl">🐾</span>
            <p className="mt-3 text-sm font-semibold text-ink">Tidak ada pengajuan</p>
            <p className="text-[0.7rem] text-ink-soft/60">Coba filter atau kata kunci lain.</p>
          </div>
        ) : (
          filtered.map((application) => {
            const status = APPLICATION_STATUS_META[application.status] ?? APPLICATION_STATUS_META.submitted;
            return (
              <Link
                key={application.id}
                href={`/admin/adopsi/${application.id}`}
                className="group flex flex-col gap-3 rounded-[1.5rem] border border-sand-dark/50 bg-cream-soft p-4 transition hover:border-moss/30 sm:flex-row sm:items-center"
              >
                <PetVisual
                  name={application.pet?.name ?? "Adopsi"}
                  emoji={SPECIES_EMOJI[application.pet?.species ?? "kucing"] ?? "🐾"}
                  imageUrl={application.pet?.photos?.[0]}
                  className="h-14 w-14 shrink-0 rounded-2xl"
                  sizes="56px"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-[0.82rem] font-semibold text-ink">
                      {application.pet?.name ?? "Hewan"} · {application.full_name}
                    </p>
                    <Badge tone={status.tone}>{status.label}</Badge>
                  </div>
                  <p className="mt-0.5 text-[0.65rem] text-ink-soft/60">
                    {application.application_number} · {formatDate(application.created_at)}
                  </p>
                  <p className="mt-0.5 text-[0.65rem] text-ink-soft/55">
                    {application.pet?.breed ?? "—"} · {formatPetAge(application.pet?.age_months)} · {application.phone}
                  </p>
                </div>
                <ArrowRight className="hidden h-4 w-4 text-ink-soft/30 transition group-hover:translate-x-0.5 group-hover:text-moss sm:block" />
              </Link>
            );
          })
        )}
      </div>
    </div>
  );
}
