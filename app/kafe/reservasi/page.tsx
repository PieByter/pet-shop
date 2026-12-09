import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Coffee } from "lucide-react";

import { CafeReservationForm } from "@/components/cafe/reservation-form";
import { ButtonLink } from "@/components/ui/button";
import { getAuthContext, displayName } from "@/lib/auth";
import { getCafeSlots } from "@/lib/data/public";

export const metadata: Metadata = { title: "Reservasi pet cafe" };
export const dynamic = "force-dynamic";

export default async function CafeReservationPage() {
  const [{ slots }, auth] = await Promise.all([getCafeSlots(), getAuthContext()]);

  return (
    <section className="container-page py-8 md:py-12">
      <Link href="/kafe" className="inline-flex items-center gap-2 text-[0.78rem] font-semibold text-ink-soft hover:text-moss">
        <ArrowLeft className="h-4 w-4" /> Kembali ke pet cafe
      </Link>

      <div className="mt-5 flex flex-col justify-between gap-3 md:flex-row md:items-end">
        <div>
          <p className="eyebrow mb-2">Reservasi kafe</p>
          <h1 className="text-3xl md:text-4xl">Pilih waktu kunjunganmu</h1>
          <p className="mt-1 max-w-xl text-sm text-ink-soft">
            Kapasitas tiap slot terbatas agar hewan dan pengunjung sama-sama nyaman. Reservasi
            gratis, tanpa cover charge.
          </p>
        </div>
        <span className="flex items-center gap-1.5 rounded-full bg-[#e6edf0] px-3 py-1.5 text-[0.68rem] font-medium text-[#285463]">
          <Coffee className="h-3.5 w-3.5" /> Buka 10.00–21.00 WIB
        </span>
      </div>

      <div className="mt-7">
        {slots.length === 0 ? (
          <div className="rounded-[2rem] border border-dashed border-sand-dark bg-cream-soft px-6 py-16 text-center">
            <span className="text-4xl">☕</span>
            <h2 className="mt-3 text-2xl">Belum ada slot tersedia</h2>
            <p className="mt-1 text-sm text-ink-soft">Silakan cek kembali nanti atau hubungi kami.</p>
            <ButtonLink href="/kafe" className="mt-4" variant="secondary">
              Kembali ke cafe
            </ButtonLink>
          </div>
        ) : (
          <CafeReservationForm
            slots={slots}
            defaultName={auth.profile ? displayName(auth.profile, auth.user) : ""}
            defaultPhone={auth.profile?.phone ?? ""}
          />
        )}
      </div>
    </section>
  );
}
