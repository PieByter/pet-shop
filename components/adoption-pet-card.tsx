import Link from "next/link";
import { ArrowUpRight, MapPin } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { PetVisual } from "@/components/ui/pet-visual";
import { ADOPTION_STATUS_META, SPECIES_EMOJI, SPECIES_LABEL } from "@/lib/constants";
import type { AdoptablePet } from "@/lib/types";
import { formatIDR, formatPetAge } from "@/lib/utils";

export function AdoptionPetCard({ pet }: { pet: AdoptablePet }) {
  const status = ADOPTION_STATUS_META[pet.status] ?? ADOPTION_STATUS_META.available;
  const emoji = SPECIES_EMOJI[pet.species] ?? "🐾";

  return (
    <Link
      href={`/adopsi/${pet.slug}`}
      className="group flex h-full flex-col overflow-hidden rounded-[1.8rem] border border-sand-dark/50 bg-cream-soft shadow-[0_12px_30px_-24px_rgba(24,35,27,0.4)] transition duration-300 hover:-translate-y-1 hover:border-moss/30 hover:shadow-[0_20px_40px_-24px_rgba(24,35,27,0.35)]"
    >
      <div className="relative p-2.5 pb-0">
        <PetVisual
          name={pet.name}
          emoji={emoji}
          imageUrl={pet.photos?.[0]}
          className="aspect-[5/4] w-full"
          sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
        />
        <div className="absolute left-5 top-5 flex flex-wrap gap-1.5">
          <Badge tone={status.tone}>{status.label}</Badge>
          {pet.is_featured ? <Badge tone="moss">Pilihan</Badge> : null}
        </div>
        <span className="absolute bottom-3 right-5 grid h-9 w-9 place-items-center rounded-full bg-white/85 text-moss opacity-0 backdrop-blur transition group-hover:opacity-100">
          <ArrowUpRight className="h-4 w-4" />
        </span>
      </div>

      <div className="flex flex-1 flex-col p-4 pt-3.5">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h3 className="font-display text-[1.45rem] font-semibold leading-none text-ink">
              {pet.name}
            </h3>
            <p className="mt-1.5 text-[0.75rem] text-ink-soft/80">
              {pet.breed ?? SPECIES_LABEL[pet.species] ?? pet.species}
            </p>
          </div>
          <span className="rounded-full bg-sand/55 px-2.5 py-1 text-[0.65rem] font-semibold text-ink-soft">
            {formatPetAge(pet.age_months)}
          </span>
        </div>

        <p className="mt-2.5 line-clamp-2 text-[0.78rem] leading-relaxed text-ink-soft/85">
          {pet.temperament ?? "Sedang mencari keluarga yang penyayang."}
        </p>

        <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-[0.7rem] text-ink-soft/70">
          <span className="inline-flex items-center gap-1">
            <MapPin className="h-3 w-3" />
            {pet.city ?? "Jakarta"}
          </span>
          <span>{pet.sex === "jantan" ? "Jantan" : pet.sex === "betina" ? "Betina" : "—"}</span>
          <span>{pet.vaccinated ? "Vaksin ✓" : "Vaksin belum"}</span>
        </div>

        <div className="mt-auto flex items-center justify-between border-t border-sand-dark/40 pt-3">
          <span className="text-[0.7rem] font-semibold text-moss">
            {pet.adoption_fee > 0 ? `Biaya adopsi ${formatIDR(pet.adoption_fee)}` : "Gratis adopsi"}
          </span>
          <span className="text-[0.7rem] font-semibold text-ink-soft/70 transition group-hover:text-moss">
            Kenalan →
          </span>
        </div>
      </div>
    </Link>
  );
}
