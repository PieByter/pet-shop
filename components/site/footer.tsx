import Link from "next/link";
import { Camera, Mail, MapPin, MessageCircle, Phone } from "lucide-react";

import { Logo } from "@/components/site/logo";
import { SITE } from "@/lib/constants";

const shopLinks = [
  { href: "/produk", label: "Semua produk" },
  { href: "/produk?category=makanan", label: "Makanan" },
  { href: "/produk?category=pasir-litter", label: "Pasir & litter" },
  { href: "/produk?category=mainan", label: "Mainan" },
  { href: "/produk?category=kesehatan", label: "Kesehatan" },
];

const serviceLinks = [
  { href: "/hotel", label: "Pet hotel" },
  { href: "/layanan", label: "Grooming & klinik" },
  { href: "/adopsi", label: "Adopsi hewan" },
  { href: "/kafe", label: "Pet cafe" },
  { href: "/kafe#event", label: "Event & kelas" },
];

export function SiteFooter() {
  return (
    <footer className="relative mt-20 overflow-hidden bg-moss-dark text-cream-soft">
      <div className="paw-pattern pointer-events-none absolute inset-0 opacity-[0.08]" />
      <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-gold/10 blur-3xl" />

      <div className="container-page relative py-14 md:py-20">
        <div className="grid gap-12 lg:grid-cols-[1.2fr_0.7fr_0.7fr_1fr]">
          <div>
            <Logo tone="light" />
            <p className="mt-5 max-w-xs text-sm leading-relaxed text-cream-soft/65">
              Satu tempat untuk merawat, memanjakan, dan menemukan rumah baru bagi sahabat
              berbulu. Dibuat dengan hati di Jakarta.
            </p>
            <div className="mt-6 flex gap-2">
              <a
                href={`https://wa.me/${SITE.whatsapp}`}
                target="_blank"
                rel="noreferrer"
                className="grid h-9 w-9 place-items-center rounded-full border border-cream-soft/15 text-cream-soft/70 transition hover:border-gold/40 hover:text-gold"
                aria-label="WhatsApp"
              >
                <MessageCircle className="h-4 w-4" />
              </a>
              <a
                href={SITE.instagram}
                target="_blank"
                rel="noreferrer"
                className="grid h-9 w-9 place-items-center rounded-full border border-cream-soft/15 text-cream-soft/70 transition hover:border-gold/40 hover:text-gold"
                aria-label="Instagram"
              >
                <Camera className="h-4 w-4" />
              </a>
              <a
                href={`mailto:${SITE.email}`}
                className="grid h-9 w-9 place-items-center rounded-full border border-cream-soft/15 text-cream-soft/70 transition hover:border-gold/40 hover:text-gold"
                aria-label="Email"
              >
                <Mail className="h-4 w-4" />
              </a>
            </div>
          </div>

          <div>
            <p className="text-[0.68rem] font-bold uppercase tracking-[0.2em] text-gold">Belanja</p>
            <ul className="mt-4 space-y-2.5 text-[0.82rem] text-cream-soft/65">
              {shopLinks.map((link) => (
                <li key={link.label}>
                  <Link href={link.href} className="transition hover:text-cream-soft">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="text-[0.68rem] font-bold uppercase tracking-[0.2em] text-gold">Layanan</p>
            <ul className="mt-4 space-y-2.5 text-[0.82rem] text-cream-soft/65">
              {serviceLinks.map((link) => (
                <li key={link.label}>
                  <Link href={link.href} className="transition hover:text-cream-soft">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="text-[0.68rem] font-bold uppercase tracking-[0.2em] text-gold">
              Kunjungi kami
            </p>
            <ul className="mt-4 space-y-3 text-[0.82rem] text-cream-soft/65">
              <li className="flex gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gold/70" />
                <span>{SITE.address}</span>
              </li>
              <li className="flex gap-2.5">
                <Phone className="mt-0.5 h-4 w-4 shrink-0 text-gold/70" />
                <a href={`tel:${SITE.phone.replace(/[^+\d]/g, "")}`} className="hover:text-cream-soft">
                  {SITE.phone}
                </a>
              </li>
              <li className="flex gap-2.5">
                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-gold/70" />
                <a href={`mailto:${SITE.email}`} className="hover:text-cream-soft">
                  {SITE.email}
                </a>
              </li>
            </ul>
            <p className="mt-5 inline-flex rounded-full border border-cream-soft/15 px-3 py-1.5 text-[0.68rem] text-cream-soft/60">
              {SITE.hours}
            </p>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-5 border-t border-cream-soft/10 pt-6 text-[0.7rem] text-cream-soft/45 md:flex-row md:items-center md:justify-between">
          <p>© {new Date().getFullYear()} Pawnesia. Dibuat untuk hewan dan manusia yang menyayanginya.</p>
          <div className="flex flex-wrap items-center gap-4">
            <span>BCA · QRIS · GoPay · OVO · DANA · Kartu</span>
            <span className="hidden h-3 w-px bg-cream-soft/15 md:inline-block" />
            <Link href="/masuk" className="hover:text-cream-soft">
              Masuk
            </Link>
            <span>Privasi & Syarat</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
