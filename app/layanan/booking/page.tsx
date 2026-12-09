import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Clock3, ShieldCheck } from "lucide-react";
import { redirect } from "next/navigation";

import { ServiceBookingForm } from "@/components/services/service-booking-form";
import { getAuthContext } from "@/lib/auth";
import { getUserPets } from "@/lib/data/account";
import { getPublicServices } from "@/lib/data/public";
import { getServiceAvailability } from "@/lib/data/services";

export const metadata: Metadata = { title: "Booking layanan" };
export const dynamic = "force-dynamic";

export default async function ServiceBookingPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const query = await searchParams;
  const auth = await getAuthContext();
  if (!auth.user || !auth.profile) {
    redirect(`/masuk?next=${encodeURIComponent("/layanan/booking")}`);
  }

  const [{ services, staff }, pets, availability] = await Promise.all([
    getPublicServices(),
    getUserPets(auth.user.id),
    getServiceAvailability(14),
  ]);

  return (
    <section className="container-page py-8 md:py-12">
      <Link href="/layanan" className="inline-flex items-center gap-2 text-[0.78rem] font-semibold text-ink-soft hover:text-moss">
        <ArrowLeft className="h-4 w-4" /> Kembali ke layanan
      </Link>

      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="eyebrow mb-2">Booking layanan</p>
          <h1 className="text-3xl md:text-4xl">Atur jadwal perawatan</h1>
          <p className="mt-1 max-w-xl text-sm text-ink-soft">
            Pilih layanan, hewan, dan slot. Kapasitas groomer dibatasi agar antrean tidak menumpuk,
            lengkap dengan estimasi mulai dan selesai.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="flex items-center gap-1.5 rounded-full bg-sage/60 px-3 py-1.5 text-[0.66rem] font-medium text-moss-dark">
            <ShieldCheck className="h-3.5 w-3.5" /> Staf profesional
          </span>
          <span className="flex items-center gap-1.5 rounded-full bg-sand/60 px-3 py-1.5 text-[0.66rem] font-medium text-ink-soft">
            <Clock3 className="h-3.5 w-3.5" /> Kapasitas & estimasi
          </span>
        </div>
      </div>

      <div className="mt-7">
        <ServiceBookingForm
          services={services}
          staff={staff}
          pets={pets}
          bookings={availability.bookings}
          preselectedService={typeof query.service === "string" ? query.service : undefined}
        />
      </div>
    </section>
  );
}
