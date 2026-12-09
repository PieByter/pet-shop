import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft, HeartHandshake } from "lucide-react";

import { AdoptionApplyForm } from "@/components/adoption/adoption-apply-form";
import { ButtonLink } from "@/components/ui/button";
import { displayName, getAuthContext } from "@/lib/auth";
import { getAdoptablePetBySlug } from "@/lib/data/public";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

export const metadata: Metadata = { title: "Ajukan adopsi" };
export const dynamic = "force-dynamic";

export default async function AdoptionApplyPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const auth = await getAuthContext();

  if (!auth.user || !auth.profile) {
    redirect(`/masuk?next=${encodeURIComponent(`/adopsi/${slug}/ajukan`)}`);
  }

  const { pet } = await getAdoptablePetBySlug(slug);
  if (!pet) notFound();
  if (pet.status === "adopted") redirect(`/adopsi/${pet.slug}`);

  const supabase = createSupabaseAdminClient();
  const { data: existing } = supabase
    ? await supabase
        .from("adoption_applications")
        .select("id, status")
        .eq("user_id", auth.user.id)
        .eq("adoptable_pet_id", pet.id)
        .in("status", ["submitted", "reviewing", "interview", "approved"])
        .maybeSingle()
    : { data: null };

  return (
    <section className="container-page py-8 md:py-12">
      <Link href={`/adopsi/${pet.slug}`} className="inline-flex items-center gap-2 text-[0.78rem] font-semibold text-ink-soft hover:text-moss">
        <ArrowLeft className="h-4 w-4" /> Kembali ke profil {pet.name}
      </Link>

      <div className="mt-5">
        <p className="eyebrow mb-2">Formulir adopsi</p>
        <h1 className="text-3xl md:text-4xl">Ajukan adopsi {pet.name}</h1>
        <p className="mt-1 max-w-2xl text-sm leading-relaxed text-ink-soft">
          Jawab dengan jujur dan lengkap. Tim adopsi akan meninjau setiap pengajuan secara manual,
          biasanya dalam 2–4 hari kerja.
        </p>
      </div>

      {existing ? (
        <div className="mt-6 rounded-[2rem] border border-sand-dark/50 bg-cream-soft p-8 text-center">
          <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-sage text-moss">
            <HeartHandshake className="h-7 w-7" />
          </span>
          <h2 className="mt-4 text-2xl">Kamu sudah mengajukan adopsi {pet.name}</h2>
          <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-ink-soft">
            Pengajuanmu sedang diproses. Kamu bisa memantau status dan catatan tim di halaman akun.
          </p>
          <ButtonLink href={`/akun/adopsi/${existing.id}`} className="mt-5">
            Lihat pengajuan
          </ButtonLink>
        </div>
      ) : (
        <div className="mt-7">
          <AdoptionApplyForm
            pet={pet}
            defaultName={displayName(auth.profile, auth.user)}
            defaultPhone={auth.profile.phone ?? ""}
          />
        </div>
      )}
    </section>
  );
}
