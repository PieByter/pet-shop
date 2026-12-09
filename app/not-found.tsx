import Link from "next/link";
import { ArrowRight, Home } from "lucide-react";

export default function NotFound() {
  return (
    <section className="container-page py-20 md:py-28">
      <div className="mx-auto max-w-xl text-center">
        <span className="mx-auto grid h-24 w-24 place-items-center rounded-full bg-sand/60 text-5xl">🐾</span>
        <p className="eyebrow mt-6">404 · Halaman tidak ditemukan</p>
        <h1 className="mt-2 text-4xl md:text-5xl">Sepertinya tersesat sebentar.</h1>
        <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-ink-soft">
          Halaman yang kamu cari tidak ada, sudah dipindahkan, atau link-nya salah. Mari kembali
          ke tempat yang aman.
        </p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Link href="/" className="inline-flex h-11 items-center gap-2 rounded-full bg-moss px-5 text-sm font-semibold text-cream-soft">
            <Home className="h-4 w-4" /> Beranda
          </Link>
          <Link href="/produk" className="inline-flex h-11 items-center gap-2 rounded-full border border-sand-dark bg-cream-soft px-5 text-sm font-semibold text-ink-soft">
            Jelajahi katalog <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}
