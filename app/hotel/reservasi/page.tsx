import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ShieldCheck } from "lucide-react";

import { HotelBookingForm } from "@/components/hotel/hotel-booking-form";
import { getAuthContext, displayName } from "@/lib/auth";
import { getUserPets } from "@/lib/data/account";
import { getPublicRoomTypes } from "@/lib/data/public";
import { redirect } from "next/navigation";

export const metadata: Metadata = { title: "Reservasi pet hotel" };
export const dynamic = "force-dynamic";

export default async function HotelReservationPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const query = await searchParams;
  const auth = await getAuthContext();
  if (!auth.user || !auth.profile) {
    redirect(`/masuk?next=${encodeURIComponent("/hotel/reservasi")}`);
  }

  const [{ rooms }, pets] = await Promise.all([
    getPublicRoomTypes(),
    getUserPets(auth.user.id),
  ]);

  return (
    <section className="container-page py-8 md:py-12">
      <Link href="/hotel" className="inline-flex items-center gap-2 text-[0.78rem] font-semibold text-ink-soft hover:text-moss">
        <ArrowLeft className="h-4 w-4" /> Kembali ke pet hotel
      </Link>

      <div className="mt-5 flex flex-col justify-between gap-3 md:flex-row md:items-end">
        <div>
          <p className="eyebrow mb-2">Reservasi hotel</p>
          <h1 className="text-3xl md:text-4xl">Rencanakan menginap mereka</h1>
          <p className="mt-1 max-w-xl text-sm text-ink-soft">
            Pilih kamar, tanggal, dan add-on. Ketersediaan dicek real-time untuk mencegah
            overbooking.
          </p>
        </div>
        <div className="flex items-center gap-1.5 rounded-full bg-sage/60 px-3 py-1.5 text-[0.68rem] font-medium text-moss-dark">
          <ShieldCheck className="h-3.5 w-3.5" /> Kartu vaksin wajib
        </div>
      </div>

      <div className="mt-7">
        <HotelBookingForm
          roomTypes={rooms}
          pets={pets}
          defaultName={displayName(auth.profile, auth.user)}
          defaultPhone={auth.profile.phone ?? ""}
          preselectedRoom={typeof query.room === "string" ? query.room : undefined}
        />
      </div>
    </section>
  );
}
