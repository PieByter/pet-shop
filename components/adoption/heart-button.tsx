import { Heart } from "lucide-react";

export function HeartButton({ favorite }: { favorite: boolean }) {
  return (
    <button
      type="submit"
      className={
        favorite
          ? "inline-flex h-12 items-center gap-2 rounded-full border border-coral/30 bg-coral-light px-5 text-sm font-semibold text-coral-dark transition hover:bg-coral/15"
          : "inline-flex h-12 items-center gap-2 rounded-full border border-sand-dark bg-white px-5 text-sm font-semibold text-ink-soft transition hover:border-coral/30 hover:text-coral-dark"
      }
      aria-label={favorite ? "Hapus dari favorit" : "Simpan ke favorit"}
    >
      <Heart className={favorite ? "h-4 w-4 fill-coral text-coral" : "h-4 w-4"} />
      {favorite ? "Tersimpan" : "Simpan"}
    </button>
  );
}
