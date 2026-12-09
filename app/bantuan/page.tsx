import type { Metadata } from "next";
import Link from "next/link";
import { Mail, MessageCircle, Phone, Truck, RotateCcw, CalendarX2, HeartHandshake, ShoppingBag, Hotel } from "lucide-react";

import { SITE } from "@/lib/constants";

export const metadata: Metadata = { title: "Pusat bantuan" };

const topics = [
  {
    icon: ShoppingBag,
    title: "Pesanan & pembayaran",
    text: "Cara cek status, mengubah alamat, atau menyelesaikan pembayaran yang tertunda.",
    href: "/akun/pesanan",
    label: "Buka pesanan",
  },
  {
    icon: Truck,
    title: "Pengiriman & resi",
    text: "Pesanan sebelum 15.00 WIB dikirim hari yang sama untuk Jabodetabek. Resi muncul di detail pesanan.",
    href: "/produk",
    label: "Mulai belanja",
  },
  {
    icon: RotateCcw,
    title: "Retur & barang rusak",
    text: "Klaim maksimal 2×24 jam setelah diterima dengan foto produk dan kemasan. Hubungi WhatsApp kami.",
    href: `https://wa.me/${SITE.whatsapp}`,
    label: "Chat tim kami",
  },
  {
    icon: CalendarX2,
    title: "Reservasi hotel & layanan",
    text: "Perubahan jadwal paling lambat 24 jam sebelum check-in. Hubungi staf agar kamar bisa disesuaikan.",
    href: "/akun/hotel",
    label: "Lihat reservasi",
  },
  {
    icon: HeartHandshake,
    title: "Adopsi & follow-up",
    text: "Pertanyaan tentang proses seleksi, wawancara, atau kondisi setelah adopsi.",
    href: "/akun/adopsi",
    label: "Lihat pengajuan",
  },
  {
    icon: Hotel,
    title: "Menginap untuk pertama kali?",
    text: "Pelajari syarat vaksin, barang bawaan, dan alur check-in di halaman pet hotel.",
    href: "/hotel",
    label: "Panduan hotel",
  },
];

export default function HelpPage() {
  return (
    <section className="container-page py-12 md:py-20">
      <div className="mx-auto max-w-2xl text-center">
        <p className="eyebrow mb-2">Pusat bantuan</p>
        <h1 className="text-4xl leading-[1.05] md:text-5xl">Ada yang bisa kami bantu?</h1>
        <p className="mx-auto mt-3 max-w-lg text-sm leading-relaxed text-ink-soft">
          Tim Pawnesia siap membantu setiap hari 08.00–21.00 WIB. Untuk hal mendesak, WhatsApp
          adalah jalur tercepat.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <a
            href={`https://wa.me/${SITE.whatsapp}`}
            target="_blank"
            rel="noreferrer"
            className="inline-flex h-11 items-center gap-2 rounded-full bg-moss px-5 text-sm font-semibold text-cream-soft"
          >
            <MessageCircle className="h-4 w-4" /> WhatsApp
          </a>
          <a
            href={`mailto:${SITE.email}`}
            className="inline-flex h-11 items-center gap-2 rounded-full border border-sand-dark bg-cream-soft px-5 text-sm font-semibold text-ink-soft"
          >
            <Mail className="h-4 w-4" /> Email
          </a>
          <a
            href={`tel:${SITE.phone.replace(/[^+\d]/g, "")}`}
            className="inline-flex h-11 items-center gap-2 rounded-full border border-sand-dark bg-cream-soft px-5 text-sm font-semibold text-ink-soft"
          >
            <Phone className="h-4 w-4" /> Telepon
          </a>
        </div>
      </div>

      <div className="mt-12 grid gap-3 md:grid-cols-2 lg:grid-cols-3">
        {topics.map((topic) => (
          <article key={topic.title} className="flex flex-col rounded-[1.75rem] border border-sand-dark/50 bg-cream-soft p-5">
            <span className="grid h-10 w-10 place-items-center rounded-full bg-sage text-moss">
              <topic.icon className="h-4 w-4" />
            </span>
            <h2 className="mt-3 text-lg">{topic.title}</h2>
            <p className="mt-1 flex-1 text-[0.75rem] leading-relaxed text-ink-soft/75">{topic.text}</p>
            <Link href={topic.href} className="mt-3 text-[0.72rem] font-semibold text-moss">
              {topic.label} →
            </Link>
          </article>
        ))}
      </div>

      <div className="mx-auto mt-12 max-w-2xl rounded-[2rem] bg-sand/35 p-6 text-center">
        <p className="font-display text-xl font-semibold text-ink">Kunjungi kami</p>
        <p className="mt-1 text-sm text-ink-soft">{SITE.address}</p>
        <p className="mt-0.5 text-[0.7rem] text-ink-soft/60">{SITE.hours}</p>
      </div>
    </section>
  );
}
